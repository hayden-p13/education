import type { Shape } from '../logic/mapKinds'

const PATHS: Record<Exclude<Shape, 'circle' | 'ring'>, (r: number) => string> = {
  square: (r) => `M${-r * 0.85} ${-r * 0.85}h${r * 1.7}v${r * 1.7}h${-r * 1.7}z`,
  triangle: (r) => `M0 ${-r * 1.2}L${r * 1.15} ${r * 0.85}H${-r * 1.15}z`,
  down: (r) => `M0 ${r * 1.2}L${r * 1.15} ${-r * 0.85}H${-r * 1.15}z`,
  diamond: (r) => `M0 ${-r * 1.3}L${r * 1.3} 0L0 ${r * 1.3}L${-r * 1.3} 0z`,
  plus: (r) => {
    const a = r * 0.45
    const b = r * 1.2
    return `M${-a} ${-b}H${a}V${-a}H${b}V${a}H${a}V${b}H${-a}V${a}H${-b}V${-a}H${-a}z`
  },
}

/** A dot drawn in its kind's shape, centered on a point. */
export function MapMark({ shape, x, y, r, className }: { shape: Shape; x: number; y: number; r: number; className: string }) {
  if (shape === 'circle' || shape === 'ring') return <circle className={shape === 'ring' ? `${className} hollow` : className} cx={x} cy={y} r={shape === 'ring' ? r * 0.9 : r} />
  return <path className={className} d={PATHS[shape](r)} transform={`translate(${x} ${y})`} />
}
