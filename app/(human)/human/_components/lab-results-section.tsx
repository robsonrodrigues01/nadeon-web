import Link from "next/link";
import { ArrowUpRight, FlaskConical, ShieldCheck } from "lucide-react";

export function LabResultsSection({ hasReports }: { hasReports: boolean }) {
  const items = [
    {
      title: "Lab results",
      icon: FlaskConical,
      description: hasReports
        ? "Look up the report for your lot."
        : "First lots publishing soon.",
      link: hasReports ? "Find my lot" : "How to find your lot number",
      href: hasReports ? "/lab-results" : "/lab-results#lot-number-hint",
    },
    {
      title: "60-day guarantee",
      icon: ShieldCheck,
      description: "Not for you? We’ll refund your first order.",
      link: "Learn more",
      href: "/about#about-why",
    },
  ];
  return (
    <div
      id="lot-reports"
      className="grid divide-y divide-accent-border/60 border-b border-border bg-[color-mix(in_srgb,var(--bg-elevated),var(--accent)_8%)] px-[5%] text-fg md:grid-cols-2 md:divide-x md:divide-y-0 md:py-[3vw]"
    >
      {items.map(({ title, icon: Icon, description, link, href }) => (
        <section
          key={title}
          className="flex gap-4 py-6 md:gap-[1.7vw] md:py-[1vw] md:last:pl-[3vw]"
        >
          <Icon
            aria-hidden="true"
            strokeWidth={1.25}
            className="size-10 shrink-0 text-accent-border md:size-[7vw]"
          />
          <div>
            <h2 className="font-archivo text-xl font-black uppercase leading-tight tracking-tight md:text-[3vw]">
              {title}
            </h2>
            <p className="mt-1 text-base md:text-[max(1rem,1.65vw)]">
              {description}
            </p>
            <Link
              href={href}
              className="inline-flex min-h-11 items-center gap-1 text-sm font-semibold underline underline-offset-4 hover:text-accent-text md:text-[max(.875rem,1.5vw)]"
            >
              {link}
              {link === "Learn more" && (
                <span className="sr-only"> about the 60-day guarantee</span>
              )}
              <ArrowUpRight aria-hidden="true" className="size-[1.15em]" />
            </Link>
          </div>
        </section>
      ))}
    </div>
  );
}
