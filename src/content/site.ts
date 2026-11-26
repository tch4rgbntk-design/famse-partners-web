import type { ImageKey } from './images';
import type { routing } from '@/i18n/routing';

export const site = {
  contactEmail: 'severi.kytola@kytola.com',
};

type Extra = {
  name: 'cleaning' | 'pet' | 'linen';
  price: number;
  unit: 'perBooking' | 'perPerson';
};

type Property = {
  slug: string;
  route: Exclude<keyof typeof routing.pathnames, '/' | '/contact' | '/rental-terms' | '/privacy'>;
  content: 'Motorhome' | 'Cabin';
  status: 'active' | 'coming-soon';
  capacity: number;
  calendarOffset: number;
  gallery: readonly [ImageKey, ...ImageKey[]];
  pricing: {
    unit: 'day' | 'night';
    basePrice: number;
    minimum: number;
    season: { name: 'summer' | 'winter'; price: number; minimum: number };
    startsAt: string;
    endsAt: string;
    extras: readonly Extra[];
  };
};

export const properties = {
  motorhome: {
    slug: 'motorhome',
    route: '/motorhome',
    content: 'Motorhome',
    status: 'active',
    capacity: 6,
    calendarOffset: 0,
    gallery: ['motorhomeMain', 'motorhomeNordic', 'winterLandscape'],
    pricing: {
      unit: 'day',
      basePrice: 100,
      minimum: 2,
      season: { name: 'summer', price: 140, minimum: 3 },
      startsAt: '15:00',
      endsAt: '11:00',
      extras: [
        { name: 'cleaning', price: 75, unit: 'perBooking' },
        { name: 'pet', price: 30, unit: 'perBooking' },
      ],
    },
  },
  cabin: {
    slug: 'cabin',
    route: '/cabin',
    content: 'Cabin',
    status: 'coming-soon',
    capacity: 8,
    calendarOffset: 2,
    gallery: ['cabinMain', 'cabinRiver', 'cabinRuka'],
    pricing: {
      unit: 'night',
      basePrice: 100,
      minimum: 2,
      season: { name: 'winter', price: 160, minimum: 3 },
      startsAt: '16:00',
      endsAt: '11:00',
      extras: [
        { name: 'cleaning', price: 95, unit: 'perBooking' },
        { name: 'linen', price: 15, unit: 'perPerson' },
      ],
    },
  },
} as const satisfies Record<string, Property>;

export type PublicProperty = Property;
