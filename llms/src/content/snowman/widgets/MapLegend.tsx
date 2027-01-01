import { KINDS } from '../logic/mapKinds'
import { MapMark } from './MapMark'

/** The key to the colors and shapes. With `onPick`, each entry also shows its kind on its own. */
export function MapLegend({ spot, onPick }: { spot?: string | null; onPick?: (id: string | null) => void }) {
  return (
    <ul className="map-legend" aria-label="Colors and shapes of the kinds">
      {KINDS.map((k) => {
        const body = (
          <>
            <svg width="12" height="12" viewBox="-6 -6 12 12" aria-hidden="true">
              <MapMark shape={k.shape} x={0} y={0} r={4} className={`map-dot kind ${k.id}`} />
            </svg>
            {k.name}
          </>
        )
        return (
          <li key={k.id}>
            {onPick ? (
              <button type="button" className={spot === k.id ? 'btn on' : 'btn'} aria-pressed={spot === k.id} onClick={() => onPick(spot === k.id ? null : k.id)}>
                {body}
              </button>
            ) : (
              <span>{body}</span>
            )}
          </li>
        )
      })}
    </ul>
  )
}
