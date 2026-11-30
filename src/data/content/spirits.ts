/** 深海精灵：每日签到收集碎片，3 片合成一只。 */
export interface SpiritReward {
  readonly id: string
  readonly name: string
  readonly emoji: string
  /** public/spirits 下的图片文件名。 */
  readonly image: string
  readonly description: string
}

export const SPIRIT_SHARDS_PER_UNLOCK = 3

export const SPIRIT_REWARDS: readonly SpiritReward[] = [
  {
    id: 'spirit-anglerfish',
    name: '安康鱼',
    emoji: '🐟',
    image: 'anglerfish.webp',
    description: '头顶小灯笼的深海猎手，安静地等在黑暗里。',
  },
  {
    id: 'spirit-uglyfish',
    name: '丑丑怪鱼',
    emoji: '🐡',
    image: 'uglyfish.webp',
    description: '长得有点着急，脾气却很好的深海怪鱼。',
  },
]
