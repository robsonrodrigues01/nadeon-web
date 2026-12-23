import Image from "next/image";
import Link from "next/link";
import {
  homeGrid,
  itemTitle,
  outlineButton,
  sectionTitle,
} from "@/app/(human)/human/_components/home-grid";
import type { Product } from "@/lib/contracts/catalog";
import type { LabLot } from "@/lib/contracts/labs";

// Só o lote aprovado mais novo de cada produto; sem nenhum, a seção não aparece.
export function LabReports({
  products,
  lots,
}: {
  products: Product[];
  lots: LabLot[];
}) {
  const passed = lots
    .filter((lot) => lot.coaUrl && lot.status === "passed")
    .sort((a, b) => b.manufacturedDate.localeCompare(a.manufacturedDate));
  const reports = products.flatMap((product) => {
    const lot = passed.find((item) => item.productSlug === product.slug);
    return lot ? [{ product, lot }] : [];
  });
  if (reports.length === 0) return null;

  return (
    <section
      aria-labelledby="lab-reports"
      className="bg-[color-mix(in_srgb,var(--bg-elevated),var(--accent)_8%)] text-fg"
    >
      <div className={`${homeGrid} py-14 md:py-[max(4rem,5.5vw)]`}>
        <h2 id="lab-reports" className={sectionTitle}>
          Latest lab reports
        </h2>
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:mt-[3vw] md:grid-cols-4 md:gap-x-[2vw]">
          {reports.map(({ product, lot }) => (
            <li key={product.slug} className="flex flex-col items-start">
              {product.images[0] && (
                <Image
                  src={product.images[0]}
                  alt=""
                  width={400}
                  height={400}
                  sizes="(min-width: 48rem) 21vw, 43vw"
                  className="aspect-square w-full object-contain"
                />
              )}
              <h3 className={`${itemTitle} mt-4`}>{product.name}</h3>
              <p className="mt-1 text-sm text-fg-muted lg:text-[clamp(.875rem,.5rem+.45vw,1.5rem)]">
                Lot {lot.lotNumber}
              </p>
              <div className="mt-auto pt-4">
                <Link
                  href={`/lab-results?lot=${encodeURIComponent(lot.lotNumber)}`}
                  className={outlineButton}
                >
                  See report <span className="sr-only">for {product.name}</span>
                </Link>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
