// The splats stacked under one pixel, in the order they are drawn, and the color that order gives.
import { compositeBackToFront, type Camera, type Vec3 } from './math'
import { layersAt, rgb, type Scene } from './view'

const SHOWN = 6

export function PixelPanel({ scene, cam, order, correct, x, y, background }: { scene: Scene; cam: Camera; order: Uint32Array; correct: Uint32Array; x: number; y: number; background: Vec3 }) {
  const layers = layersAt(scene, cam, order, x, y)
  const right = compositeBackToFront(layersAt(scene, cam, correct, x, y), background)
  const got = compositeBackToFront(layers, background)
  // The strongest layers, kept in drawing order.
  const keep = new Set([...layers].sort((a, b) => b.alpha - a.alpha).slice(0, SHOWN))
  const row = layers.filter((l) => keep.has(l))
  return (
    <div className="sr-pixel" data-testid="pixel">
      <div className="sr-colors">
        <span>Under the cross:</span>
        <span>
          <span className="sr-swatch" style={{ background: rgb(right) }} data-color={rgb(right)} /> correct
        </span>
        <span>
          <span className="sr-swatch" style={{ background: rgb(got) }} data-color={rgb(got)} /> this order
        </span>
      </div>
      {row.length === 0 ? (
        <p>No splat covers this pixel. Tap somewhere on the room.</p>
      ) : (
        <>
          <p>
            {layers.length} splats cover it. The {row.length} strongest, drawn first to last, with distance:
          </p>
          <ol className="sr-layers">
            {row.map((l) => (
              <li key={l.index} data-depth={l.depth.toFixed(3)}>
                <span className="sr-swatch" style={{ background: rgb(l.color) }} />
                {l.depth.toFixed(2)} m
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  )
}
