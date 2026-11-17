/** Endless scrolling text strip. Pure CSS, no JavaScript. */
export default function Marquee({ items, reverse = false, className = "" }: { items: string[]; reverse?: boolean; className?: string }) {
  const row = [...items, ...items];
  return (
    <div className={`marquee ${className}`} aria-hidden="true">
      <div className={`marquee-track ${reverse ? "marquee-rev" : ""}`}>
        {row.map((t, i) => (
          <span key={i} className="marquee-item">
            {t}
            <i className="marquee-dot" />
          </span>
        ))}
      </div>
    </div>
  );
}
