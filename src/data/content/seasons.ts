/** 赛季活动：做赛季题集星星，集齐 3 颗解锁当季装扮。 */
export interface SeasonQuestion {
  readonly id: string
  readonly prompt: string
  readonly answer: string
  readonly explanation: string
}

export interface Season {
  readonly id: string
  readonly name: string
  readonly emoji: string
  readonly outfitName: string
  readonly description: string
  readonly questions: readonly SeasonQuestion[]
  /** 语文赛季题；语文 Tab 下的赛季专用使用这一组。 */
  readonly chineseQuestions: readonly SeasonQuestion[]
}

export const SEASON_STARS_TO_UNLOCK = 3
export const SEASON_CORRECT_PER_COIN = 2

export const SEASONS: readonly Season[] = [
  {
    id: 'S1', name: '马戏团赛季', emoji: '🎪', outfitName: '马戏团装扮',
    description: '给小丑鱼伙伴换上马戏团装扮，做 3 道赛季题集星。',
    questions: [
      { id: 's1-q1', prompt: '小丑抛球，3 组每组 4 个球，一共有多少个球？', answer: '12', explanation: '3 × 4 = 12。' },
      { id: 's1-q2', prompt: '帐篷外沿长 20 米，每隔 4 米插一面彩旗，两端都插，一共几面？', answer: '6', explanation: '20 ÷ 4 = 5 段，两端都插加 1，共 6 面。' },
      { id: 's1-q3', prompt: '观众席每排坐 8 人，坐满 5 排，一共多少人？', answer: '40', explanation: '8 × 5 = 40 人。' },
    ],
    chineseQuestions: [
      { id: 's1-c1', prompt: '“马戏团”的“团”拼音是 tuán，声调是第几声？', answer: '2', explanation: 'tuán 是第二声。' },
      { id: 's1-c2', prompt: '“小丑”的“丑”字一共有几笔？', answer: '4', explanation: '“丑”共 4 笔。' },
      { id: 's1-c3', prompt: '“马戏团”三个字里，“马”的拼音是什么？', answer: 'mǎ', explanation: '“马”读 mǎ。' },
    ],
  },
  {
    id: 'S2', name: '深海乐队赛季', emoji: '🎺', outfitName: '乐队装扮',
    description: '和深海乐队一起演奏，做 3 道赛季题集星。',
    questions: [
      { id: 's2-q1', prompt: '一只章鱼有 8 条腕，3 只章鱼一共有多少条腕？', answer: '24', explanation: '8 × 3 = 24 条。' },
      { id: 's2-q2', prompt: '乐队有 30 人，每 5 人一组，可以分成几组？', answer: '6', explanation: '30 ÷ 5 = 6 组。' },
      { id: 's2-q3', prompt: '18 米长的舞台边每隔 3 米挂一盏贝壳灯，两端都挂，一共几盏？', answer: '7', explanation: '18 ÷ 3 = 6 段，两端都挂加 1，共 7 盏。' },
    ],
    chineseQuestions: [
      { id: 's2-c1', prompt: '“乐队”的“乐”在这里读什么？', answer: 'yuè', explanation: '“乐队”的“乐”读 yuè。' },
      { id: 's2-c2', prompt: '“章鱼”的“章”字一共有几笔？', answer: '11', explanation: '“章”共 11 笔。' },
      { id: 's2-c3', prompt: '“贝壳”的“贝”拼音是 bèi，声调是第几声？', answer: '4', explanation: 'bèi 是第四声。' },
    ],
  },
  {
    id: 'S3', name: '星光祭赛季', emoji: '✨', outfitName: '星光装扮',
    description: '在星光祭收集星光，做 3 道赛季题集星。',
    questions: [
      { id: 's3-q1', prompt: '一包星星贴纸有 6 张，4 包一共有多少张？', answer: '24', explanation: '6 × 4 = 24 张。' },
      { id: 's3-q2', prompt: '灯笼按红、蓝、黄循环排列，第 17 盏是什么颜色？', answer: '蓝', explanation: '17 ÷ 3 = 5 余 2，余 2 是蓝色。' },
      { id: 's3-q3', prompt: '30 颗糖平均分给 5 个人，每人几颗？', answer: '6', explanation: '30 ÷ 5 = 6 颗。' },
    ],
    chineseQuestions: [
      { id: 's3-c1', prompt: '“星光”的“星”拼音是 xīng，声调是第几声？', answer: '1', explanation: 'xīng 是第一声。' },
      { id: 's3-c2', prompt: '“灯笼”的“灯”字一共有几笔？', answer: '6', explanation: '“灯”共 6 笔。' },
      { id: 's3-c3', prompt: '“星星”的“星”部首是什么？', answer: '日', explanation: '“星”的部首是“日”。' },
    ],
  },
]

/** 赛季换装精灵：用赛季币兑换蛋后随机获得。 */
export interface SeasonSkin {
  readonly id: string
  readonly seasonId: string
  readonly name: string
  readonly emoji: string
  readonly image: string
  readonly baseId: string
  readonly description: string
}

export const SEASON_SKINS: readonly SeasonSkin[] = [
  { id: 'skin-circus-anglerfish', seasonId: 'S1', name: '马戏团·黑红安康鱼', emoji: '🎪', image: 'anglerfish-circus.webp', baseId: 'spirit-anglerfish', description: '红黑配色的马戏团安康鱼。' },
  { id: 'skin-circus-uglyfish', seasonId: 'S1', name: '马戏团·蓝紫丑丑怪鱼', emoji: '🎪', image: 'uglyfish-circus.webp', baseId: 'spirit-uglyfish', description: '马戏团灯下的丑丑怪鱼。' },
  { id: 'skin-fairytale-anglerfish', seasonId: 'S2', name: '童话·粉紫安康鱼', emoji: '🏰', image: 'anglerfish-fairytale.webp', baseId: 'spirit-anglerfish', description: '像童话灯笼一样的安康鱼。' },
  { id: 'skin-fairytale-uglyfish', seasonId: 'S2', name: '童话·粉蓝丑丑怪鱼', emoji: '🏰', image: 'uglyfish-fairytale.webp', baseId: 'spirit-uglyfish', description: '穿上童话色彩的丑丑怪鱼。' },
  { id: 'skin-star-anglerfish', seasonId: 'S3', name: '星光·蓝金安康鱼', emoji: '✨', image: 'anglerfish-star.webp', baseId: 'spirit-anglerfish', description: '在星光祭发光的安康鱼。' },
  { id: 'skin-star-uglyfish', seasonId: 'S3', name: '星光·蓝光丑丑怪鱼', emoji: '✨', image: 'uglyfish-star.webp', baseId: 'spirit-uglyfish', description: '带着蓝色星光的丑丑怪鱼。' },
]

/** 赛季限定精灵：每个赛季有自己的一套精灵，靠赛季蛋获得。 */
export interface SeasonSpirit {
  readonly id: string
  readonly seasonId: string
  readonly name: string
  readonly emoji: string
  readonly description: string
}

export const SEASON_SPIRITS: readonly SeasonSpirit[] = [
  { id: 'circus-clownfish', seasonId: 'S1', name: '马戏团小丑鱼', emoji: '🐠', description: '脸上画着油彩的小丑鱼。' },
  { id: 'circus-seal', seasonId: 'S1', name: '马戏团海豹', emoji: '🦭', description: '会顶球的海豹演员。' },
  { id: 'fairytale-jelly', seasonId: 'S2', name: '童话水母', emoji: '🪼', description: '像小灯笼一样的童话水母。' },
  { id: 'fairytale-seahorse', seasonId: 'S2', name: '童话海马', emoji: '🐴', description: '披着星光披风的小海马。' },
  { id: 'star-ray', seasonId: 'S3', name: '星光鳐鱼', emoji: '🐟', description: '在夜海里拖着星光的鳐鱼。' },
  { id: 'star-starfish', seasonId: 'S3', name: '星光海星', emoji: '⭐', description: '会在水里发亮的小海星。' },
]
