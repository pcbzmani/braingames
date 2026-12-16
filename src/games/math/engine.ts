import type { MathOp } from '@/levels/types'
import { seededRng, shuffle } from '@/utils/rng'

export interface MathQuestion {
  a: number
  b: number
  op: '+' | '-' | '×' | '÷'
  answer: number
  display: string
  choices: number[]
}

function makeQuestion(op: '+' | '-' | '×' | '÷', maxVal: number, rng: () => number): MathQuestion {
  let a: number
  let b: number
  let answer: number

  if (op === '+') {
    a = Math.floor(rng() * maxVal) + 1
    b = Math.floor(rng() * maxVal) + 1
    answer = a + b
  } else if (op === '-') {
    a = Math.floor(rng() * maxVal) + 1
    b = Math.floor(rng() * a) + 1 // ensure non-negative result (can be 0)
    answer = a - b
  } else if (op === '×') {
    const half = Math.ceil(Math.sqrt(maxVal))
    a = Math.floor(rng() * half) + 2
    b = Math.floor(rng() * half) + 2
    answer = a * b
  } else {
    b = Math.floor(rng() * 10) + 2
    answer = Math.floor(rng() * 10) + 1
    a = b * answer
  }

  // Symmetric distractor pool around `answer`, shuffled with rng so `answer` isn't biased to be largest
  const symmetricOffsets = [-5, -4, -3, -2, -1, 1, 2, 3, 4, 5]
  const candidates = shuffle(symmetricOffsets, rng)
    .map(off => answer + off)
    .filter(w => w >= 0 && w !== answer)

  const wrong: number[] = []
  for (const w of candidates) {
    if (!wrong.includes(w)) wrong.push(w)
    if (wrong.length >= 3) break
  }

  // Fallback for edge cases (ensures 3 distinct non-negative distractors even if answer === 0)
  let fallback = 1
  while (wrong.length < 3) {
    const w = answer + fallback
    if (w >= 0 && w !== answer && !wrong.includes(w)) wrong.push(w)
    fallback++
  }

  const choices = shuffle([answer, ...wrong], rng)

  return { a, b, op, answer, display: `${a} ${op} ${b} = ?`, choices }
}

export function generateQuestions(operation: MathOp, count: number, maxVal: number, seed: number): MathQuestion[] {
  const rng = seededRng(seed)
  const ops: ('+' | '-' | '×' | '÷')[] = operation === 'mixed' ? ['+', '-', '×', '÷'] : [operation]
  return Array.from({ length: count }, (_, i) => {
    const op = ops[i % ops.length]
    return makeQuestion(op, maxVal, rng)
  })
}
