'use client';

import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';
import type { ImageKey } from '@/content/images';
import { ScenicImage } from './scenic-image';

export function Gallery({ items }: { items: readonly [ImageKey, ...ImageKey[]] }) {
  const t = useTranslations('Property');
  const alt = useTranslations('Images');
  const [activeIndex, setActiveIndex] = useState(0);
  const active = items[activeIndex];
  const move = (direction: number) => {
    setActiveIndex((value) => (value + direction + items.length) % items.length);
  };

  return (
    <figure className="gallery">
      <div className="gallery-main">
        <div key={active} className="gallery-image">
          <ScenicImage image={active} alt={alt(active)} sizes="(min-width: 1280px) 1152px, 92vw" />
        </div>
        {items.length > 1 && (
          <div className="gallery-controls">
            <button type="button" className="icon-button" aria-label={t('galleryPrev')} onClick={() => move(-1)}>
              <ChevronLeft size={22} aria-hidden="true" />
            </button>
            <button type="button" className="icon-button" aria-label={t('galleryNext')} onClick={() => move(1)}>
              <ChevronRight size={22} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
      <figcaption className="gallery-caption">
        <span>{t('photosNote')}</span>
        <span aria-live="polite" aria-atomic="true">{t('galleryCount', { current: activeIndex + 1, total: items.length })}</span>
      </figcaption>
      {items.length > 1 && (
        <div className="gallery-thumbs">
          {items.map((item, index) => (
            <button
              type="button"
              key={item}
              className="gallery-thumb"
              aria-label={`${t('galleryShow', { index: index + 1 })} · ${alt(item)}`}
              aria-pressed={index === activeIndex}
              onClick={() => setActiveIndex(index)}
            >
              <ScenicImage image={item} alt="" sizes="(min-width: 600px) 136px, 28vw" />
            </button>
          ))}
        </div>
      )}
    </figure>
  );
}
