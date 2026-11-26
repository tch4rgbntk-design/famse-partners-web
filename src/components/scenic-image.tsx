import Image from 'next/image';
import { images, type ImageKey } from '@/content/images';

export function ScenicImage({
  image,
  alt,
  sizes,
  priority = false,
}: {
  image: ImageKey;
  alt: string;
  sizes: string;
  priority?: boolean;
}) {
  const { src, position } = images[image];

  return (
    <Image
      src={src}
      alt={alt}
      sizes={sizes}
      fill
      preload={priority}
      className="scenic-image"
      style={{ objectPosition: position }}
    />
  );
}
