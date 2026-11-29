// Decorative papel picado banner: original geometric cut-paper flags drawn in SVG.
// The colors of the Mexican flag: verde, blanco, rojo.
const COLORS = ['var(--mx-verde)', 'var(--mx-blanco)', 'var(--mx-rojo)']

function Flag({ color, variant }: { color: string; variant: number }) {
  // Each flag is a rectangle with a scalloped bottom and a few cut-out shapes.
  return (
    <svg viewBox="0 0 60 70" className="flag" aria-hidden="true">
      <defs>
        <mask id={`cut-${variant}`}>
          <rect x="0" y="0" width="60" height="70" fill="white" />
          <circle cx="30" cy="28" r="9" fill="black" />
          {variant % 2 === 0 ? (
            <>
              <path d="M30 12 l4 7 h-8 z" fill="black" />
              <path d="M30 44 l4 -7 h-8 z" fill="black" />
              <circle cx="14" cy="28" r="3" fill="black" />
              <circle cx="46" cy="28" r="3" fill="black" />
            </>
          ) : (
            <>
              <rect x="10" y="12" width="6" height="6" transform="rotate(45 13 15)" fill="black" />
              <rect x="44" y="12" width="6" height="6" transform="rotate(45 47 15)" fill="black" />
              <rect x="10" y="40" width="6" height="6" transform="rotate(45 13 43)" fill="black" />
              <rect x="44" y="40" width="6" height="6" transform="rotate(45 47 43)" fill="black" />
            </>
          )}
          <circle cx="30" cy="28" r="4" fill="white" />
          <path d="M8 52 h44" stroke="black" strokeWidth="2" strokeDasharray="3 3" />
        </mask>
      </defs>
      <path
        d="M0 0 H60 V58 Q55 66 50 58 Q45 66 40 58 Q35 66 30 58 Q25 66 20 58 Q15 66 10 58 Q5 66 0 58 Z"
        fill={color}
        stroke="var(--flag-edge)"
        strokeWidth="1"
        mask={`url(#cut-${variant})`}
      />
    </svg>
  )
}

export default function PapelPicado({ count = 14 }: { count?: number }) {
  return (
    <div className="papel-picado" aria-hidden="true">
      <div className="string" />
      {Array.from({ length: count }, (_, i) => (
        <Flag key={i} color={COLORS[i % COLORS.length]} variant={i % 2} />
      ))}
    </div>
  )
}
