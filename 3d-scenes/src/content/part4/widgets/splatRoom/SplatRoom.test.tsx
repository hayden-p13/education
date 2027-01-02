import { cleanup, fireEvent, render, screen } from '@testing-library/react'
import { afterEach, expect, it } from 'vitest'
import { SplatRoom } from './SplatRoom'

afterEach(cleanup)

it('says so when WebGL2 is missing, and says the room is synthetic', () => {
  render(<SplatRoom />)
  expect(screen.getByRole('alert').textContent).toContain('needs WebGL2')
  expect(screen.getByText('synthetic')).toBeDefined()
  fireEvent.click(screen.getByRole('button', { name: '2. Take it apart' }))
  expect(screen.getByRole('alert')).toBeDefined()
})
