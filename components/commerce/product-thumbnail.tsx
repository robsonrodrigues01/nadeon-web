import Image from "next/image";

export function ProductThumbnail({ src }: { src?: string }) {
  if (!src || src === "/renders/placeholder.svg") return null;
  return (
    <Image
      src={src}
      alt=""
      width={112}
      height={112}
      className="mx-auto size-20 shrink-0 rounded-card object-contain lg:size-28"
    />
  );
}
