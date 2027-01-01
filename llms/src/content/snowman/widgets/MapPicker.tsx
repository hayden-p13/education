import { MAP_WORDS } from '../logic/mapData'

const GROUPS = [...new Set(MAP_WORDS.map((w) => w.g))]
const NAMES: Record<string, string> = { town: 'places in town', home: 'things at home', doing: 'things people do', describing: 'describing words' }

/** Every word on the map in a plain list, for keyboards and screen readers. */
export function MapPicker({ id, label, value, onPick }: { id: string; label: string; value: number | null; onPick: (i: number) => void }) {
  return (
    <p className="map-pick">
      <label htmlFor={id}>{label}</label>
      <select id={id} value={value ?? ''} onChange={(e) => e.target.value !== '' && onPick(Number(e.target.value))}>
        <option value="">Choose a word…</option>
        {GROUPS.map((g) => (
          <optgroup key={g} label={NAMES[g] ?? g}>
            {MAP_WORDS.map((w, i) => ({ w, i }))
              .filter((x) => x.w.g === g)
              .sort((a, b) => a.w.w.localeCompare(b.w.w))
              .map(({ w, i }) => (
                <option key={w.w} value={i}>
                  {w.w}
                </option>
              ))}
          </optgroup>
        ))}
      </select>
    </p>
  )
}
