<script setup lang="ts">
import { computed, ref } from 'vue'

import TabBar from '@/features/home/TabBar.vue'
import { usePet, type PetStore } from '@/features/pet/usePet'
import { DECOR_ITEMS, FOOD_ITEMS, TOY_ITEMS, type PetItem } from '@/data/content/petCatalog'
import { SEASON_SPIRITS } from '@/data/content/seasons'

const props = defineProps<{
  profileId: string | null
  store: PetStore
  clock?: () => number
}>()
const emit = defineEmits<{ (event: 'back-home'): void; (event: 'navigate', tabId: string): void }>()

const pet = usePet({ store: props.store, profileId: computed(() => props.profileId), clock: props.clock })
const actionError = ref('')
const buying = ref<string | null>(null)
const eggBusy = ref(false)
const eggMessage = ref('')

async function exchangeEgg(): Promise<void> {
  if (eggBusy.value || pet.state.value.seasonCoins < 3) return
  eggBusy.value = true
  eggMessage.value = ''
  try {
    const result = await pet.exchangeSeasonEgg()
    eggMessage.value = `获得赛季精灵「${result.spirit.name}」！`
  } catch (err) {
    eggMessage.value = err instanceof Error ? err.message : '兑换失败，再试一次吧'
  } finally {
    eggBusy.value = false
  }
}

const sections = [
  { id: 'food', title: '食物', hint: '喂食可以增加成长值与饱食度', items: FOOD_ITEMS },
  { id: 'toy', title: '玩具', hint: '解锁“玩耍”，每天可以玩 2 次', items: TOY_ITEMS },
  { id: 'decor', title: '装饰', hint: '买下就会改变宠物房间的样子', items: DECOR_ITEMS },
] as const

const foodCount = computed(() =>
  FOOD_ITEMS.reduce((total, item) => total + (pet.state.value.inventory[item.id] ?? 0), 0),
)

function owned(item: PetItem): boolean {
  return item.kind !== 'food' && pet.state.value.owned.includes(item.id)
}

function count(item: PetItem): number {
  return item.kind === 'food' ? (pet.state.value.inventory[item.id] ?? 0) : 0
}

function canBuy(item: PetItem): boolean {
  return !owned(item) && pet.state.value.points >= item.price
}

function buttonLabel(item: PetItem): string {
  if (owned(item)) return '已拥有'
  return canBuy(item) ? '购买' : '积分不足'
}

function effectText(item: PetItem): string {
  if (item.kind === 'food') return `+${item.xp} XP · 饱食 +${item.hunger}`
  if (item.kind === 'toy') return '玩耍 +6 XP'
  return '房间外观'
}

async function buy(item: PetItem): Promise<void> {
  if (!canBuy(item) || buying.value !== null) return
  buying.value = item.id
  actionError.value = ''
  try {
    await pet.buy(item.id)
  } catch (err) {
    actionError.value = err instanceof Error ? err.message : '这次没买成，再试一次吧'
  } finally {
    buying.value = null
  }
}
</script>

<template>
  <main class="shop" data-testid="shop">
    <div class="shop__glow" aria-hidden="true" />
    <header class="shop__hud">
      <div>
        <p class="shop__eyebrow">深海小铺</p>
        <h1 class="shop__title">给海宠挑点东西</h1>
      </div>
      <div class="shop__wallet" data-testid="shop-points">
        <span class="shop__wallet-icon" aria-hidden="true">✦</span>
        <span>{{ pet.state.value.points }} 积分</span>
      </div>
    </header>

    <nav class="shop__nav" aria-label="快捷入口">
      <button type="button" data-testid="nav-pet" @click="emit('navigate', 'pet')">宠物</button>
      <button type="button" data-testid="nav-learn" @click="emit('navigate', 'learn')">学习</button>
      <button type="button" data-testid="nav-bestiary" @click="emit('navigate', 'bestiary')">图鉴</button>
    </nav>

    <p v-if="actionError !== ''" class="shop__error" role="alert" data-testid="shop-error">
      {{ actionError }}
    </p>

    <section
      v-for="section in sections"
      :key="section.id"
      class="shop__section"
      :data-testid="`shop-${section.id}`"
    >
      <header class="shop__section-head">
        <h2>{{ section.title }}</h2>
        <p>{{ section.hint }}</p>
      </header>
      <ul class="shop__grid">
        <li v-for="item in section.items" :key="item.id" class="shop__card">
          <span class="shop__icon" aria-hidden="true">{{ item.icon }}</span>
          <strong class="shop__name">{{ item.name }}</strong>
          <span class="shop__effect">{{ effectText(item) }}</span>
          <span v-if="item.kind === 'food' && count(item) > 0" class="shop__owned">
            背包 ×{{ count(item) }}
          </span>
          <div class="shop__buy-row">
            <span class="shop__price">{{ item.price }} 分</span>
            <button
              type="button"
              class="shop__buy"
              :data-testid="`buy-${item.id}`"
              :disabled="!canBuy(item) || buying !== null"
              @click="buy(item)"
            >
              {{ buying === item.id ? '购买中…' : buttonLabel(item) }}
            </button>
          </div>
        </li>
      </ul>
    </section>

    <section class="shop__season" data-testid="shop-season">
      <header class="shop__section-head">
        <h2>🎪 赛季精灵蛋</h2>
        <p>做赛季题赚赛季币，3 枚兑换一只赛季限定精灵</p>
      </header>
      <div class="shop__season-top">
        <span class="shop__season-coins">🪙 {{ pet.state.value.seasonCoins }} 赛季币</span>
        <button type="button" class="shop__season-egg" data-testid="shop-exchange-egg"
          :disabled="eggBusy || pet.state.value.seasonCoins < 3" @click="exchangeEgg">
          {{ eggBusy ? '孵化中…' : '🥚 兑换赛季精灵蛋（3 币）' }}
        </button>
      </div>
      <div class="shop__spirits">
        <article v-for="spirit in SEASON_SPIRITS" :key="spirit.id" class="shop__spirit"
          :class="{ 'is-unlocked': pet.state.value.seasonSpirits.includes(spirit.id) }">
          <span class="shop__spirit-emoji">{{ spirit.emoji }}</span>
          <strong>{{ pet.state.value.seasonSpirits.includes(spirit.id) ? spirit.name : '???' }}</strong>
          <small>{{ spirit.seasonId }} 限定</small>
        </article>
      </div>
      <p v-if="eggMessage" class="shop__season-message" data-testid="shop-season-message">{{ eggMessage }}</p>
    </section>

    <section class="shop__bag" data-testid="shop-bag">
      <h2>背包</h2>
      <p v-if="foodCount === 0" class="shop__bag-empty">还没有食物，先买一份吧。</p>
      <ul v-else class="shop__bag-list">
        <li v-for="item in FOOD_ITEMS" :key="item.id" :hidden="count(item) === 0">
          {{ item.icon }} {{ item.name }} ×{{ count(item) }}
        </li>
      </ul>
    </section>

    <TabBar active="shop" @navigate="emit('navigate', $event)" />
  </main>
</template>

<style scoped>
.shop {
  position: relative;
  display: grid;
  gap: var(--ds-space-lg);
  min-height: 100dvh;
  padding: var(--ds-space-lg) var(--ds-space-md) 8rem;
  overflow-x: hidden;
  background:
    radial-gradient(circle at 18% 0%, rgb(41 106 150 / 35%), transparent 52%),
    radial-gradient(circle at 84% 12%, rgb(28 74 118 / 30%), transparent 48%),
    linear-gradient(180deg, #071523 0%, #04101d 60%, #020a12 100%);
  color: var(--ds-text-primary);
}

.shop__glow {
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(circle at 50% 34%, rgb(126 220 255 / 12%), transparent 55%);
}

.shop__hud {
  position: relative;
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-sm);
  align-items: flex-end;
  justify-content: space-between;
}

.shop__eyebrow {
  margin: 0 0 4px;
  color: var(--ds-accent-300);
  font-size: 0.75rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
}

.shop__title {
  margin: 0;
  font-size: clamp(1.4rem, 6vw, 2rem);
}

.shop__wallet {
  display: inline-flex;
  gap: 6px;
  align-items: center;
  padding: 0.45rem 0.9rem;
  border: 1px solid rgb(126 220 255 / 30%);
  border-radius: var(--ds-radius-pill);
  background: rgb(8 30 52 / 82%);
  box-shadow: 0 0 18px rgb(90 190 255 / 18%);
  font-variant-numeric: tabular-nums;
  font-weight: 700;
}

.shop__wallet-icon {
  color: #ffd479;
}

.shop__error {
  margin: 0;
  padding: var(--ds-space-sm) var(--ds-space-md);
  border: 1px solid rgb(255 138 138 / 42%);
  border-radius: var(--ds-radius-md);
  background: rgb(76 22 30 / 70%);
  color: #ffd5d5;
}

.shop__section {
  position: relative;
  display: grid;
  gap: var(--ds-space-sm);
}

.shop__section-head {
  display: flex;
  flex-wrap: wrap;
  gap: 4px var(--ds-space-sm);
  align-items: baseline;
}

.shop__section-head h2 {
  margin: 0;
  font-size: 1.1rem;
}

.shop__section-head p {
  margin: 0;
  color: var(--ds-text-secondary);
  font-size: 0.8rem;
}

.shop__grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(9.5rem, 1fr));
  gap: var(--ds-space-sm);
  margin: 0;
  padding: 0;
  list-style: none;
}

.shop__card {
  display: grid;
  gap: 4px;
  justify-items: center;
  padding: var(--ds-space-md) var(--ds-space-sm);
  border: 1px solid var(--ds-glass-border);
  border-radius: var(--ds-radius-lg);
  background: linear-gradient(160deg, rgb(13 38 62 / 92%), rgb(6 20 36 / 94%));
  text-align: center;
}

.shop__icon {
  font-size: 2rem;
  line-height: 1.1;
  filter: drop-shadow(0 4px 8px rgb(0 0 0 / 35%));
}

.shop__name {
  font-size: 0.95rem;
}

.shop__effect {
  color: var(--ds-text-secondary);
  font-size: 0.75rem;
}

.shop__owned {
  color: var(--ds-accent-300);
  font-size: 0.75rem;
}

.shop__buy-row {
  display: flex;
  gap: var(--ds-space-sm);
  align-items: center;
  justify-content: space-between;
  width: 100%;
  margin-top: 4px;
}

.shop__price {
  color: #ffd479;
  font-variant-numeric: tabular-nums;
  font-size: 0.85rem;
  font-weight: 700;
}

.shop__buy {
  min-height: 2.25rem;
  padding: 0 var(--ds-space-md);
  border: 1px solid rgb(126 220 255 / 38%);
  border-radius: var(--ds-radius-pill);
  background: rgb(24 78 116 / 82%);
  color: var(--ds-text-primary);
  font: inherit;
  font-size: 0.85rem;
  font-weight: 700;
  cursor: pointer;
}

.shop__buy:disabled {
  border-color: rgb(255 255 255 / 12%);
  background: rgb(255 255 255 / 6%);
  color: var(--ds-text-secondary);
  cursor: not-allowed;
}

.shop__buy:not(:disabled):active {
  transform: scale(0.97);
}

.shop__season { display: grid; gap: var(--ds-space-sm); padding: var(--ds-space-md); border: 1px solid rgb(255 196 92 / 45%); border-radius: var(--ds-radius-lg); background: rgb(50 34 12 / 55%); }
.shop__season-top { display: flex; flex-wrap: wrap; gap: var(--ds-space-sm); align-items: center; justify-content: space-between; }
.shop__season-coins { color: #ffd479; font-weight: 700; }
.shop__season-egg { min-height: 2.6rem; padding: 0 var(--ds-space-lg); border: 1px solid #ffd479; border-radius: var(--ds-radius-pill); background: rgb(120 82 22 / 82%); color: var(--ds-text-primary); font: inherit; font-weight: 700; }
.shop__season-egg:disabled { opacity: .5; }
.shop__spirits { display: flex; gap: var(--ds-space-sm); overflow-x: auto; }
.shop__spirit { display: grid; flex: 0 0 auto; justify-items: center; gap: .15rem; width: 6.4rem; padding: .4rem; border: 1px solid var(--ds-glass-border); border-radius: var(--ds-radius-md); opacity: .65; }
.shop__spirit.is-unlocked { opacity: 1; border-color: rgb(126 224 168 / 55%); }
.shop__skins { display: flex; gap: var(--ds-space-sm); overflow-x: auto; }
.shop__spirit img { width: 4.6rem; height: 4.6rem; border-radius: .5rem; object-fit: cover; }
.shop__spirit strong { font-size: .72rem; }
.shop__spirit small { color: var(--ds-text-secondary); font-size: .66rem; }
.shop__season-message { margin: 0; color: #9ef0b8; font-size: .8rem; }
.shop__season { display: grid; gap: var(--ds-space-sm); padding: var(--ds-space-md); border: 1px solid rgb(255 196 92 / 45%); border-radius: var(--ds-radius-lg); background: rgb(50 34 12 / 55%); }
.shop__season-top { display: flex; flex-wrap: wrap; gap: var(--ds-space-sm); align-items: center; justify-content: space-between; }
.shop__season-coins { color: #ffd479; font-weight: 700; }
.shop__season-egg { min-height: 2.6rem; padding: 0 var(--ds-space-lg); border: 1px solid #ffd479; border-radius: var(--ds-radius-pill); background: rgb(120 82 22 / 82%); color: var(--ds-text-primary); font: inherit; font-weight: 700; }
.shop__season-egg:disabled { opacity: .5; }
.shop__spirits { display: flex; gap: var(--ds-space-sm); overflow-x: auto; }
.shop__spirit { display: grid; flex: 0 0 auto; justify-items: center; gap: .15rem; width: 6.5rem; padding: .4rem; border: 1px solid var(--ds-glass-border); border-radius: var(--ds-radius-md); opacity: .55; }
.shop__spirit.is-unlocked { opacity: 1; border-color: rgb(126 224 168 / 55%); }
.shop__spirit-emoji { font-size: 2rem; }
.shop__spirit strong { font-size: .7rem; }
.shop__spirit small { color: var(--ds-text-secondary); font-size: .64rem; }
.shop__season-message { margin: 0; color: #9ef0b8; font-size: .8rem; }
.shop__bag {
  display: grid;
  gap: 6px;
  padding: var(--ds-space-md);
  border: 1px solid var(--ds-glass-border);
  border-radius: var(--ds-radius-lg);
  background: rgb(7 24 42 / 78%);
}

.shop__bag h2 {
  margin: 0;
  font-size: 1rem;
}

.shop__bag-empty,
.shop__bag-list {
  margin: 0;
  color: var(--ds-text-secondary);
  font-size: 0.85rem;
}

.shop__bag-list {
  display: flex;
  flex-wrap: wrap;
  gap: var(--ds-space-sm);
  padding: 0;
  list-style: none;
}

@media (prefers-reduced-motion: reduce) {
  .shop__buy,
  .shop__buy:active {
    transition: none;
    transform: none;
  }
}

.shop__nav { display: flex; gap: var(--ds-space-sm); justify-content: center; }
.shop__nav button { padding: 0.3rem 0.8rem; border: 1px solid var(--ds-glass-border); border-radius: var(--ds-radius-pill); background: rgb(8 30 52 / 60%); color: var(--ds-text-secondary); font: inherit; font-size: 0.8rem; }
</style>
