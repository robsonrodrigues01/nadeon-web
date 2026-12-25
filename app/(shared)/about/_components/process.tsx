import {
  homeGrid,
  sectionText,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";
import styles from "./about.module.css";

const STEPS = [
  {
    title: "Source",
    text: "We buy raw materials from qualified suppliers, each with its own documentation.",
  },
  {
    title: "Check",
    text: "Every raw material is identity-tested on arrival, before production.",
  },
  {
    title: "Make",
    text: "Blended, encapsulated or filled in a small lot in our own lab.",
  },
  {
    title: "Number",
    text: "Each lot gets a number and a date that go on every label.",
  },
  {
    title: "Test",
    text: "A finished-lot sample goes to an independent third-party lab.",
  },
];

export function Process({ hasReports }: { hasReports: boolean }) {
  const steps = [
    ...STEPS,
    {
      title: "Ship",
      text: hasReports
        ? "Sealed jars ship, and the lab report goes online for that lot."
        : "Sealed jars ship to you. First lot reports publishing soon.",
    },
  ];

  return (
    <section
      data-theme="dark"
      aria-labelledby="about-process"
      className="overflow-clip bg-bg text-fg"
    >
      <div className={`${homeGrid} py-14 md:py-[max(4.5rem,6.5vw)]`}>
        <h2 id="about-process" className={sectionTitle}>
          From raw material to jar
        </h2>
        <ol className={styles.steps}>
          {steps.map(({ title, text }) => (
            <li key={title}>
              <h3 className="font-archivo text-[1.5rem] font-black uppercase leading-none tracking-tight lg:text-[clamp(1.25rem,.25rem+1.65vw,3.25rem)]">
                {title}
              </h3>
              <p
                className={`${sectionText} mt-2 max-w-[44ch] text-fg-muted lg:mt-[1vw]`}
              >
                {text}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
