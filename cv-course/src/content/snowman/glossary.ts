// Plain words used by the Ms. Snowman lessons of this course. The glossary page shows them when a lesson links there.
import type { Word } from '../../track/mlTerms'

export const snowmanWords: Pick<Word, 'id' | 'term' | 'def'>[] = [
  { id: 'sm-detector', term: 'detector', def: 'a model that looks at a photo and draws a box around each thing it finds, with a name and a score' },
  { id: 'sm-box', term: 'box', def: 'an upright rectangle that says roughly where one thing is in a photo' },
  { id: 'sm-overlap', term: 'overlap', def: 'for two boxes, how much of all the area they cover is covered by both, from 0% (apart) to 100% (identical)' },
  { id: 'sm-mask', term: 'mask', def: 'a yes or no for every pixel of a photo, saying whether it belongs to the thing' },
  { id: 'sm-segmentation', term: 'segmentation', def: 'deciding, pixel by pixel, which thing or kind of thing each part of a photo belongs to' },
  { id: 'sm-depth', term: 'depth', def: 'how far away something is from the camera or the eye that is looking at it' },
  { id: 'sm-scale', term: 'scale', def: 'how much real length one length in a photo stands for, at one particular distance' },
  { id: 'sm-viewpoint', term: 'viewpoint', def: 'the place a picture is taken from' },
  { id: 'sm-shift', term: 'shift', def: 'how far a thing sits from its old place when you compare a picture from one viewpoint with a picture from another; here we also call it the jump' },
  { id: 'sm-pixel', term: 'pixel', def: 'one small square of a photo, stored as a number, or as a few numbers for color' },
  { id: 'sm-resolution', term: 'resolution', def: 'how many pixels a photo has, often given as squares across by squares down' },
  { id: 'sm-response', term: 'response', def: 'the number a stencil gives at one spot; far from zero means something changes there' },
  { id: 'sm-edge', term: 'edge', def: 'a place where the brightness changes sharply' },
  { id: 'sm-filter', term: 'filter', def: 'the engineers’ word for a stencil like this, slid over every spot of a photo' },
]

export const snowmanWord = (id: string) => snowmanWords.find((w) => w.id === id)!
