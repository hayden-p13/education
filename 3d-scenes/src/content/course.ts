import type { Part } from './types'

export const COURSE = {
  title: 'Frames to Spaces',
  tagline: '3D scenes · from video to editing',
  kicker: 'A course in twenty lessons',
  blurb:
    '3D reconstruction and neural scene representations for AI engineers: how scenes are stored, rebuilt, rendered and shipped, from classical geometry through NeRF to Gaussian splatting, and then how to edit one by chatting with it.',
}

export const PARTS: { part: Part; label: string }[] = [
  { part: 1, label: 'What is a 3D scene?' },
  { part: 2, label: 'From video to geometry' },
  { part: 3, label: 'Learned scenes' },
  { part: 4, label: 'Gaussian splatting' },
  { part: 5, label: 'Making it usable' },
  { part: 6, label: 'The room you can talk to' },
]
