import { describe, expect, it } from 'vitest'

import { QUESTION_BANK_BY_GRADE } from '@/data/content'

const scene = /洛克王国|魔法学院|宠物园|天空城|彩虹湿地|咕噜球工坊|星辉广场|魔法图书馆|云朵农场|星际驿站|魔法列车/

describe('grade 2/3 curriculum mix', () => {
  it('grade 2 stories use Roco scenes and include ordering/rank', () => {
    const questions = QUESTION_BANK_BY_GRADE[2]?.questions ?? []
    expect(questions).toHaveLength(241)
    const original = questions.slice(0, 216)
    expect(original.every((question) => scene.test(question.story.body))).toBe(true)
    expect(original.filter((question) => question.tags.includes('ordering')).length).toBeGreaterThanOrEqual(6)
    expect(original.filter((question) => question.tags.includes('ordinal')).length).toBeGreaterThanOrEqual(2)
  })

  it('grade 3 keeps ordering/rank and adds curriculum topics', () => {
    const questions = QUESTION_BANK_BY_GRADE[3]?.questions ?? []
    expect(questions).toHaveLength(346)
    expect(questions.filter((question) => question.tags.includes('ordering')).length).toBeGreaterThanOrEqual(6)
    expect(questions.filter((question) => question.tags.includes('ordinal')).length).toBeGreaterThanOrEqual(2)
    expect(questions.some((question) => question.tags.includes('skill-fraction-of-quantity'))).toBe(true)
    expect(questions.some((question) => question.tags.includes('skill-perimeter'))).toBe(true)
  })

  it('grade 2 time/distance contexts include comparison and total questions', () => {
    const questions = QUESTION_BANK_BY_GRADE[2]?.questions.filter((question) => question.type === 'unit-time-route') ?? []
    expect(questions.some((question) => question.story.body.includes('远多少'))).toBe(true)
    expect(questions.some((question) => question.story.body.includes('多用'))).toBe(true)
    expect(questions.some((question) => question.story.body.includes('一共'))).toBe(true)
  })
})
