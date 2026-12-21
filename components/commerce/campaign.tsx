import Image from "next/image";
import type { ReactNode } from "react";

const descriptions = {
  capsules: "BioHack, Full Charge and Renew on glass pedestals",
  powders: "Glow and Prime with a gold scoop",
  tinctures: "Powerhouse and Daylight reflected in amber glass",
  "human-subscribe": "BioHack, Glow and Powerhouse beside a subscription box",
  "pet-subscribe":
    "Boston terrier with More Good Time, Golden Years and Still Sharp",
  age: "BioHack, Full Charge and Renew on ascending steps",
  horses: "Chestnut horse behind Long Stride and Solid Ground",
};

export function Campaign({
  name,
  children,
}: {
  name: keyof typeof descriptions;
  children: ReactNode;
}) {
  const spacing =
    name === "powders"
      ? "pb-[77%]"
      : name === "capsules"
        ? "pb-[87%]"
        : "pb-[102%]";
  return (
    <div
      className={`relative isolate overflow-hidden bg-bg lg:flex lg:items-center lg:min-h-[33.333vw] lg:pb-0 ${spacing}`}
    >
      <picture>
        <source media="(max-width: 1023px)" srcSet={`/heroes/${name}-m.webp`} />
        <Image
          src={`/heroes/${name}-d.webp`}
          alt={descriptions[name]}
          width={2172}
          height={724}
          loading={name === "age" ? "lazy" : "eager"}
          sizes="100vw"
          className="absolute bottom-0 right-0 -z-10 h-auto w-full [mask-image:linear-gradient(transparent,black_20%)] lg:[mask-image:none] lg:h-full lg:object-cover lg:object-right"
        />
      </picture>
      <div className="px-[6%] pt-7 lg:py-7 lg:pl-[6%] lg:pr-[5%] lg:w-[51%] lg:self-stretch flex flex-col justify-center items-start lg:bg-gradient-to-r lg:from-bg/90 lg:via-bg/70 lg:to-transparent">
        {children}
      </div>
    </div>
  );
}
