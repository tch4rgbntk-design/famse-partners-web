export const images = {
  hero: {
    src: '/images/winter-road.webp',
    position: '50% 52%',
  },
  motorhomeMain: {
    src: '/images/motorhome-evening.webp',
    position: '60% 53%',
  },
  motorhomeNordic: {
    src: '/images/motorhome-nordic.webp',
    position: '50% 70%',
  },
  winterLandscape: {
    src: '/images/finnish-winter.webp',
    position: '50% 53%',
  },
  cabinMain: {
    src: '/images/snowy-cabin.webp',
    position: '50% 56%',
  },
  cabinRiver: {
    src: '/images/kuusamo-river.webp',
    position: '50% 44%',
  },
  cabinRuka: {
    src: '/images/ruka-snow.webp',
    position: '50% 56%',
  },
} as const;

export type ImageKey = keyof typeof images;
