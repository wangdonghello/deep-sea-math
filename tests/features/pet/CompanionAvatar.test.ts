import { mount } from '@vue/test-utils'
import { describe, expect, it } from 'vitest'
import { nextTick } from 'vue'

import CompanionAvatar, { type CompanionId } from '@/features/pet/CompanionAvatar.vue'

const IDS: CompanionId[] = [
  'companion-cat', 'companion-dog', 'companion-hamster', 'companion-lion', 'companion-tiger',
  'companion-dragon', 'companion-yinglong', 'companion-zhulong', 'companion-qinglong',
  'companion-baihu', 'companion-zhuque', 'companion-xuanwu',
]
const DIRS: Record<CompanionId, string> = {
  'companion-cat': 'cat',
  'companion-dog': 'dog',
  'companion-hamster': 'hamster',
  'companion-lion': 'lion',
  'companion-tiger': 'tiger',
  'companion-dragon': 'donghai',
  'companion-yinglong': 'yinglong',
  'companion-zhulong': 'zhulong',
  'companion-qinglong': 'qinglong',
  'companion-baihu': 'baihu',
  'companion-zhuque': 'zhuque',
  'companion-xuanwu': 'xuanwu',
}

function frame(): Promise<void> {
  return new Promise((resolve) => requestAnimationFrame(() => resolve()))
}

describe('CompanionAvatar', () => {
  it.each(IDS)('%s 使用对应等级的插画', (id) => {
    const view = mount(CompanionAvatar, { props: { animalId: id, mood: 80, level: 1 } })
    expect(view.get('[data-animal]').attributes('data-animal')).toBe(id)
    expect(view.get('img').attributes('src')).toContain(`/pets/${DIRS[id]}/lv1.webp`)
    expect(view.get('img').attributes('alt')).toContain('Lv.1')
  })

  it('等级变化时切换到对应图片', () => {
    const view = mount(CompanionAvatar, { props: { animalId: 'companion-lion', mood: 80, level: 15 } })
    expect(view.get('[data-level]').attributes('data-level')).toBe('15')
    expect(view.get('img').attributes('src')).toContain('/pets/lion/lv15.webp')
    expect(view.get('img').attributes('alt')).toContain('Lv.15')
  })

  it('东海龙王 Lv15 满级时使用视频动画', async () => {
    const view = mount(CompanionAvatar, { props: { animalId: 'companion-dragon', mood: 80, level: 15 } })
    await nextTick()
    const video = view.get('video')
    expect(video.attributes('src')).toContain('/pets/donghai/lv15.mp4')
    expect(video.attributes('poster')).toContain('/pets/donghai/lv15.webp')
    expect(video.attributes('autoplay')).toBeDefined()
    expect(video.attributes('loop')).toBeDefined()
    expect(video.attributes('playsinline')).toBeDefined()
    expect(video.element.muted).toBe(true)
    expect(view.find('img').exists()).toBe(false)
  })

  it('未配置满级视频的伙伴或低等级仍是插画', () => {
    const other = mount(CompanionAvatar, { props: { animalId: 'companion-qinglong', mood: 80, level: 15 } })
    expect(other.find('video').exists()).toBe(false)
    expect(other.get('img').attributes('src')).toContain('/pets/qinglong/lv15.webp')

    const lower = mount(CompanionAvatar, { props: { animalId: 'companion-dragon', mood: 80, level: 14 } })
    expect(lower.find('video').exists()).toBe(false)
    expect(lower.get('img').attributes('src')).toContain('/pets/donghai/lv14.webp')
  })

  it('烛龙 Lv15 满级时也使用视频动画', async () => {
    const view = mount(CompanionAvatar, { props: { animalId: 'companion-zhulong', mood: 80, level: 15 } })
    await nextTick()
    const video = view.get('video')
    expect(video.attributes('src')).toContain('/pets/zhulong/lv15.mp4')
    expect(video.attributes('poster')).toContain('/pets/zhulong/lv15.webp')
    expect(video.element.muted).toBe(true)
    expect(view.find('img').exists()).toBe(false)

    const lower = mount(CompanionAvatar, { props: { animalId: 'companion-zhulong', mood: 80, level: 14 } })
    expect(lower.find('video').exists()).toBe(false)
    expect(lower.get('img').attributes('src')).toContain('/pets/zhulong/lv14.webp')
  })

  it('应龙 Lv15 满级时也使用视频动画', async () => {
    const view = mount(CompanionAvatar, { props: { animalId: 'companion-yinglong', mood: 80, level: 15 } })
    await nextTick()
    const video = view.get('video')
    expect(video.attributes('src')).toContain('/pets/yinglong/lv15.mp4')
    expect(video.attributes('poster')).toContain('/pets/yinglong/lv15.webp')
    expect(video.element.muted).toBe(true)
    expect(view.find('img').exists()).toBe(false)

    const lower = mount(CompanionAvatar, { props: { animalId: 'companion-yinglong', mood: 80, level: 14 } })
    expect(lower.find('video').exists()).toBe(false)
    expect(lower.get('img').attributes('src')).toContain('/pets/yinglong/lv14.webp')
  })

  it('东海龙王升到 Lv15 时从插画切换成视频', async () => {
    const view = mount(CompanionAvatar, { props: { animalId: 'companion-dragon', mood: 80, level: 14 } })
    expect(view.find('video').exists()).toBe(false)
    await view.setProps({ level: 15 })
    await nextTick()
    expect(view.get('video').attributes('src')).toContain('/pets/donghai/lv15.mp4')
  })

  it('满级视频可按属性切换静音', async () => {
    const view = mount(CompanionAvatar, {
      props: { animalId: 'companion-dragon', mood: 80, level: 15, videoMuted: false },
    })
    await nextTick()
    expect(view.get('video').element.muted).toBe(false)
  })

  it('点击 emit tap 并触发抚摸动画', async () => {
    const view = mount(CompanionAvatar, { props: { animalId: 'companion-cat', mood: 80 } })
    await view.get('[data-testid="animal-avatar"]').trigger('click')
    expect(view.emitted('tap')).toHaveLength(1)
    await frame()
    expect(view.classes()).toContain('is-pet')
  })

  it('投喂/玩耍动作可以通过 actionNonce 触发', async () => {
    const view = mount(CompanionAvatar, {
      props: { animalId: 'companion-dog', mood: 80, action: 'eat', actionNonce: 0 },
    })
    await view.setProps({ actionNonce: 1 })
    await nextTick()
    await frame()
    expect(view.classes()).toContain('is-eat')

    await view.setProps({ action: 'play', actionNonce: 2 })
    await nextTick()
    await frame()
    expect(view.classes()).toContain('is-play')
  })

  it('心情低时降低饱和度', () => {
    const low = mount(CompanionAvatar, { props: { animalId: 'companion-cat', mood: 10 } })
    expect(low.classes()).toContain('is-low')
  })
})
