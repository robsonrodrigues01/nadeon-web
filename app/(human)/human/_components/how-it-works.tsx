import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { homeGrid } from "./home-grid";
import { Claim } from "@/components/commerce/product-card/claim";

export function HowItWorks() {
  const steps = [
    {
      step: "01",
      position: "0%",
      title: "NMN",
      description: "You take NMN, the direct building block of NAD⁺.",
    },
    {
      step: "02",
      position: "-100%",
      title: "NAD⁺",
      description:
        "Your cells turn it into NAD⁺, which naturally declines with age.",
    },
    {
      step: "03",
      position: "-200%",
      title: "Cell energy",
      description: "NAD⁺ supports how your cells make energy every day.*",
      isClaim: true,
    },
  ];

  return (
    <section
      id="how-it-works"
      data-theme="dark"
      aria-labelledby="how-it-works-title"
      className="scroll-mt-20 bg-bg text-fg"
    >
      <div
        className={`${homeGrid} grid items-center gap-x-4 py-12 md:grid-cols-[1fr_auto] lg:py-16`}
      >
        <div>
          <span className="text-xs font-bold tracking-widest text-accent sm:text-sm">
            HOW IT WORKS
          </span>
          <h2
            id="how-it-works-title"
            className="mt-3 font-archivo text-4xl font-black uppercase leading-none tracking-tight md:text-3xl lg:text-4xl xl:text-[3.25rem]"
          >
            From NMN to cell energy
          </h2>
        </div>
        <Link
          href="/science"
          className="row-start-3 mt-8 inline-flex min-h-11 items-center justify-center gap-2 justify-self-center rounded-full bg-accent px-6 text-sm font-bold uppercase tracking-wide text-accent-fg hover:underline md:col-start-2 md:row-start-1 md:mt-6"
        >
          Read the science <ArrowUpRight size={18} aria-hidden="true" />
        </Link>
        <ol className="mt-6 grid gap-8 text-center md:col-span-2 md:grid-cols-3 md:gap-0">
          {steps.map((s) => (
            <li key={s.step} className="group min-w-0">
              {/* Each tile shows one third of the same artwork, between the original heading and captions. */}
              <div className="relative overflow-hidden mx-auto aspect-[620/408] max-w-sm [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)] md:max-w-none md:[mask-image:none] md:group-first:[mask-image:linear-gradient(to_right,transparent,black_16%)] md:group-last:[mask-image:linear-gradient(to_left,transparent,black_16%)]">
                <Image
                  src="/heroes/nmn-pathway.webp"
                  alt=""
                  width={1860}
                  height={846}
                  sizes="(min-width: 48rem) 90vw, (min-width: 26.67rem) 72rem, 270vw"
                  style={{ left: s.position }}
                  className="absolute top-[-43%] w-[300%] max-w-none h-auto [mask-image:linear-gradient(to_bottom,transparent_21%,black_25%,black_65%,transparent_69%)]"
                />
              </div>
              <h3 className="mt-2 font-archivo text-2xl font-black leading-tight lg:text-3xl">
                <span aria-hidden="true" className="mr-2 text-accent">
                  {s.step}
                </span>{" "}
                {s.title}
              </h3>
              <div className="mx-auto mt-3 max-w-xs px-2 text-base leading-relaxed text-fg">
                {s.isClaim ? (
                  <Claim>{s.description}</Claim>
                ) : (
                  <p>{s.description}</p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
