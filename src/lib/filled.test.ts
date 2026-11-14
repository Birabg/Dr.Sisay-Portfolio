import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isFilled } from './filled.ts'

test('isFilled', () => {
  assert.equal(isFilled('General Surgeon'), true)
  assert.equal(isFilled(''), false)
  assert.equal(isFilled('   '), false)
  assert.equal(isFilled(undefined), false)
  assert.equal(isFilled(null), false)
  assert.equal(isFilled('[Year]'), false)
  assert.equal(isFilled('I usually reply within [2 days].'), false)
  assert.equal(isFilled('name@example.com'), false)
  assert.equal(isFilled('https://EXAMPLE.com/x'), false)
  assert.equal(isFilled(['a', 'b']), true)
  assert.equal(isFilled(['a', '[b]']), false)
  assert.equal(isFilled([]), false)
  assert.equal(isFilled(2024), true)
})
