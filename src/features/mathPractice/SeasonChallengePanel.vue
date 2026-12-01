<script setup lang="ts">
/** 赛季题：集齐 3 颗星解锁当季装扮。 */
import { computed, ref } from 'vue'

import type { Season } from '@/data/content/seasons'
import { SEASON_STARS_TO_UNLOCK } from '@/data/content/seasons'

const props = defineProps<{
  season: Season
  answered: readonly string[]
  subject?: 'math' | 'chinese'
}>()
const emit = defineEmits<{
  (event: 'answer', seasonId: string, questionId: string, correct: boolean): void
  (event: 'close'): void
}>()

const index = ref(0)
const input = ref('')
const result = ref<'correct' | 'wrong' | null>(null)
const localCorrect = ref<string[]>([])

const solved = computed(() => new Set([...props.answered, ...localCorrect.value]))
const questions = computed(() => props.subject === 'chinese' ? props.season.chineseQuestions : props.season.questions)
const question = computed(() => questions.value[index.value])
const stars = computed(() => Math.min(SEASON_STARS_TO_UNLOCK, solved.value.size))
const unlocked = computed(() => stars.value >= SEASON_STARS_TO_UNLOCK)

function normalize(value: string): string {
  return value.replace(/[，,。；;：:、\s（）()]/g, '').toLowerCase()
}

function submit(): void {
  const current = question.value
  if (current === undefined || input.value.trim() === '' || result.value !== null) return
  const correct = normalize(input.value) === normalize(current.answer)
  result.value = correct ? 'correct' : 'wrong'
  if (correct && !solved.value.has(current.id)) {
    localCorrect.value = [...localCorrect.value, current.id]
    emit('answer', props.season.id, current.id, true)
  } else if (!correct) {
    emit('answer', props.season.id, current.id, false)
  }
}

function next(): void {
  if (index.value + 1 < questions.value.length) index.value += 1
  input.value = ''
  result.value = null
}
</script>

<template>
  <section class="season-panel" data-testid="season-panel">
    <header class="season-panel__head">
      <div>
        <strong>{{ season.emoji }} {{ season.name }}</strong>
        <span>{{ season.description }}</span>
      </div>
      <button type="button" @click="emit('close')">收起</button>
    </header>
    <p class="season-panel__progress">⭐ {{ stars }} / {{ SEASON_STARS_TO_UNLOCK }} · {{ season.outfitName }}</p>

    <p v-if="unlocked" class="season-panel__done" data-testid="season-unlocked">
      已集齐 3 颗星，{{ season.outfitName }}已解锁！
    </p>
    <template v-else-if="question">
      <p class="season-panel__prompt">{{ question.prompt }}</p>
      <form class="season-panel__form" @submit.prevent="submit">
        <input v-model="input" data-testid="season-input" :disabled="result !== null" placeholder="输入答案" aria-label="赛季题答案">
        <button type="submit" data-testid="season-submit" :disabled="result !== null">检查</button>
      </form>
      <div v-if="result !== null" class="season-panel__feedback" :class="`is-${result}`" data-testid="season-result">
        <strong>{{ result === 'correct' ? '答对了！+1 颗星' : '再想想' }}</strong>
        <p>答案：{{ question.answer }}</p>
        <p>{{ question.explanation }}</p>
        <button v-if="result === 'correct'" type="button" data-testid="season-next" @click="next">下一题</button>
      </div>
    </template>
  </section>
</template>

<style scoped>
.season-panel { display: grid; gap: var(--ds-space-sm); padding: var(--ds-space-md); border: 1px solid rgb(255 196 92 / 45%); border-radius: var(--ds-radius-lg); background: rgb(50 34 12 / 55%); }
.season-panel__head { display: flex; gap: var(--ds-space-sm); align-items: flex-start; justify-content: space-between; }
.season-panel__head strong { display: block; color: var(--ds-text-primary); }
.season-panel__head span { display: block; margin-top: .2rem; color: var(--ds-text-secondary); font-size: .75rem; }
.season-panel__head button { border: 1px solid var(--ds-glass-border); border-radius: var(--ds-radius-pill); background: transparent; color: var(--ds-text-secondary); font: inherit; font-size: .72rem; padding: .2rem .6rem; }
.season-panel__progress { margin: 0; color: #ffd479; font-size: .8rem; }
.season-panel__prompt { margin: 0; color: var(--ds-text-primary); line-height: 1.6; }
.season-panel__form { display: flex; gap: var(--ds-space-sm); }
.season-panel__form input { flex: 1; min-height: 2.5rem; padding: 0 var(--ds-space-sm); border: 1px solid var(--ds-glass-border); border-radius: var(--ds-radius-md); background: rgb(4 14 26 / 80%); color: var(--ds-text-primary); font: inherit; }
.season-panel__form button, .season-panel__feedback button { min-height: 2.5rem; padding: 0 var(--ds-space-lg); border: 1px solid var(--ds-glow-primary); border-radius: var(--ds-radius-pill); background: rgb(24 78 116 / 82%); color: var(--ds-text-primary); font: inherit; font-weight: 700; }
.season-panel__feedback { display: grid; gap: .3rem; padding: var(--ds-space-sm); border: 1px solid #ffb27a; border-radius: var(--ds-radius-md); background: rgb(74 38 20 / 45%); }
.season-panel__feedback.is-correct { border-color: #7ee0a8; background: rgb(18 58 42 / 45%); }
.season-panel__feedback p { margin: 0; color: var(--ds-text-secondary); font-size: .8rem; }
.season-panel__done { margin: 0; color: #9ef0b8; font-size: .85rem; }
</style>
