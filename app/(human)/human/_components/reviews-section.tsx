import { homeGrid, rowTitle, sectionTitle } from "./home-grid";

export function ReviewsSection() {
  return (
    <section
      aria-labelledby="reviews-section-title"
      className="border-y border-border bg-bg text-fg"
    >
      <div
        className={`${homeGrid} grid gap-4 py-12 md:grid-cols-2 md:items-center md:gap-[6vw] md:py-[max(3.5rem,4.5vw)]`}
      >
        <h2 id="reviews-section-title" className={sectionTitle}>
          What customers say
        </h2>
        {/* Empty state per Rule 8 & Decision 19 */}
        <p className={`${rowTitle} text-fg-muted`}>No reviews yet</p>
      </div>
    </section>
  );
}
