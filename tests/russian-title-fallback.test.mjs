import assert from 'node:assert/strict'
import { test } from 'node:test'
import { getRussianTextFallback } from '../src/api/russianTitleFallback.ts'

test('older Finnish catalog spelling Aljoska becomes Алёшка', () => {
  assert.equal(getRussianTextFallback('ALJOSKA'), 'Алёшка')
})

test('modern Russian transliterations keep their usual spelling', () => {
  assert.equal(getRussianTextFallback('Aljosha'), 'Алёша')
  assert.equal(getRussianTextFallback('Masha'), 'Маша')
  assert.equal(getRussianTextFallback('Pushkin'), 'Пушкин')
})
