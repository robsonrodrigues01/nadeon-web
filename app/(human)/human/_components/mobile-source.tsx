import { getImageProps } from "next/image";

export function MobileSource({
  src,
  media = "(width < 48rem)",
  sizes = "100vw",
}: {
  src: string;
  media?: string;
  sizes?: string;
}) {
  const { props } = getImageProps({ src, alt: "", fill: true, sizes });
  return <source media={media} sizes={sizes} srcSet={props.srcSet} />;
}
