<script setup lang="ts">
/** 精灵宠物形象：有图用图，没有图用大图标；等级与心情由宠物系统提供。 */
import { computed } from 'vue'

const props = defineProps<{
  spirit: { id: string; name: string; emoji: string; image?: string; dir?: string }
  level?: number
  mood?: number
}>()
const emit = defineEmits<{ (event: 'tap'): void }>()

const level = computed(() => Math.min(15, Math.max(1, Math.round(props.level ?? 1))))
const growth = computed(() => 0.55 + ((level.value - 1) / 14) * 0.45)
const stageName = computed(() => level.value <= 5 ? '幼体' : level.value <= 10 ? '成体' : '完全体')
const image = computed(() => props.spirit.dir
  ? `${import.meta.env.BASE_URL}spirits/${props.spirit.dir}/lv${level.value}.webp`
  : props.spirit.image
    ? `${import.meta.env.BASE_URL}spirits/${props.spirit.image}`
    : null)
const staged = computed(() => Boolean(props.spirit.dir))
</script>

<template>
  <button type="button" class="spirit-avatar" data-testid="spirit-avatar" :data-spirit="spirit.id" :data-level="level" :style="{ '--growth': growth }" :aria-label="`${spirit.name} Lv.${level}，${stageName}，点我摸摸`" @click="emit('tap')">
    <img v-if="image" :src="image" :alt="spirit.name" loading="lazy" :class="{ 'spirit-avatar__staged': staged }">
    <span v-else class="spirit-avatar__emoji" aria-hidden="true">{{ spirit.emoji }}</span>
    <small class="spirit-avatar__badge">Lv.{{ level }} · {{ stageName }}</small>
  </button>
</template>

<style scoped>
.spirit-avatar { position: relative; display: grid; place-items: center; width: min(62vw, 17rem); aspect-ratio: 1; padding: 0; border: 0; border-radius: 1.2rem; background: radial-gradient(circle, rgb(60 130 150 / 22%), transparent 68%); cursor: pointer; }
.spirit-avatar img { max-width: 100%; max-height: 100%; border-radius: 1rem; object-fit: cover; clip-path: circle(47%); transform: scale(var(--growth, 1)); transition: transform .35s ease; }
.spirit-avatar__staged { clip-path: none; object-fit: contain; transform: none; }
.spirit-avatar__emoji { font-size: min(38vw, 10rem); line-height: 1; filter: drop-shadow(0 6px 14px rgb(0 0 0 / 35%)); transform: scale(var(--growth, 1)); transition: transform .35s ease; }
.spirit-avatar__badge { position: absolute; right: 4%; bottom: 4%; padding: .12rem .5rem; border-radius: 999px; background: rgb(7 24 42 / 82%); color: #ffd479; font-size: .7rem; }
</style>
