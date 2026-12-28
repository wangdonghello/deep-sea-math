<script setup lang="ts">
/**
 * 盲盒伙伴形象：使用美术提供的 1024 画布、统一脚底基线的 15 级插画。
 *
 * 页面只加载当前等级的一张 WebP；整张图做投喂/抚摸/玩耍的反馈动画。
 * 素材目录：public/pets/<animal>/lv<level>.webp
 */
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'

export type CompanionId =
  | 'companion-cat' | 'companion-dog' | 'companion-hamster' | 'companion-lion' | 'companion-tiger'
  | 'companion-dragon' | 'companion-yinglong' | 'companion-zhulong' | 'companion-qinglong'
  | 'companion-baihu' | 'companion-zhuque' | 'companion-xuanwu'
export type CompanionAnimation = 'eat' | 'pet' | 'play'

interface CompanionLook {
  name: string
  dir: string
}

const LOOKS: Record<CompanionId, CompanionLook> = {
  'companion-cat': { name: '小猫', dir: 'cat' },
  'companion-dog': { name: '小狗', dir: 'dog' },
  'companion-hamster': { name: '仓鼠', dir: 'hamster' },
  'companion-lion': { name: '狮子', dir: 'lion' },
  'companion-tiger': { name: '老虎', dir: 'tiger' },
  'companion-dragon': { name: '东海龙王', dir: 'donghai' },
  'companion-yinglong': { name: '应龙', dir: 'yinglong' },
  'companion-zhulong': { name: '烛龙', dir: 'zhulong' },
  'companion-qinglong': { name: '青龙', dir: 'qinglong' },
  'companion-baihu': { name: '白虎', dir: 'baihu' },
  'companion-zhuque': { name: '朱雀', dir: 'zhuque' },
  'companion-xuanwu': { name: '玄武', dir: 'xuanwu' },
}

const props = withDefaults(defineProps<{
  animalId: CompanionId
  mood: number
  level?: number
  action?: CompanionAnimation | null
  actionNonce?: number
  /** 满级视频是否静音；默认静音，保证手机端可以自动播放。 */
  videoMuted?: boolean
}>(), { videoMuted: true })
const emit = defineEmits<{ (event: 'tap'): void }>()

const ANIMATION_MS = 680
const look = computed(() => LOOKS[props.animalId] ?? LOOKS['companion-dog'])
const level = computed(() => {
  const raw = Number.isFinite(props.level) ? Number(props.level) : 1
  return Math.min(15, Math.max(1, Math.round(raw)))
})
const mood = computed(() => {
  const raw = Number.isFinite(props.mood) ? props.mood : 0
  return Math.min(100, Math.max(0, Math.round(raw)))
})
const low = computed(() => mood.value < 40)
const src = computed(() => `${import.meta.env.BASE_URL}pets/${look.value.dir}/lv${level.value}.webp?v=20261119`)
/** 有满级视频的伙伴：东海龙王、烛龙、应龙；其他伙伴仍走图片。 */
const MAX_VIDEO_DIRS = new Set(['donghai', 'zhulong', 'yinglong'])
const isMaxVideo = computed(() => MAX_VIDEO_DIRS.has(look.value.dir) && level.value === 15)
const videoSrc = computed(() => `${import.meta.env.BASE_URL}pets/${look.value.dir}/lv15.mp4?v=20261228`)
const videoMuted = computed(() => props.videoMuted)
const videoEl = ref<HTMLVideoElement | null>(null)

/** `muted` 是视频元素的 DOM property；Vue 的属性绑定在部分环境下不会同步它。 */
function syncVideoMuted(): void {
  if (videoEl.value !== null) videoEl.value.muted = videoMuted.value
}
watch([isMaxVideo, videoMuted], syncVideoMuted, { flush: 'post' })
watch(videoEl, syncVideoMuted, { flush: 'post' })
onMounted(() => { void nextTick(syncVideoMuted) })

const animation = ref<CompanionAnimation | null>(null)
let timer: number | undefined

function play(kind: CompanionAnimation): void {
  animation.value = null
  // 先清空再在下一帧加类，连续点击也能重新触发同一段动画。
  requestAnimationFrame(() => { animation.value = kind })
  if (timer !== undefined) window.clearTimeout(timer)
  timer = window.setTimeout(() => { animation.value = null; timer = undefined }, ANIMATION_MS)
}

watch(
  () => props.actionNonce,
  () => { if (props.action) play(props.action) },
)

function tap(): void {
  play('pet')
  emit('tap')
}

onBeforeUnmount(() => { if (timer !== undefined) window.clearTimeout(timer) })
</script>

<template>
  <button
    type="button"
    class="companion"
    :class="[`is-${animation ?? 'idle'}`, { 'is-low': low }]"
    data-testid="animal-avatar"
    :data-animal="animalId"
    :data-level="level"
    :data-action="animation ?? 'idle'"
    :aria-label="`${look.name}伙伴，Lv.${level}，心情 ${mood}/100，点我摸摸`"
    @click="tap"
  >
    <video
      v-if="isMaxVideo"
      class="companion__image companion__video"
      data-testid="companion-max-video"
      ref="videoEl"
      :src="videoSrc"
      :poster="src"
      :muted="videoMuted"
      autoplay
      loop
      playsinline
      preload="metadata"
    ></video>
    <img
      v-else
      class="companion__image"
      :src="src"
      :alt="`${look.name} Lv.${level}`"
      draggable="false"
      decoding="async"
    />
  </button>
</template>

<style scoped>
.companion {
  display: grid;
  place-items: center;
  width: min(72vw, 20rem);
  aspect-ratio: 1;
  padding: 0;
  border: 0;
  background: radial-gradient(circle at 50% 45%, rgb(126 220 255 / 14%), transparent 66%);
  cursor: pointer;
  -webkit-tap-highlight-color: transparent;
}
.companion__image {
  width: 100%;
  height: 100%;
  object-fit: contain;
  transform-origin: 50% 88%;
  user-select: none;
  -webkit-user-drag: none;
  transition: filter .25s ease;
}
.companion__video { border-radius: var(--ds-radius-md, 1rem); }
.companion.is-low .companion__image { filter: saturate(.72) brightness(.9); }

.companion.is-eat .companion__image { animation: companion-eat .34s ease-in-out 2; }
.companion.is-pet .companion__image { animation: companion-pet .34s ease-out; }
.companion.is-play .companion__image { animation: companion-play .62s ease-out; }

@keyframes companion-eat {
  0%, 100% { transform: translateY(0) scale(1, 1); }
  45% { transform: translateY(3px) scale(1.03, .97); }
}
@keyframes companion-pet {
  0% { transform: scale(1, 1); }
  35% { transform: scale(1.06, .94) rotate(-2deg); }
  70% { transform: scale(.98, 1.02) rotate(1.5deg); }
  100% { transform: scale(1, 1); }
}
@keyframes companion-play {
  0%, 100% { transform: translateY(0) rotate(0); }
  25% { transform: translateY(-10px) rotate(-3deg); }
  50% { transform: translateY(0) rotate(3deg); }
  75% { transform: translateY(-6px) rotate(-2deg); }
}
@media (prefers-reduced-motion: reduce) {
  .companion__image { animation: none !important; }
}
</style>
