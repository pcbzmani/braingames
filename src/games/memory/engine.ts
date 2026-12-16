// Pure memory match game engine

import { seededRng, shuffle } from '@/utils/rng'

const EMOJIS = [
  '🐶','🐱','🐭','🐹','🐰','🦊','🐻','🐼','🐨','🐯',
  '🦁','🐮','🐷','🐸','🐵','🦋','🐢','🦖','🦕','🐙',
  '🦑','🦀','🐡','🐠','🐟','🦜','🦢','🦩','🕊️','🦚',
  '🌸','🌺','🌻','🌹','🌷','🍀','🌿','🍁','🍄','🌊',
  '⚡','🔥','❄️','🌈','⭐','🌙','☀️','💎','🔮','🎯',
  '🚀','🛸','🎸','🎺','🎻','🥁','🎹','🎮','🕹️','🏆',
]

export interface MemCard {
  id: number
  emoji: string
  pairId: number
  flipped: boolean
  matched: boolean
}

export function createBoard(pairs: number, seed: number): MemCard[] {
  const selected = EMOJIS.slice(0, pairs)
  const cards: MemCard[] = []
  selected.forEach((emoji, i) => {
    cards.push({ id: i * 2, emoji, pairId: i, flipped: false, matched: false })
    cards.push({ id: i * 2 + 1, emoji, pairId: i, flipped: false, matched: false })
  })
  return shuffle(cards, seededRng(seed))
}

export function checkMatch(cards: MemCard[], a: number, b: number): boolean {
  return cards[a].pairId === cards[b].pairId
}

export function isComplete(cards: MemCard[]): boolean {
  return cards.every(c => c.matched)
}
