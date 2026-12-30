import { describe, expect, it } from 'vitest'

import { QUESTION_BANK_BY_GRADE } from '@/data/content'

function numbersOf(text: string): number[] {
  return text.match(/\d+/g)?.map(Number) ?? []
}

describe('grade 1/2 arithmetic audit', () => {
  it('grade 2 added animal/material stories use matching classifiers', () => {
    const expected = new Map([
      ['g2-217', '只小虾'],
      ['g2-218', '只海星'],
      ['g2-219', '枚贝壳'],
      ['g2-220', '只海龟'],
      ['g2-221', '条小鱼'],
      ['g2-222', '颗珍珠'],
      ['g2-223', '颗珊瑚珠'],
      ['g2-224', '只海马'],
      ['g2-225', '枚螺壳'],
      ['g2-226', '只水母'],
    ])
    const questions = QUESTION_BANK_BY_GRADE[2]?.questions ?? []
    for (const [id, classifier] of expected) {
      const question = questions.find((item) => item.id === id)
      expect(question, id).toBeDefined()
      expect(question!.story.body, id).toContain(classifier)
    }
  })

  it('grade 2 new multiplication/division stories count cards, stickers, beads, and stamps correctly', () => {
    const expected = new Map<string, { phrase: string; unit: string }>([
      ['g2-232', { phrase: '张观察卡', unit: '张' }],
      ['g2-233', { phrase: '张贝壳图卡', unit: '张' }],
      ['g2-234', { phrase: '张彩珠贴纸', unit: '张' }],
      ['g2-235', { phrase: '张小鱼贴纸', unit: '张' }],
      ['g2-236', { phrase: '张珊瑚贴纸', unit: '张' }],
      ['g2-237', { phrase: '张海星卡片', unit: '张' }],
      ['g2-238', { phrase: '颗玻璃珠', unit: '颗' }],
      ['g2-239', { phrase: '枚海洋邮票', unit: '枚' }],
      ['g2-240', { phrase: '张珍珠贴纸', unit: '张' }],
      ['g2-241', { phrase: '张海螺卡片', unit: '张' }],
    ])
    const questions = QUESTION_BANK_BY_GRADE[2]?.questions ?? []
    for (const [id, { phrase, unit }] of expected) {
      const question = questions.find((item) => item.id === id)
      expect(question, id).toBeDefined()
      expect(question!.story.body, id).toContain(phrase)
      expect(question!.answer.unit, id).toBe(unit)
    }
  })

  it('grade 1 unit/time/route answers follow sum or difference and match units', () => {
    const questions = QUESTION_BANK_BY_GRADE[1]?.questions.filter(
      (question) => question.type === 'unit-time-route',
    ) ?? []
    for (const question of questions) {
      const [a, b] = numbersOf(question.story.body)
      const expected = question.story.body.includes('相差') ? Math.abs(a - b) : a + b
      expect(question.answer.value, question.story.body).toBe(expected)
      const unit = question.story.body.includes('毫升') ? '毫升'
        : question.story.body.includes('厘米') ? '厘米'
          : question.story.body.includes('分钟') ? '分钟'
            : question.story.body.includes('元') ? '元'
              : '米'
      expect(question.answer.unit).toBe(unit)
    }
  })

  it('grade 1/2 “下一个数” answers are the fifth term, not the fourth', () => {
    for (const grade of [1, 2] as const) {
      for (const question of QUESTION_BANK_BY_GRADE[grade]?.questions ?? []) {
        if (question.type !== 'pattern-data' || !question.story.body.includes('下一个数')) continue
        const values = numbersOf(question.story.body)
        const step = values[1] - values[0]
        expect(question.answer.value, question.story.body).toBe(values.at(-1)! + step)
      }
    }
  })

  it('grade 2 multiplication/division answers and units match the wording', () => {
    const questions = QUESTION_BANK_BY_GRADE[2]?.questions.filter(
      (question) => question.type === 'mul-div',
    ) ?? []
    for (const question of questions) {
      const values = numbersOf(question.story.body)
      const [a, b] = values
      if (question.story.body.includes('平均分给')) {
        expect(question.answer.value, question.story.body).toBe(a / b)
        const newUnits = new Map([['g2-237', '张'], ['g2-238', '颗'], ['g2-239', '枚'], ['g2-240', '张'], ['g2-241', '张']])
        expect(question.answer.unit, question.id).toBe(newUnits.get(question.id) ?? '颗')
      } else if (question.story.body.includes('每盒装')) {
        expect(question.answer.value, question.story.body).toBe(a / b)
        expect(question.answer.unit).toBe('盒')
      } else {
        expect(question.answer.value, question.story.body).toBe(a * b)
        const isNewQuestion = question.id.startsWith('g2-') && Number(question.id.slice(3)) >= 232
        if (isNewQuestion) expect(question.answer.unit, question.id).toBe('张')
      }
    }
  })

  it('grade 2 grouping questions use multiplication totals and sensible units', () => {
    const questions = QUESTION_BANK_BY_GRADE[2]?.questions.filter(
      (question) => question.type === 'unknown-relation',
    ) ?? []
    for (const question of questions) {
      if (question.story.body.includes('可以分成几个小组')) {
        const [each, total] = numbersOf(question.story.body)
        expect(question.answer.value, question.story.body).toBe(total / each)
        expect(question.answer.unit).toBe('组')
      }
      if (question.story.body.includes('平均放进') && question.story.body.includes('每盒几个')) {
        const [total, boxes] = numbersOf(question.story.body)
        expect(question.answer.value, question.story.body).toBe(total / boxes)
        expect(question.answer.unit).toBe('个')
      }
    }
  })
})
