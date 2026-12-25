import Image from "next/image";
import Link from "next/link";
import {
  homeGrid,
  outlineButton,
  sectionText,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";
import { Claim } from "@/components/commerce/product-card/claim";

const LINES = [
  {
    name: "Nadeon Human",
    href: "/human",
    text: "Capsules, powders and tinctures with NMN and NAD+ for your daily routine.",
    image: "/heroes/welcome-travertine.webp",
    alt: "BioHack Powder, a tincture and Full Charge on travertine steps",
  },
  {
    name: "Nadeon Pet",
    href: "/pet",
    text: "Soft chews, treats, oils and drops with NMN for dogs, cats and horses.",
    image: "/heroes/welcome-pet.webp",
    alt: "Golden Years, More Good Time and Purr Mode on travertine steps",
    notice:
      "For animal use only. Equine products: not for horses intended for food.",
  },
];

// The background matches the wall in both photos, so they fade into the page.
export function Lines() {
  return (
    <section
      aria-labelledby="about-lines"
      className="overflow-clip bg-[color-mix(in_srgb,var(--accent-border)_52%,var(--bg))] pt-14 text-fg [--fg-muted:var(--fg)] md:pt-[max(4rem,5.5vw)]"
    >
      <h2 id="about-lines" className={`${homeGrid} ${sectionTitle}`}>
        For people and pets
      </h2>
      <div className="md:grid md:grid-cols-2">
        {LINES.map(({ name, href, text, image, alt, notice }) => (
          <article
            key={href}
            aria-label={name}
            className="flex flex-col justify-between pt-8 md:pt-[3vw]"
          >
            <div className="px-[5%] md:px-[10%]">
              <h3 className="font-archivo text-[1.5rem] font-black uppercase leading-none tracking-tight md:text-[clamp(1.5rem,.5rem+1.75vw,4rem)]">
                {name}
              </h3>
              <p className={`${sectionText} mt-3 max-w-[42ch]`}>
                <Claim showDisclaimer>{text}</Claim>
              </p>
              {notice && <p className="mt-2 text-xs font-medium">{notice}</p>}
              <Link href={href} className={`${outlineButton} mt-5`}>
                Visit {name}
              </Link>
            </div>
            <Image
              src={image}
              alt={alt}
              width={1024}
              height={1536}
              sizes="(min-width: 48rem) 50vw, 100vw"
              className="aspect-[1/1.2] w-full object-cover object-[50%_40%] mask-t-from-90%"
            />
          </article>
        ))}
      </div>
    </section>
  );
}
