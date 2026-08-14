import type { Dream } from "@/types/dream";

type Props = {
  dream: Dream;
  alt?: string;
};

export function DreamArtworkImage({ dream, alt = "" }: Props) {
  if (!dream.imagePath) return null;

  return (
    <img
      className="dream-art-image"
      src={dream.imagePath}
      alt={alt}
      loading="lazy"
      decoding="async"
    />
  );
}
