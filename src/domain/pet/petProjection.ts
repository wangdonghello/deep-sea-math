import { isSessionPerfect, resolveLedger } from '@/domain/economy/ledger'
import { PERFECT_SESSIONS_PER_SHINY, SPIRIT_SHARDS_PER_UNLOCK } from '@/data/content/spirits'
import { SEASON_CORRECT_PER_COIN, SEASON_STARS_TO_UNLOCK } from '@/data/content/seasons'
import { petItemById } from '@/data/content/petCatalog'
import { levelFromXp, stageFromLevel, type PetStage } from './growth'
import type { DomainEvent } from '@/domain/model/types'

/**
 * 宠物读模型：由事件重放推导，供 UI 直接消费。
 *
 * `hunger` 是**饱食度**（越高越饱）；要展示「饥饿」用 `100 - hunger`。
 * `xp` 与 `points` 只结算领养之后的事件：v3 历史里的答题/整组完成是旧版本
 * 的奖励，迁移时不能因为补上宠物再补发一遍。
 */
/** 单只宠物的成长状态：每只宠物各自升级、各自破壳。 */
export interface PetProgress {
  readonly xp: number
  readonly hatched: boolean
}

export interface PetState {
  readonly adopted: boolean
  readonly hatched: boolean
  readonly petId: string | null
  readonly name: string
  readonly xp: number
  readonly level: number
  readonly stage: PetStage
  readonly points: number
  readonly inventory: Readonly<Record<string, number>>
  readonly owned: readonly string[]
  /** 盲盒券：答对的题目数减去已开盒次数；答对几次就能刮几次。 */
  readonly tickets: number
  /** 下一张券是否来自正确率 100% 的题组（抽到龙的概率 ×10）。 */
  readonly nextTicketBoost: boolean
  /** 已拥有的动物伙伴 id（每种唯一）。 */
  readonly ownedAnimals: readonly string[]
  /** 深海精灵碎片：精灵 id → 当前碎片数。 */
  readonly spiritShards: Readonly<Record<string, number>>
  /** 已集齐 3 片碎片的精灵 id。 */
  readonly unlockedSpirits: readonly string[]
  /** 今天是否已经签到（UTC 日）。 */
  readonly checkedInToday: boolean
  /** 赛季已答对的题目：赛季 id → 题目 id 去重列表。 */
  readonly seasonCorrect: Readonly<Record<string, readonly string[]>>
  /** 可用赛季币：每答对一道赛季题 +1，兑换赛季蛋 -3。 */
  readonly seasonCoins: number
  /** 已集齐 3 颗星的赛季装扮 id。 */
  readonly seasonOutfits: readonly string[]
  /** 已获得的异色精灵 id。 */
  readonly shinySpirits: readonly string[]
  /** 已获得的赛季限定精灵 id。 */
  readonly seasonSpirits: readonly string[]
  /** 当前连续全对题组数（遇到非全对清零）。 */
  readonly perfectSessions: number
  /** 当前可领取的异色精灵数量。 */
  readonly availableShiny: number
  /** 主宠物 id：进入房间时默认展示。 */
  readonly mainPetId: string
  /** 每只宠物的独立成长状态（小鲸鱼 + 盲盒动物）。 */
  readonly pets: Readonly<Record<string, PetProgress>>
  /**
   * 饱食度：**越高越饱、越低越饿**（不是饥饿值）。
   * 展示「饥饿」进度时用 `100 - hunger`。
   */
  readonly hunger: number
  readonly mood: number
  /**
   * 最近一条**真正生效的**宠物状态事件（领养/孵化/喂食/抚摸/玩耍）时间；
   * 展示层用它与 `now` 计算饱食度衰减。购买、答题、整组完成，以及缺货或
   * 超出每日上限的无效操作都不推进锚点。该档案没有任何宠物状态事件时
   * 退回本次重放的 `now`。
   */
  readonly lastUpdatedAt: number
}

/** 每日喂食上限：与动作层（`usePet`）共用，避免两处各写一个 3。 */
/** 每日抚摸上限。 */
export const MAX_PET_PER_DAY = 5
/** 每日玩耍上限。 */
export const MAX_PLAY_PER_DAY = 2

function dayKey(at: number): string {
  return new Date(at).toISOString().slice(0, 10)
}

/**
 * 事件排序：先按发生时间升序，同一时刻用 `eventId` 字典序打破平局。
 *
 * 重放必须与日志写入顺序无关（旧日志、合并导入都可能乱序），否则
 * 「先喂食还是先购买」会得到不同结果。`eventId` 全局唯一，排序完全确定。
 */
function compareEvents(a: DomainEvent, b: DomainEvent): number {
  if (a.occurredAt !== b.occurredAt) return a.occurredAt - b.occurredAt
  if (a.eventId === b.eventId) return 0
  return a.eventId < b.eventId ? -1 : 1
}

/**
 * 独立事件重放：不改 v3 的 projection，避免影响现有功能。
 *
 * `now` 不参与事件时间的推导（否则 `lastUpdatedAt` 恒等于 `now`，展示层的
 * 饱食度衰减会失效），只在该档案没有任何宠物状态事件时作为衰减起点兜底。
 */
export function replayPet(events: readonly DomainEvent[], profileId: string, now: number): PetState {
  const sorted = [...events].sort(compareEvents)
  // 迁移水位线：本档案第一次领养之前的事件属于 v3 历史，不参与 XP/积分结算。
  const adoption = sorted.find((event) => event.profileId === profileId && event.type === 'pet-adopted')
  const adoptedAt = adoption?.occurredAt ?? null
  const active = adoptedAt === null ? [] : sorted.filter((event) => event.occurredAt >= adoptedAt)
  // resolveLedger 自己会按 profileId 过滤，这里只负责按水位线裁剪。
  const ledger = resolveLedger(active, profileId)
  const scoped = active.filter((event) => event.profileId === profileId)
  // 盲盒券按“完成过题组的天数”发，不受领养水位线影响：新档案先做题、后领养，
  // 第一张券不能因为还没有宠物就消失。历史完成也会计入，作为老档案的迁移补偿。
  const correctQuestionKeys = new Set<string>()
  const completedSessionsByDay = new Map<string, string[]>()
  const spiritShards: Record<string, number> = {}
  const checkinDays = new Set<string>()
  const seasonCorrect: Record<string, Set<string>> = {}
  const completedSessionIds = new Set<string>()
  const completedSessions: { sessionId: string; occurredAt: number }[] = []
  const shinySpirits = new Set<string>()
  const seasonSpirits = new Set<string>()
  let seasonCoinsSpent = 0
  for (const event of sorted) {
    if (event.profileId !== profileId) continue
    if (event.type === 'answer-submitted' && event.correct) {
      correctQuestionKeys.add(`${event.sessionId}|${event.questionId}`)
    }
    if (event.type !== 'session-completed') continue
    const day = dayKey(event.occurredAt)
    const sessions = completedSessionsByDay.get(day) ?? []
    sessions.push(event.sessionId)
    completedSessionsByDay.set(day, sessions)
    completedSessionIds.add(event.sessionId)
    completedSessions.push({ sessionId: event.sessionId, occurredAt: event.occurredAt })
  }
  for (const event of sorted) {
    if (event.profileId !== profileId || event.type !== 'daily-checkin') continue
    spiritShards[event.spiritId] = (spiritShards[event.spiritId] ?? 0) + 1
    checkinDays.add(dayKey(event.occurredAt))
  }

  for (const event of sorted) {
    if (event.profileId !== profileId) continue
    if (event.type === 'season-egg-opened') {
      if (event.skinId !== undefined) {
        // 旧版换装蛋：保留历史兼容，不再作为新奖池。
      } else if (event.shards !== undefined) {
        spiritShards[event.spiritId] = (spiritShards[event.spiritId] ?? 0) + event.shards
      } else {
        seasonSpirits.add(event.spiritId)
      }
      seasonCoinsSpent += event.cost
      continue
    }
    if (event.type === 'shiny-unlocked') {
      shinySpirits.add(event.spiritId)
      continue
    }
    if (event.type !== 'season-answered' || !event.correct) continue
    const set = seasonCorrect[event.seasonId] ?? new Set<string>()
    set.add(event.questionId)
    seasonCorrect[event.seasonId] = set
  }

  let perfectSessions = 0
  for (const session of [...completedSessions].sort((a, b) => a.occurredAt - b.occurredAt)) {
    if (isSessionPerfect(sorted, profileId, session.sessionId)) perfectSessions += 1
    else perfectSessions = 0
  }
  const availableShiny = Math.max(0, Math.floor(perfectSessions / PERFECT_SESSIONS_PER_SHINY) - shinySpirits.size)

  let adopted = false
  let hatched = false
  let petId: string | null = null
  let name = ''
  let xp = 0
  let hunger = 70
  let mood = 70
  let lastUpdatedAt = 0
  let hasPetStateEvent = false
  const inventory: Record<string, number> = {}
  const owned = new Set<string>()
  const ownedAnimals = new Set<string>()
  let openedBoxes = 0
  let mainPetId = 'baby-whale'
  const petCount = new Map<string, number>()
  const playCount = new Map<string, number>()
  const completedDays = new Set<string>()
  const correctionDays = new Map<string, number>()

  /** 只有真正改变了宠物状态的操作才推进衰减锚点。 */
  const markPetEvent = (at: number): void => {
    lastUpdatedAt = Math.max(lastUpdatedAt, at)
    hasPetStateEvent = true
  }

  const pets: Record<string, { xp: number; hatched: boolean }> = {}
  const ensurePet = (id: string): { xp: number; hatched: boolean } => {
    if (pets[id] === undefined) pets[id] = { xp: 0, hatched: false }
    return pets[id]
  }
  const addPetXp = (id: string, amount: number): void => { ensurePet(id).xp += amount }

  for (const event of scoped) {
    if (event.type === 'pet-adopted') {
      adopted = true
      petId = event.petId
      name = event.name
      ensurePet(event.petId)
      markPetEvent(event.occurredAt)
    } else if (event.type === 'pet-hatched') {
      ensurePet(event.petId ?? 'baby-whale').hatched = true
      markPetEvent(event.occurredAt)
    } else if (event.type === 'item-purchased') {
      const item = petItemById(event.itemId)
      if (item?.kind === 'food') {
        inventory[item.id] = (inventory[item.id] ?? 0) + 1
      } else if (item?.kind === 'toy' || item?.kind === 'decor') {
        if (!owned.has(item.id)) {
          owned.add(item.id)
          addPetXp(mainPetId, item.kind === 'toy' ? 10 : 20)
          mood = Math.min(100, mood + (item.kind === 'toy' ? 15 : 10))
        }
      }
    } else if (event.type === 'main-pet-set') {
      mainPetId = event.petId
    } else if (event.type === 'blind-box-opened') {
      openedBoxes += 1
      if (event.rewardKind === 'snack') {
        inventory[event.rewardId] = (inventory[event.rewardId] ?? 0) + 1
      } else if (event.rewardKind === 'xp') {
        addPetXp(mainPetId, 25)
      } else if (event.rewardKind === 'toy') {
        if (!owned.has(event.rewardId)) {
          owned.add(event.rewardId)
          addPetXp(mainPetId, 10)
          mood = Math.min(100, mood + 15)
        }
      } else if (event.rewardKind === 'animal') {
        ownedAnimals.add(event.rewardId)
        // 新动物从 Lv1 开始（40 XP），并且可以直接互动。
        if (pets[event.rewardId] === undefined) pets[event.rewardId] = { xp: 40, hatched: true }
      }
    } else if (event.type === 'pet-fed') {
      const item = petItemById(event.itemId)
      const target = event.petId ?? 'baby-whale'
      // 喂食不限每日次数：只要背包里还有这种食物就能继续喂。
      if (item?.kind === 'food' && (inventory[item.id] ?? 0) > 0 && pets[target] !== undefined) {
        inventory[item.id] = (inventory[item.id] ?? 0) - 1
        addPetXp(target, item.xp)
        hunger = Math.min(100, hunger + item.hunger)
        mood = Math.min(100, mood + 10)
        markPetEvent(event.occurredAt)
      }
    } else if (event.type === 'pet-petted') {
      const day = dayKey(event.occurredAt)
      const used = petCount.get(day) ?? 0
      const target = event.petId ?? 'baby-whale'
      if (used < MAX_PET_PER_DAY && pets[target] !== undefined) {
        petCount.set(day, used + 1)
        addPetXp(target, 2)
        mood = Math.min(100, mood + 8)
        markPetEvent(event.occurredAt)
      }
    } else if (event.type === 'correction-done') {
      const day = dayKey(event.occurredAt)
      const used = correctionDays.get(day) ?? 0
      if (used < 5) {
        correctionDays.set(day, used + 1)
        addPetXp(mainPetId, 5)
      }
    } else if (event.type === 'pet-played') {
      const day = dayKey(event.occurredAt)
      const used = playCount.get(day) ?? 0
      const item = petItemById(event.itemId)
      const target = event.petId ?? 'baby-whale'
      if (item?.kind === 'toy' && owned.has(item.id) && used < MAX_PLAY_PER_DAY && pets[target] !== undefined) {
        playCount.set(day, used + 1)
        addPetXp(target, 6)
        mood = Math.min(100, mood + 20)
        markPetEvent(event.occurredAt)
      }
    } else if (event.type === 'free-practice-answered') {
      if (event.correct) addPetXp(mainPetId, 2)
    } else if (event.type === 'session-completed') {
      const day = dayKey(event.occurredAt)
      if (!completedDays.has(day)) {
        completedDays.add(day)
        addPetXp(mainPetId, 15)
      }
    }
  }

  const mainProgress = pets[mainPetId] ?? { xp: 0, hatched: false }
  hatched = mainProgress.hatched
  xp = mainProgress.xp

  // 没有任何宠物状态事件时没有衰减起点，退回 now。
  if (!hasPetStateEvent) lastUpdatedAt = now

  const level = levelFromXp(xp)
  const latestCompleted = [...completedSessions].sort((a, b) => b.occurredAt - a.occurredAt)[0]
  const nextTicketBoost = correctQuestionKeys.size > openedBoxes && latestCompleted !== undefined &&
    isSessionPerfect(sorted, profileId, latestCompleted.sessionId)

  return {
    adopted,
    hatched,
    petId,
    name,
    xp,
    level,
    stage: stageFromLevel(level),
    points: ledger.balance,
    inventory,
    owned: [...owned].sort(),
    tickets: Math.max(0, correctQuestionKeys.size - openedBoxes),
    nextTicketBoost,
    ownedAnimals: [...ownedAnimals].sort(),
    spiritShards,
    unlockedSpirits: Object.keys(spiritShards).filter((id) => spiritShards[id] >= SPIRIT_SHARDS_PER_UNLOCK).sort(),
    seasonCorrect: Object.fromEntries(Object.entries(seasonCorrect).map(([id, set]) => [id, [...set].sort()])),
    seasonCoins: Math.max(0, Math.floor(Object.values(seasonCorrect).reduce((sum, set) => sum + set.size, 0) / SEASON_CORRECT_PER_COIN) - seasonCoinsSpent),
    seasonOutfits: Object.entries(seasonCorrect)
      .filter(([, set]) => set.size >= SEASON_STARS_TO_UNLOCK)
      .map(([id]) => id)
      .sort(),
    shinySpirits: [...shinySpirits].sort(),
    seasonSpirits: [...seasonSpirits].sort(),
    perfectSessions,
    availableShiny,
    checkedInToday: checkinDays.has(dayKey(now)),
    mainPetId,
    pets,
    hunger,
    mood,
    lastUpdatedAt,
  }
}
