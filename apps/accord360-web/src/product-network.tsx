import { useDarkArtwork, useHeroSequence } from "@accord360/ui";

// The routes follow the isometric traces in stack.svg, one per service.
const services = [
  { id: "auth360", x: 698, y: 109, line: "M698 109V156L621 196", end: [621,196], delay: 0.4, color: "#7297ff" },
  { id: "relay360", x: 204, y: 403, line: "M204 403L279 364", end: [279,364], delay: 1.1, color: "#00bba6" },
  { id: "agent360", x: 721, y: 433, line: "M721 433L621 379", end: [621,379], delay: 1.8, color: "#7297ff" },
];

export function ProductNetwork() {
  const scene = useHeroSequence();
  const variant = useDarkArtwork() ? "dark-background" : "color";
  return (
    <div className="art" aria-hidden="true">
      <img src="/brand/stack.svg" alt="" width="900" height="600" fetchPriority="high" />
      <svg ref={scene} viewBox="0 0 900 600" fill="none" strokeLinecap="round">
        {services.map(({ id, x, y, line, end, delay, color }) => (
          <g key={id}>
            <g data-flight={`${delay} 1.1`}>
              <path d={line} stroke={color} strokeWidth="3" />
              <g data-packet="" opacity="0">
                <circle r="16" fill={color} opacity=".34" />
                <circle r="7" fill="white" stroke={color} strokeWidth="3" />
              </g>
            </g>
            <g transform={`translate(${x} ${y})`}>
              <g data-beat={delay - 0.4}>
                <circle r="48" fill={color} opacity=".13" />
                <circle r="38" fill="var(--a360-surface)" stroke={color} strokeWidth="2" />
                <image href={`/brand/${id}-${variant}-symbol.svg`} x="-23" y="-20" width="46" height="40" />
              </g>
            </g>
            <g transform={`translate(${end.join(" ")})`}>
              <g data-beat={delay + 1}>
                <circle r="13" fill={color} opacity=".45" />
                <circle r="6" fill="white" stroke={color} strokeWidth="2" />
              </g>
            </g>
          </g>
        ))}
        <g data-flight="2.95 1.45">
          <path d="M450 288 Q464 288 476 281 L631 200 Q656 187 631 174 L476 93 Q450 80 424 93 L269 174 Q244 187 269 200 L424 281 Q436 288 450 288" stroke="#c3fff8" strokeWidth="2.5" />
          <g data-packet="" opacity="0">
            <circle r="18" fill="#22dfcc" opacity=".4" />
            <circle r="7" fill="white" />
          </g>
        </g>
      </svg>
    </div>
  );
}
