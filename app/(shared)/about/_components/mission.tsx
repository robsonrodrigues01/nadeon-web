import Link from "next/link";
import {
  homeGrid,
  primaryButton,
  sectionText,
} from "@/app/(human)/human/_components/home-grid";

export function Mission() {
  return (
    <section aria-labelledby="about-mission" className="bg-bg text-fg">
      <div
        className={`${homeGrid} grid gap-6 py-16 md:grid-cols-[58%_34%] md:items-end md:justify-between md:py-[max(5rem,8vw)]`}
      >
        <h2
          id="about-mission"
          className="text-balance font-archivo text-[clamp(2rem,1rem+5vw,3.25rem)] font-black uppercase leading-none tracking-tight md:text-[clamp(2.25rem,.5rem+4vw,6rem)]"
        >
          Make NAD+ support simple, honest and easy to verify.
        </h2>
        <div>
          <p className={`${sectionText} max-w-[56ch] text-fg-muted`}>
            That is our mission, for you and for the animals who share your
            life. We say “supports” because that is what the research backs. No
            miracle claims.
          </p>
          <Link href="/lab-results" className={`${primaryButton} mt-7`}>
            See our lab results
          </Link>
        </div>
      </div>
    </section>
  );
}
