/** 深海精灵：每日签到收集碎片，3 片合成一只。 */
export interface SpiritReward {
  readonly id: string
  readonly name: string
  readonly emoji: string
  /** public/spirits 下的图片文件名；缺省时用 emoji 精灵形象。 */
  readonly image?: string
  /** 15 级成长插画目录：public/spirits/<dir>/lv1.webp … lv15.webp。 */
  readonly dir?: string
  readonly description: string
}

export const SPIRIT_SHARDS_PER_UNLOCK = 3

export const SPIRIT_REWARDS: readonly SpiritReward[] = [
  {
    id: 'spirit-anglerfish',
    name: '安康鱼',
    emoji: '🐟',
    image: 'anglerfish.webp',
    dir: 'angler',
    description: '头顶小灯笼的深海猎手，安静地等在黑暗里。',
  },
  {
    id: 'spirit-uglyfish',
    name: '丑丑怪鱼',
    emoji: '🐡',
    dir: 'uglyfish',
    description: '长得有点着急，脾气却很好的深海怪鱼。',
  },
]

/** 异色精灵：颜色变异版，靠连续全对题组兑换。 */
export interface ShinySpirit {
  readonly id: string
  readonly name: string
  readonly emoji: string
  readonly image: string
  readonly baseId: string
  readonly description: string
}

/** 每 5 次全对题组可以领取一只异色精灵。 */
export const PERFECT_SESSIONS_PER_SHINY = 15

export const SHINY_SPIRITS: readonly ShinySpirit[] = [
  {
    id: 'shiny-anglerfish-red',
    name: '异色·黑红安康鱼',
    emoji: '🐟',
    image: 'anglerfish-shiny-red.webp',
    baseId: 'spirit-anglerfish',
    description: '黑底红纹的异色安康鱼，像一盏红色的小灯。',
  },
  {
    id: 'shiny-uglyfish-blue',
    name: '异色·蓝光丑丑怪鱼',
    emoji: '🐡',
    image: 'uglyfish-shiny-blue.webp',
    baseId: 'spirit-uglyfish',
    description: '泛着蓝光的异色怪鱼，在深海里像一块会游的宝石。',
  },
]
