import Image from "next/image";
import styles from "./banner-art.module.css";

/** Extend only the empty left side. Keep props, hands and contact shadows with the subject. */
export function BannerArt({ src, alt }: { src: string; alt: string }) {
  return (
    <div className="absolute inset-0 hidden overflow-hidden [container-type:size] lg:block">
      <div className={styles.backdrop}>
        <Image
          src={src}
          alt=""
          fill
          sizes="100vw"
          className="object-cover object-left blur-lg"
        />
      </div>
      <div className={styles.subject} data-art={src}>
        <Image
          src={src}
          alt={alt}
          fill
          sizes="100vw"
          loading="eager"
          data-banner-subject=""
          className="object-contain object-right"
        />
      </div>
    </div>
  );
}
