import { site } from "@/data/site";

/** Size chart table. Edit the numbers in data/site.ts. Server component. */
export default function SizeGuide() {
  const { headers, rows, note } = site.sizeGuide;
  return (
    <div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[320px] text-left text-[14px]">
          <thead>
            <tr className="border-b border-line">
              {headers.map((h) => (
                <th key={h} scope="col" className="py-3 pr-4 text-[11px] font-medium uppercase tracking-[0.18em] text-muted">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r[0]} className="border-b border-line">
                {r.map((c, i) => (
                  <td key={i} className={`py-3 pr-4 tabular-nums ${i === 0 ? "font-medium" : "text-muted"}`}>
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-4 text-[13px] leading-relaxed text-muted">{note}</p>
    </div>
  );
}
