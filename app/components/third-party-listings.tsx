import { LISTINGS_AS_OF, LISTINGS_AS_OF_TEXT, REVIEWS_IN_PROGRESS_EN, THIRD_PARTY_LISTINGS } from "@/lib/trust-facts";

/** "Where NanoPocket is listed": the dated third-party directory listings, no positions (owner 2027-01-02). */
export function ThirdPartyListings({ id = "listed", headingLevel = "h2" }: { id?: string; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  return (
    <div id={id}>
      <Heading className="mb-3 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
        Where NanoPocket is listed{" "}
        <span className="text-sm font-normal text-muted-foreground">
          (checked <time dateTime={LISTINGS_AS_OF}>{LISTINGS_AS_OF_TEXT}</time>)
        </span>
      </Heading>
      <ul className="space-y-2 text-sm leading-relaxed text-muted-foreground sm:text-base">
        {THIRD_PARTY_LISTINGS.map((l) => (
          <li key={l.url} className="ml-5 list-disc">
            <a href={l.url} target="_blank" rel="noopener nofollow" className="font-medium text-foreground underline-offset-4 hover:underline">
              {l.site}, <em>{l.list}</em>
            </a>
            : {l.what}
          </li>
        ))}
      </ul>
      <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{REVIEWS_IN_PROGRESS_EN}</p>
    </div>
  );
}
