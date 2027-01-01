// Drawings for lesson 04. The can and mug colors are picture data, so they do not change with the theme.
import { CAN } from '../logic/boxes'

/** A drink can that fills the box from (x, y) to (x + 52, y + 82). */
export function Can({ x, y, color }: { x: number; y: number; color: string }) {
  const { w, h } = CAN
  const mid = x + w / 2
  return (
    <g>
      <path d={`M${x} ${y + 9}V${y + h - 7}A${w / 2} 7 0 0 0 ${x + w} ${y + h - 7}V${y + 9}Z`} fill={color} stroke="#222" strokeWidth="1" />
      <path d={`M${x} ${y + 9}V${y + 15}A${w / 2} 7 0 0 0 ${x + w} ${y + 15}V${y + 9}Z`} fill="#b9bec4" />
      <path d={`M${x} ${y + h - 13}V${y + h - 7}A${w / 2} 7 0 0 0 ${x + w} ${y + h - 7}V${y + h - 13}A${w / 2} 7 0 0 1 ${x} ${y + h - 13}Z`} fill="#b9bec4" />
      <rect x={x + 6} y={y + 24} width="7" height={h - 40} rx="3" fill="#fff" opacity="0.4" />
      <rect x={x} y={y + 38} width={w} height="24" fill="#f6f1e4" />
      <circle cx={mid} cy={y + 50} r="7" fill={color} />
      <ellipse cx={mid} cy={y + 8} rx={w / 2 - 0.5} ry="7.5" fill="#d9dde1" stroke="#444" strokeWidth="1.2" />
      <ellipse cx={mid} cy={y + 8} rx={w / 2 - 6} ry="4.5" fill="#aab0b6" />
      <ellipse cx={mid + 4} cy={y + 8.5} rx="7" ry="2.6" fill="none" stroke="#555" strokeWidth="1.6" />
    </g>
  )
}

/** A mug of coffee, rim to base from x 96 to 190, its handle reaching x 236. */
export function Mug() {
  return (
    <g>
      <path d="M186 82C221 76 227 90 227 110C227 138 209 152 182 150" fill="none" stroke="#222" strokeWidth="17" strokeLinecap="round" />
      <path d="M186 82C221 76 227 90 227 110C227 138 209 152 182 150" fill="none" stroke="#2f7fbf" strokeWidth="13" strokeLinecap="round" />
      <path d="M96 62V164Q96 184 122 184H164Q190 184 190 164V62Z" fill="#2f7fbf" stroke="#222" strokeWidth="1.5" />
      <ellipse cx="143" cy="62" rx="47" ry="10" fill="#e8eef3" stroke="#222" strokeWidth="1.5" />
      <ellipse cx="143" cy="63" rx="40" ry="7" fill="#5a3418" />
      <rect x="108" y="84" width="9" height="78" rx="4" fill="#fff" opacity="0.35" />
    </g>
  )
}
