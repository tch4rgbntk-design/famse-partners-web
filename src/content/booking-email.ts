export const emailContent = {
  fi: {
    subject: {
      owner_new: 'Uusi varauspyyntö',
      received: 'Varauspyyntösi on vastaanotettu',
      approved: 'Varauksesi on vahvistettu',
      rejected: 'Varauspyyntöäsi ei voitu vahvistaa',
    },
    opening: {
      owner_new: 'Sivustolta on tullut uusi varauspyyntö.',
      received: 'Kiitos varauspyynnöstäsi. Olemme sinuun yhteydessä, kun pyyntö on käsitelty.',
      approved: 'Vahvistamme varauksesi. Saat laskun erikseen.',
      rejected: 'Valitettavasti emme voineet vahvistaa varaustasi pyytämällesi ajalle.',
    },
    guest: 'Asiakas',
    property: 'Kohde',
    dates: 'Ajankohta',
    total: 'Hinta (sis. ALV)',
    reference: 'Varaustunnus',
    admin: 'Avaa varaus hallinnassa',
  },
  en: {
    subject: {
      owner_new: 'New booking request',
      received: 'We received your booking request',
      approved: 'Your booking is confirmed',
      rejected: 'We could not confirm your booking request',
    },
    opening: {
      owner_new: 'A new booking request has been submitted on the website.',
      received: 'Thank you for your booking request. We will be in touch once we have reviewed it.',
      approved: 'Your booking is confirmed. We will send the invoice separately.',
      rejected: 'Unfortunately, we could not confirm your booking for the dates requested.',
    },
    guest: 'Guest',
    property: 'Property',
    dates: 'Dates',
    total: 'Price including VAT',
    reference: 'Booking reference',
    admin: 'Open the booking in admin',
  },
} as const;
