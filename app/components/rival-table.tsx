/**
 * "How it compares" table for the free feature pages (owner 12/16: compare with the tools that rank first and lead with
 * what we do better). Rules: only rows where the difference matters for the question the page answers; every rival cell is
 * what that rival's own page says on the read date, quoted or plainly paraphrased, and "Not stated on its page" where it is
 * silent; never a claim about a rival we have not read. Our column is first and highlighted. Owner 12/16: mention rivals' strengths
 * only briefly and never advertise them, so rival names are plain text (no links); the source URLs stay in the page code.
 */
export type RivalRow = { label: string; ours: string; rivals: string[] };

export function RivalTable({
  rivals,
  rows,
  note,
  readOn,
}: {
  rivals: ReadonlyArray<{ name: string; url?: string }>;
  rows: ReadonlyArray<RivalRow>;
  note: string;
  readOn: string;
}) {
  return (
    <>
      <div className="overflow-x-auto rounded-2xl border border-border bg-card">
        <table className="w-full text-sm" style={{ minWidth: "52rem" }}>
          <thead>
            <tr className="border-b border-border text-left text-muted-foreground">
              <th className="px-4 py-3 font-medium"></th>
              <th className="px-4 py-3 font-semibold text-foreground" style={{ background: "hsl(var(--primary) / 0.14)" }}>
                NanoPocket SpotEdit 2.0
              </th>
              {rivals.map((r) => (
                <th key={r.name} className="px-4 py-3 font-medium">
                  {r.name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.label} className="border-b border-border/50 align-top last:border-0">
                <th scope="row" className="w-40 px-4 py-3 text-left font-medium text-foreground">
                  {r.label}
                </th>
                <td className="px-4 py-3 font-medium text-foreground" style={{ background: "hsl(var(--primary) / 0.08)" }}>
                  {r.ours}
                </td>
                {r.rivals.map((c, i) => (
                  <td key={i} className="px-4 py-3 text-muted-foreground">
                    {c}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
        {note} Rival details are taken from each tool&rsquo;s own page, read on {readOn}; &ldquo;not stated&rdquo; means the page does not say. Names are
        trademarks of their owners; NanoPocket is not affiliated with them.
      </p>
    </>
  );
}
