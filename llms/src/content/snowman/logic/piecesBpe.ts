// Byte-pair encoding: start from single symbols and keep gluing the most frequent neighboring pair.
// Used by scripts/train-pieces.mjs (offline) and by both plays of lesson 2 (in the browser).
// Node runs this file directly, so it must stay free of imports and of syntax Node cannot strip.

/** A distinct word as a row of symbols, and how many times it occurs. */
export type Row<T> = { syms: T[]; n: number }
export type Pair<T> = { a: T; b: T; count: number }

/** The most frequent neighboring pair. Ties go to the pair met first. */
export function topPair<T extends string | number>(rows: Row<T>[]): Pair<T> | undefined {
  const counts = new Map<string, Pair<T>>()
  for (const { syms, n } of rows)
    for (let i = 0; i + 1 < syms.length; i++) {
      const key = `${syms[i]}\u0000${syms[i + 1]}`
      const p = counts.get(key)
      if (p) p.count += n
      else counts.set(key, { a: syms[i], b: syms[i + 1], count: n })
    }
  let best: Pair<T> | undefined
  for (const p of counts.values()) if (!best || p.count > best.count) best = p
  return best
}

/** Glue every `a b` in a row into `ab`, from left to right. */
export function glue<T>(syms: T[], a: T, b: T, ab: T): T[] {
  const out: T[] = []
  for (let i = 0; i < syms.length; i++) {
    if (syms[i] === a && syms[i + 1] === b) {
      out.push(ab)
      i++
    } else out.push(syms[i])
  }
  return out
}

/** The same word-splitting rule as GPT-2: a space travels with the word after it, so pieces never span two words. */
export const chunks = (text: string): string[] =>
  text.match(/'(?:s|t|re|ve|m|ll|d)| ?\p{L}+| ?\p{N}+| ?[^\s\p{L}\p{N}]+|\s+(?!\S)|\s+/gu) ?? []

/** Pieces 0 to 255 are the 256 possible bytes. Piece 256 + i is made by the i-th glue step. */
export const BYTES = 256
export type Merge = readonly [number, number]

export function makeEncoder(merges: readonly Merge[]) {
  const rank = new Map(merges.map(([a, b], i) => [`${a} ${b}`, i]))
  const encoder = new TextEncoder()
  return (text: string): number[] =>
    chunks(text).flatMap((chunk) => {
      let syms: number[] = [...encoder.encode(chunk)]
      for (;;) {
        let best: number | undefined
        for (let i = 0; i + 1 < syms.length; i++) {
          const r = rank.get(`${syms[i]} ${syms[i + 1]}`)
          if (r !== undefined && (best === undefined || r < best)) best = r
        }
        if (best === undefined) return syms
        syms = glue(syms, merges[best][0], merges[best][1], BYTES + best)
      }
    })
}

/** The bytes each piece stands for, in piece-number order. */
export function pieceBytes(merges: readonly Merge[]): number[][] {
  const out: number[][] = Array.from({ length: BYTES }, (_, i) => [i])
  for (const [a, b] of merges) out.push([...out[a], ...out[b]])
  return out
}

/** Text as shown: usually one piece. A character that needs several pieces is shown once, with all their numbers. */
export type Cluster = { text: string; ids: number[] }

export function clusters(ids: number[], bytes: number[][]): Cluster[] {
  const decoder = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true })
  const out: Cluster[] = []
  let held: number[] = []
  let heldIds: number[] = []
  for (const id of ids) {
    held.push(...bytes[id])
    heldIds.push(id)
    try {
      out.push({ text: decoder.decode(new Uint8Array(held)), ids: heldIds })
      held = []
      heldIds = []
    } catch {
      /* the piece ends in the middle of a character: wait for the next one */
    }
  }
  return out
}
