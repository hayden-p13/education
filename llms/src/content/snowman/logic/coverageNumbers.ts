// How often the model has seen the last 1, 2 or 3 words before, in writing it did not learn from.
import { NEW_SENTENCES } from './corpus'
import { coverage, model, type Back } from './tally'

export const COVERAGE = ([1, 2, 3] as Back[]).map((back) => {
  const c = coverage(model, NEW_SENTENCES, back)
  return {
    back,
    percent: Math.round((100 * c.seen) / c.places),
  }
})
