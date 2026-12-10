// The design's four illustrations. They are decoration, so screen readers skip them.
export type ArtName = "chart" | "phone" | "store" | "target";

const bars = [0, 1, 2, 3, 4, 5];
const shelves = [0, 1, 2];

const ART: Record<ArtName, React.ReactNode> = {
  chart: (
    <>
      <rect className="a-tint" height="260" rx="16" width="400" />
      <path className="a-grid" d="M30 60h340M30 110h340M30 160h340M30 210h340" />
      {bars.map((i) => (
        <rect className={i % 2 ? "gb a-soft" : "gb a-navy"} height={30 + i * 22} key={i} rx="6" style={{ animationDelay: `${i * 0.12}s` }} width="30" x={48 + i * 54} y={180 - i * 22} />
      ))}
      <path className="gl a-line" d="M40 190C100 170 130 150 180 140S270 90 360 40" strokeWidth="4" />
      <circle className="gd a-green" cx="360" cy="40" r="8" />
    </>
  ),
  phone: (
    <>
      <rect className="a-tint" height="260" rx="16" width="400" />
      <g className="fl">
        <rect className="a-navy" height="220" rx="18" width="100" x="150" y="20" />
        <rect className="a-ivory" height="192" rx="10" width="84" x="158" y="34" />
        <rect className="a-card" height="30" rx="6" width="64" x="168" y="48" />
        <rect className="a-soft" height="8" rx="4" width="64" x="168" y="88" />
        <rect className="a-edge" height="8" rx="4" width="44" x="168" y="104" />
        <path className="a-line" d="M168 190l16-24 14 12 18-30 16 22" strokeWidth="3" />
      </g>
      <circle className="a-card" cx="90" cy="70" r="26" />
      <path className="a-line" d="M80 70l8 8 14-16" strokeWidth="4" />
      <circle className="a-card" cx="318" cy="170" r="30" />
      <path className="a-line" d="M304 182l10-12 8 7 12-17" strokeWidth="4" />
    </>
  ),
  store: (
    <>
      <rect className="a-ivory a-border" height="259" rx="16" width="399" x=".5" y=".5" />
      <rect className="a-navy" height="30" rx="8" width="280" x="60" y="50" />
      {shelves.map((i) => (
        <g className="fl" key={i} style={{ animationDelay: `${i * 0.4}s` }}>
          <rect className="a-card" height="110" rx="10" width="88" x={60 + i * 96} y="100" />
          <rect className={i === 1 ? "a-sky" : "a-tint"} height="52" rx="6" width="68" x={70 + i * 96} y="110" />
          <rect className="a-navy" height="7" rx="3" width="50" x={70 + i * 96} y="172" />
          <rect className="a-green" height="7" rx="3" width="32" x={70 + i * 96} y="187" />
        </g>
      ))}
    </>
  ),
  target: (
    <>
      <rect className="a-tint" height="260" rx="16" width="400" />
      <g className="pu">
        <circle className="a-ring-soft" cx="200" cy="130" r="90" />
        <circle className="a-ring" cx="200" cy="130" r="60" />
        <circle className="a-green" cx="200" cy="130" r="30" />
      </g>
      <path className="a-arrow" d="M330 40L205 125M318 38h18v18" />
    </>
  ),
};

export const Art = ({ name }: { name: ArtName }) => (
  <svg aria-hidden="true" className="art" viewBox="0 0 400 260">
    {ART[name]}
  </svg>
);
