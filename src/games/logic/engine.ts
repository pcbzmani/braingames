// Simple logic deduction: N people, each with a unique attribute
// "Alice does NOT have the cat" / "Bob has the dog" style

import { seededRng, rngPick, shuffle } from '@/utils/rng'

export interface LogicPuzzle {
  entities: string[]
  attribute: string
  items: string[]
  clues: string[]
  solution: Record<string, string>  // entity -> item
  choices: string[]                 // for final answer question
  question: string
  questionEntity: string
}

interface ClueObj {
  type: 'pos' | 'neg'
  entityIdx: number
  item: string
  text: string
}

const ENTITY_SETS = [
  ['Alice', 'Bob', 'Carol'],
  ['Alice', 'Bob', 'Carol', 'Dave'],
  ['Alice', 'Bob', 'Carol', 'Dave', 'Eve'],
]
const PETS = ['cat', 'dog', 'fish', 'bird', 'hamster']
const COLORS = ['red', 'blue', 'green', 'yellow', 'purple']
const SPORTS = ['tennis', 'soccer', 'swimming', 'chess', 'cycling']
const FOODS = ['pizza', 'sushi', 'tacos', 'pasta', 'curry']

const ATTRIBUTE_SETS = [
  { name: 'pet', items: PETS },
  { name: 'favourite color', items: COLORS },
  { name: 'sport', items: SPORTS },
  { name: 'food', items: FOODS },
]

function getPermutations(arr: string[]): string[][] {
  if (arr.length <= 1) return [arr]
  const result: string[][] = []
  for (let i = 0; i < arr.length; i++) {
    const rest = [...arr.slice(0, i), ...arr.slice(i + 1)]
    for (const perm of getPermutations(rest)) {
      result.push([arr[i], ...perm])
    }
  }
  return result
}

function matchesClue(perm: string[], clue: ClueObj): boolean {
  return clue.type === 'pos'
    ? perm[clue.entityIdx] === clue.item
    : perm[clue.entityIdx] !== clue.item
}

function countWrongQuestionItems(perms: string[][], qIdx: number, targetItem: string): number {
  const wrongItems = new Set<string>()
  for (const perm of perms) {
    if (perm[qIdx] !== targetItem) wrongItems.add(perm[qIdx])
  }
  return wrongItems.size
}

export function generateLogicPuzzle(entityCount: number, clueCount: number, seed: number): LogicPuzzle {
  const rng = seededRng(seed)
  const entities = ENTITY_SETS.find(s => s.length === entityCount) ?? ENTITY_SETS[0]
  const attrSet = rngPick(rng, ATTRIBUTE_SETS)
  const items = shuffle(attrSet.items.slice(0, entities.length), rng)

  // Build solution: entities[i] -> items[i]
  const solution: Record<string, string> = {}
  entities.forEach((e, i) => {
    solution[e] = items[i]
  })

  // Pick question entity first so we NEVER generate a direct positive clue for it
  const qIdx = Math.floor(rng() * entities.length)
  const questionEntity = entities[qIdx]
  const targetItem = solution[questionEntity]

  // Build candidate clues (strictly excluding positive clue for questionEntity)
  const posCandidates: ClueObj[] = []
  const negCandidates: ClueObj[] = []

  entities.forEach((e, idx) => {
    if (idx !== qIdx) {
      posCandidates.push({
        type: 'pos',
        entityIdx: idx,
        item: solution[e],
        text: `${e} has the ${solution[e]}.`,
      })
    }
    items
      .filter(it => it !== solution[e])
      .forEach(it => {
        negCandidates.push({
          type: 'neg',
          entityIdx: idx,
          item: it,
          text: `${e} does NOT have the ${it}.`,
        })
      })
  })

  const posPool = shuffle(posCandidates, rng)
  const negPool = shuffle(negCandidates, rng)
  const usedTexts = new Set<string>()

  let validPerms = getPermutations(items)
  const chosen: ClueObj[] = []
  const maxPosClues = Math.max(1, Math.floor((entities.length - 1) / 2))
  let posUsed = 0

  const addClue = (clue: ClueObj) => {
    chosen.push(clue)
    usedTexts.add(clue.text)
    if (clue.type === 'pos') posUsed++
    validPerms = validPerms.filter(p => matchesClue(p, clue))
  }

  const pickBestFrom = (pool: ClueObj[], mustReduceWrongQ: boolean): ClueObj | null => {
    const currentWrongQ = countWrongQuestionItems(validPerms, qIdx, targetItem)
    for (const clue of pool) {
      if (usedTexts.has(clue.text)) continue
      const nextPerms = validPerms.filter(p => matchesClue(p, clue))
      if (nextPerms.length === validPerms.length) continue
      if (mustReduceWrongQ) {
        const nextWrongQ = countWrongQuestionItems(nextPerms, qIdx, targetItem)
        if (nextWrongQ < currentWrongQ) return clue
      } else {
        return clue
      }
    }
    return null
  }

  while (chosen.length < clueCount) {
    const wrongQ = countWrongQuestionItems(validPerms, qIdx, targetItem)
    if (wrongQ === 0 && validPerms.length === 1) break

    const slotsLeft = clueCount - chosen.length
    const mustReduceWrongQ = wrongQ > 0 && slotsLeft <= wrongQ

    let picked: ClueObj | null = null

    if (mustReduceWrongQ) {
      const preferNeg = rng() < 0.7
      const firstPool = preferNeg ? negPool : posPool
      const secondPool = preferNeg ? posPool : negPool
      picked = pickBestFrom(firstPool, true) ?? pickBestFrom(secondPool, true)
    } else {
      const allowPos = posUsed < maxPosClues
      const preferPos = allowPos && rng() < 0.3
      if (preferPos) {
        picked = pickBestFrom(posPool, false) ?? pickBestFrom(negPool, false)
      } else {
        picked = pickBestFrom(negPool, false) ?? (allowPos ? pickBestFrom(posPool, false) : null)
      }
    }

    if (!picked) {
      // Fallback: allow any remaining informative clue from either pool
      picked = pickBestFrom(negPool, false) ?? pickBestFrom(posPool, false)
    }
    if (!picked) break

    addClue(picked)
  }

  // Defensive guarantee: if questionEntity is still not uniquely determined, eliminate remaining wrong items
  if (countWrongQuestionItems(validPerms, qIdx, targetItem) > 0) {
    for (const clue of negPool) {
      if (usedTexts.has(clue.text) || clue.entityIdx !== qIdx) continue
      const nextPerms = validPerms.filter(p => matchesClue(p, clue))
      if (nextPerms.length < validPerms.length) {
        addClue(clue)
        if (countWrongQuestionItems(validPerms, qIdx, targetItem) === 0) break
      }
    }
  }

  const clues = shuffle(chosen, rng).map(c => c.text)
  const question = `What ${attrSet.name} does ${questionEntity} have?`
  const choices = shuffle(items, rng)

  return {
    entities,
    attribute: attrSet.name,
    items,
    clues,
    solution,
    choices,
    question,
    questionEntity,
  }
}
