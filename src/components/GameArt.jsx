// Har bir o'yin uchun kichik chizma (emoji o'rniga). Chiziqlar — qora, ichi — oq.
const S = { fill: '#fff', stroke: '#111113', strokeWidth: 1.6, strokeLinejoin: 'round', strokeLinecap: 'round' }

const ART = {
  flashcards: (
    <>
      <rect x="30" y="16" width="40" height="46" rx="7" transform="rotate(-12 50 39)" {...S} />
      <rect x="50" y="10" width="40" height="46" rx="7" transform="rotate(8 70 33)" {...S} />
      <g transform="rotate(8 70 33)">
        <path d="M60 26h20M60 34h13" {...S} fill="none" />
        <circle cx="80" cy="46" r="3" fill="#111113" />
      </g>
    </>
  ),
  quiz: (
    <>
      {[10, 24, 38, 52].map((y, i) => (
        <rect key={y} x="22" y={y} width="76" height="10" rx="5" {...S} fill={i === 2 ? '#111113' : '#fff'} />
      ))}
      <path d="M86 41l3 3 5-5" stroke="#fff" strokeWidth="1.8" fill="none" strokeLinecap="round" />
    </>
  ),
  match: (
    <>
      {[12, 30, 48].map((y) => (
        <g key={y}>
          <rect x="16" y={y} width="26" height="12" rx="6" {...S} />
          <rect x="78" y={y} width="26" height="12" rx="6" {...S} />
        </g>
      ))}
      <path d="M42 18L78 54M42 36L78 18M42 54L78 36" {...S} fill="none" strokeDasharray="3 3" />
    </>
  ),
  memory: (
    <>
      {[0, 1, 2].map((c) =>
        [0, 1].map((r) => {
          const open = (c === 0 && r === 0) || (c === 2 && r === 1)
          return <rect key={c + '-' + r} x={30 + c * 22} y={12 + r * 26} width="18" height="22" rx="4" {...S} fill={open ? '#fff' : '#111113'} />
        })
      )}
      <path d="M35 23h8M79 49h8" {...S} fill="none" />
    </>
  ),
  typing: (
    <>
      <rect x="18" y="12" width="84" height="18" rx="9" {...S} />
      <path d="M28 21h18" {...S} fill="none" />
      <path d="M50 16v10" {...S} fill="none" />
      <circle cx="93" cy="21" r="5" fill="#111113" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} x={18 + i * 14.4} y="40" width="11" height="11" rx="3" {...S} />
      ))}
      <rect x="32" y="55" width="56" height="8" rx="3" {...S} />
    </>
  ),
  scramble: (
    <>
      {['L', 'U', 'G', 'A', 'T'].map((ch, i) => {
        const rot = [-10, 6, -4, 12, -8][i]
        const x = 16 + i * 18
        const y = [26, 18, 30, 20, 28][i]
        return (
          <g key={ch} transform={`rotate(${rot} ${x + 8} ${y + 9})`}>
            <rect x={x} y={y} width="16" height="18" rx="4" {...S} />
            <text x={x + 8} y={y + 13} textAnchor="middle" fontSize="10" fontWeight="700" fill="#111113" fontFamily="Inter, sans-serif">{ch}</text>
          </g>
        )
      })}
      <path d="M30 60h60" {...S} fill="none" />
    </>
  ),
  speed: (
    <>
      <circle cx="60" cy="38" r="22" {...S} />
      <path d="M60 38V24M60 38l9 6" {...S} fill="none" />
      <path d="M54 12h12M60 12v4" {...S} fill="none" />
      <path d="M22 30h12M18 40h14M24 50h10" {...S} fill="none" />
      <circle cx="60" cy="38" r="2.5" fill="#111113" />
    </>
  ),
  listen: (
    <>
      <path d="M36 30h10l12-10v36L46 46H36z" {...S} />
      <path d="M66 30a10 10 0 0 1 0 16M73 24a19 19 0 0 1 0 28M80 18a28 28 0 0 1 0 40" {...S} fill="none" />
    </>
  ),
  rain: (
    <>
      <path d="M40 26a12 12 0 0 1 23-5 10 10 0 0 1 17 6 8 8 0 0 1-2 16H42a9 9 0 0 1-2-17z" {...S} />
      <rect x="24" y="48" width="22" height="11" rx="5.5" {...S} />
      <rect x="54" y="54" width="24" height="11" rx="5.5" {...S} fill="#111113" />
      <rect x="84" y="46" width="18" height="11" rx="5.5" {...S} />
      <path d="M35 38v5M50 40v6M95 34v5" {...S} fill="none" />
    </>
  ),
}

export default function GameArt({ id }) {
  return (
    <svg viewBox="0 0 120 72" className="game-art" aria-hidden>
      {ART[id]}
    </svg>
  )
}
