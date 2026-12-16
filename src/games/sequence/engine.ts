import type { SeqPattern } from '@/levels/types'
import { seededRng } from '@/utils/rng'

function isPrime(num: number): boolean {
  if (num < 2) return false
  for (let d = 2; d * d <= num; d++) {
    if (num % d === 0) return false
  }
  return true
}

function primes(n: number): number[] {
  const result: number[] = []
  let num = 2
  while (result.length < n) {
    if (isPrime(num)) result.push(num)
    num++
  }
  return result
}

export function generateSequence(pattern: SeqPattern, length: number, seed: number): number[] {
  // Decorrelate from level generator's initial RNG draw that selected the pattern
  const rng = seededRng(Math.imul(seed ^ 0x9e3779b9, 2654435761))

  switch (pattern) {
    case 'arithmetic': {
      const start = Math.floor(rng() * 10) + 1
      const diff = Math.floor(rng() * 9) + 2
      return Array.from({ length }, (_, i) => start + i * diff)
    }
    case 'geometric': {
      // Keep numbers readable and mentally computable across easy/medium/hard lengths
      let ratio: number
      let start: number
      if (length <= 6) {
        ratio = rng() < 0.5 ? 2 : 3
        start = Math.floor(rng() * 3) + 1
      } else if (length <= 8) {
        ratio = rng() < 0.65 ? 2 : 3
        start = ratio === 3 ? 1 : Math.floor(rng() * 4) + 1
      } else {
        ratio = 2
        start = Math.floor(rng() * 5) + 1
      }
      return Array.from({ length }, (_, i) => start * Math.pow(ratio, i))
    }
    case 'fibonacci': {
      const a = Math.floor(rng() * 5) + 1
      const b = Math.floor(rng() * 5) + 1
      const seq = [a, b]
      for (let i = 2; i < length; i++) seq.push(seq[i - 1] + seq[i - 2])
      return seq
    }
    case 'square': {
      const offset = Math.floor(rng() * 5) + 1
      return Array.from({ length }, (_, i) => Math.pow(i + offset, 2))
    }
    case 'prime': {
      const startIdx = Math.floor(rng() * 10)
      return primes(startIdx + length).slice(startIdx)
    }
    case 'alternating': {
      const a = Math.floor(rng() * 5) + 2
      const b = Math.floor(rng() * 5) + 10
      return Array.from({ length }, (_, i) => (i % 2 === 0 ? a * (Math.floor(i / 2) + 1) : b + i))
    }
  }
}

export function getPatternLabel(pattern: SeqPattern): string {
  const labels: Record<SeqPattern, string> = {
    arithmetic: 'Arithmetic',
    geometric: 'Geometric',
    fibonacci: 'Fibonacci',
    square: 'Perfect Squares',
    prime: 'Prime Numbers',
    alternating: 'Alternating',
  }
  return labels[pattern]
}
