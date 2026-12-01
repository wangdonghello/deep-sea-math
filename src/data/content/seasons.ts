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
}

export const SEASON_STARS_TO_UNLOCK = 3

export const SEASONS: readonly Season[] = [
  {
    id: 'S1', name: '马戏团赛季', emoji: '🎪', outfitName: '马戏团装扮',
    description: '给小丑鱼伙伴换上马戏团装扮，做 3 道赛季题集星。',
    questions: [
      { id: 's1-q1', prompt: '小丑抛球，3 组每组 4 个球，一共有多少个球？', answer: '12', explanation: '3 × 4 = 12。' },
      { id: 's1-q2', prompt: '帐篷外沿长 20 米，每隔 4 米插一面彩旗，两端都插，一共几面？', answer: '6', explanation: '20 ÷ 4 = 5 段，两端都插加 1，共 6 面。' },
      { id: 's1-q3', prompt: '观众席每排坐 8 人，坐满 5 排，一共多少人？', answer: '40', explanation: '8 × 5 = 40 人。' },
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
  },
  {
    id: 'S3', name: '星光祭赛季', emoji: '✨', outfitName: '星光装扮',
    description: '在星光祭收集星光，做 3 道赛季题集星。',
    questions: [
      { id: 's3-q1', prompt: '一包星星贴纸有 6 张，4 包一共有多少张？', answer: '24', explanation: '6 × 4 = 24 张。' },
      { id: 's3-q2', prompt: '灯笼按红、蓝、黄循环排列，第 17 盏是什么颜色？', answer: '蓝', explanation: '17 ÷ 3 = 5 余 2，余 2 是蓝色。' },
      { id: 's3-q3', prompt: '30 颗糖平均分给 5 个人，每人几颗？', answer: '6', explanation: '30 ÷ 5 = 6 颗。' },
    ],
  },
]
