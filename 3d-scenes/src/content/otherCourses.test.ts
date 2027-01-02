import { describe, expect, it } from 'vitest'
import { OTHER_COURSE_PAGES, otherCourseHref } from './otherCourses'

const tables = import.meta.glob<string>(['../../../cv-course/src/content/*/index.ts', '../../../linear-algebra/src/content/*/index.ts'], { query: '?raw', import: 'default', eager: true })
const routes = (folder: string) =>
  new Set(Object.entries(tables).filter(([f]) => f.includes(`/${folder}/`)).flatMap(([, t]) => [...t.matchAll(/\bpath:\s*["']([^"']+)["']/g)].map((m) => m[1])))

describe('links to other courses', () => {
  it.runIf(Object.keys(tables).length > 0)('point at routes that exist in the sibling course', () => {
    const known = { cv: routes('cv-course'), la: routes('linear-algebra') }
    for (const key of Object.keys(OTHER_COURSE_PAGES)) {
      const [course, path] = key.split(':') as ['cv' | 'la', string]
      expect(known[course].has(path), key).toBe(true)
    }
  })
  it('build links beside this course under the same base', () => {
    expect(otherCourseHref('cv:/course/08-2-neural-3d')).toBe(`${import.meta.env.BASE_URL}../cv-course/course/08-2-neural-3d`)
    expect(otherCourseHref('la:/deep/camera-matrix')).toBe(`${import.meta.env.BASE_URL}../linear-algebra/deep/camera-matrix`)
  })
})
