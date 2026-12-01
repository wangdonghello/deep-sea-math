<script setup lang="ts">
/** 学习 → 数学 → 赛季专用：做赛季题赚币，3 币兑换赛季蛋。 */
import { computed, onMounted, ref, watch } from 'vue'

import { SEASON_CORRECT_PER_COIN, SEASON_SKINS, SEASONS } from '@/data/content/seasons'
import type { DomainEvent, SeasonEggOpenedEvent } from '@/domain/model/types'
import SeasonChallengePanel from './SeasonChallengePanel.vue'

type SeasonStore = {
  listEvents(profileId: string): Promise<readonly DomainEvent[]>
  appendEvents(events: readonly DomainEvent[]): Promise<readonly DomainEvent[]>
}

const props = defineProps<{
  profileId: string | null
  store: SeasonStore
  clock?: () => number
  subject?: 'math' | 'chinese'
}>()

const events = ref<readonly DomainEvent[]>([])
const activeSeasonId = ref<string | null>(null)
const message = ref('')
const busy = ref(false)

const correctBySeason = computed<Record<string, string[]>>(() => {
  const map: Record<string, Set<string>> = {}
  for (const event of events.value) {
    if (event.profileId !== props.profileId || event.type !== 'season-answered' || !event.correct) continue
    const set = map[event.seasonId] ?? new Set<string>()
    set.add(event.questionId)
    map[event.seasonId] = set
  }
  return Object.fromEntries(Object.entries(map).map(([id, set]) => [id, [...set].sort()]))
})

const spent = computed(() => events.value
  .filter((event): event is SeasonEggOpenedEvent => event.profileId === props.profileId && event.type === 'season-egg-opened')
  .reduce((sum, event) => sum + event.cost, 0))

const earned = computed(() => Object.values(correctBySeason.value).reduce((sum, ids) => sum + ids.length, 0))
const coins = computed(() => Math.max(0, Math.floor(earned.value / SEASON_CORRECT_PER_COIN) - spent.value))

async function load(): Promise<void> {
  if (props.profileId === null) return
  try {
    events.value = await props.store.listEvents(props.profileId)
  } catch {
    message.value = '赛季进度暂时读不到。'
  }
}

onMounted(() => { void load() })
watch(() => props.profileId, () => { void load() })

function toggleSeason(id: string): void {
  activeSeasonId.value = activeSeasonId.value === id ? null : id
  message.value = ''
}

async function onAnswer(seasonId: string, questionId: string, correct: boolean): Promise<void> {
  if (props.profileId === null) return
  try {
    const event: DomainEvent = {
      eventId: crypto.randomUUID(), profileId: props.profileId, occurredAt: (props.clock ?? Date.now)(),
      type: 'season-answered', seasonId, questionId, correct,
    }
    events.value = await props.store.appendEvents([event])
  } catch {
    message.value = '这道赛季题没记上，再试一次吧。'
  }
}

async function exchangeEgg(): Promise<void> {
  if (props.profileId === null || busy.value) return
  if (coins.value < 3) {
    message.value = '还差几枚赛季币，先做赛季题吧。'
    return
  }
  busy.value = true
  message.value = ''
  try {
    const skin = SEASON_SKINS[Math.floor(Math.random() * SEASON_SKINS.length)]
    const event: DomainEvent = {
      eventId: crypto.randomUUID(), profileId: props.profileId, occurredAt: (props.clock ?? Date.now)(),
      type: 'season-egg-opened', seasonId: skin.seasonId, spiritId: skin.baseId, cost: 3, skinId: skin.id,
    }
    events.value = await props.store.appendEvents([event])
    message.value = `赛季蛋孵出了换装精灵「${skin.name}」！`
  } catch {
    message.value = '兑换失败，再试一次吧。'
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <section class="season-hub" data-testid="season-hub">
    <header class="season-hub__head">
      <div>
        <strong>🏆 赛季专用</strong>
        <small>做{{ props.subject === 'chinese' ? '赛季语文题' : '赛季数学题' }}，答对 2 题 = 1 赛季币</small>
      </div>
      <span class="season-hub__coins" data-testid="season-coins">🪙 {{ coins }}</span>
    </header>
    <div class="season-hub__list">
      <button v-for="season in SEASONS" :key="season.id" type="button" class="season-hub__card"
        :class="{ 'is-active': activeSeasonId === season.id, 'is-done': (correctBySeason[season.id] ?? []).length >= 3 }"
        @click="toggleSeason(season.id)">
        <strong>{{ season.emoji }} {{ season.name }}</strong>
        <small>⭐ {{ (correctBySeason[season.id] ?? []).length }} / 3</small>
      </button>
    </div>
    <SeasonChallengePanel v-if="activeSeasonId !== null" :season="SEASONS.find((season) => season.id === activeSeasonId)!"
      :answered="correctBySeason[activeSeasonId] ?? []" :subject="props.subject ?? 'math'" @answer="onAnswer" @close="activeSeasonId = null" />
    <button type="button" class="season-hub__exchange" data-testid="exchange-egg" :disabled="coins < 3 || busy" @click="exchangeEgg">
      🥚 兑换赛季蛋（3 币）
    </button>
    <p v-if="message" class="season-hub__message" data-testid="season-message">{{ message }}</p>
  </section>
</template>

<style scoped>
.season-hub { display: grid; gap: var(--ds-space-sm); margin-top: var(--ds-space-sm); padding: var(--ds-space-md); border: 1px solid rgb(255 196 92 / 45%); border-radius: var(--ds-radius-lg); background: rgb(50 34 12 / 55%); }
.season-hub__head { display: flex; flex-wrap: wrap; gap: .3rem .8rem; align-items: baseline; justify-content: space-between; color: var(--ds-text-primary); font-weight: 700; }
.season-hub__head small { color: var(--ds-text-secondary); font-size: .72rem; font-weight: 400; }
.season-hub__coins { color: #ffd479; font-variant-numeric: tabular-nums; }
.season-hub__list { display: flex; gap: var(--ds-space-sm); overflow-x: auto; }
.season-hub__card { display: grid; flex: 0 0 auto; gap: .2rem; min-width: 8rem; padding: .5rem .65rem; border: 1px solid var(--ds-glass-border); border-radius: var(--ds-radius-md); background: rgb(7 24 42 / 78%); color: var(--ds-text-primary); font: inherit; text-align: left; }
.season-hub__card small { color: var(--ds-text-secondary); font-size: .7rem; }
.season-hub__card.is-active { border-color: #ffd479; }
.season-hub__card.is-done { border-color: rgb(126 224 168 / 55%); }
.season-hub__exchange { justify-self: start; min-height: 2.6rem; padding: 0 var(--ds-space-lg); border: 1px solid #ffd479; border-radius: var(--ds-radius-pill); background: rgb(120 82 22 / 82%); color: var(--ds-text-primary); font: inherit; font-weight: 700; }
.season-hub__exchange:disabled { opacity: .5; }
.season-hub__message { margin: 0; color: #9ef0b8; font-size: .8rem; }
</style>
