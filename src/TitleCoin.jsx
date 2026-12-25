const BEADS = Array.from({ length: 48 }, (_, i) => (i * Math.PI) / 24);

/** The coin used in the experiment: heads, with its odds as the legend. */
function TitleCoin() {
  return (
    <svg className="title-coin" viewBox="0 0 200 200" role="img" aria-label="A brass coin, heads up">
      <circle cx="100" cy="100" r="98" fill="#8f6f33" />
      <circle cx="100" cy="100" r="95" fill="#c9a45c" />
      {BEADS.map((a) => (
        <circle
          key={a}
          cx={100 + 88 * Math.cos(a)}
          cy={100 + 88 * Math.sin(a)}
          r="2"
          fill="#8f6f33"
        />
      ))}
      <circle cx="100" cy="100" r="52" fill="none" stroke="#8f6f33" strokeWidth="1.5" />
      <path id="legend-top" d="M 36 100 A 64 64 0 0 1 164 100" fill="none" />
      <path id="legend-bottom" d="M 25 100 A 75 75 0 0 0 175 100" fill="none" />
      <g fill="#4f3b14" fontWeight="500" textAnchor="middle">
        <text fontSize="16" letterSpacing="1">
          <textPath href="#legend-top" startOffset="50%">One chance in two</textPath>
        </text>
        <text fontSize="16" letterSpacing="1">
          <textPath href="#legend-bottom" startOffset="50%">Tails sits down</textPath>
        </text>
        <text x="100" y="126" fontSize="76">H</text>
      </g>
    </svg>
  );
}

export default TitleCoin;
