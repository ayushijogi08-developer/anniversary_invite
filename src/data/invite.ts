export interface MemoryItem {
  id: string;
  year: string;
  caption: string;
  image?: string;
}

export interface InviteData {
  couple: {
    partnerOne: string;
    partnerTwo: string;
    displayNames: string;
    milestone: string;
    milestoneShort: string;
    weddingDate: string;
  };
  celebration: {
    dateTime: string;
    saveTheDateDay: string;
    saveTheDate: string;
    saveTheDateTime: string;
    isoStart: string;
    isoEnd: string;
    venueName: string;
    venueCity: string;
    venueFull: string;
    mapUrl: string;
    phoneDisplay: string;
    phoneHref: string;
    whatsappUrl: string;
    celebrationBegunText: string;
  };
  letter: {
    salutation: string;
    intro: string;
    detailsDateTime: string;
    detailsVenue: string;
    blessing: string;
    signOff: string;
    hosts: string;
    closingNote: string;
  };
  memories: MemoryItem[];
  images: {
    tableBg: string;
    bookCover: string;
    pagePaper: string;
    clasp: string;
    envelopeBody: string;
    envelopeFlap: string;
    waxSeal: string;
    flowersCorner: string;
    flowersSingle: string;
    petal: string;
    tape: string;
    ogCover: string;
    photoWedding: string;
    photoToday: string;
  };
  welcome: {
    heading: string;
  };
  thenAndNow: {
    thenYear: string;
    nowYear: string;
  };
  pages: Array<{
    id: string;
    label: string;
  }>;
}

export const INVITE_DATA: InviteData = {
  couple: {
    partnerOne: 'Rajesh',
    partnerTwo: 'Sunita',
    displayNames: 'Rajesh & Sunita',
    milestone: '25th Anniversary',
    milestoneShort: '25 Years',
    weddingDate: '14 Feb 2002',
  },
  celebration: {
    dateTime: 'Sunday 14 Feb 2027, 7:00 PM IST',
    saveTheDateDay: 'SUNDAY',
    saveTheDate: '14 FEB 2027',
    saveTheDateTime: '7:00 PM onwards',
    isoStart: '2027-02-14T19:00:00+05:30',
    isoEnd: '2027-02-14T22:30:00+05:30',
    venueName: 'Sample Garden Hall',
    venueCity: 'Pune',
    venueFull: 'Sample Garden Hall, Pune',
    mapUrl: 'https://maps.google.com/?q=Sample+Garden+Hall+Pune',
    phoneDisplay: '+91 98200 00025',
    phoneHref: 'tel:+919820000025',
    whatsappUrl:
      'https://wa.me/919820000025?text=Hello!%20We%20are%20delighted%20to%20RSVP%20for%20Rajesh%20%26%20Sunita%27s%2025th%20Anniversary%20celebration.',
    celebrationBegunText: 'The celebration has begun!',
  },
  letter: {
    salutation: 'Dearest Family & Friends,',
    intro:
      'Join us as we celebrate twenty-five years of love, laughter, and cherished memories.',
    detailsDateTime: 'Sunday, 14 Feb 2027 · 7:00 PM IST',
    detailsVenue: 'Sample Garden Hall, Pune',
    blessing:
      'Your presence and blessings will make the evening truly unforgettable.',
    signOff: 'With warmth and love,',
    hosts: 'The Family of Rajesh & Sunita',
    closingNote: "We can't wait to celebrate with you",
  },
  memories: [
    {
      id: 'mem-1',
      year: '2002',
      caption: 'Where our story began — tied the knot in Pune.',
      image: '/images/memory-1.png',
    },
    {
      id: 'mem-2',
      year: '2007',
      caption: 'First home, warm evenings, and endless tea.',
      image: '/images/memory-2.png',
    },
    {
      id: 'mem-3',
      year: '2012',
      caption: 'Ten years of laughter and family road trips.',
      image: '/images/memory-3.png',
    },
    {
      id: 'mem-4',
      year: '2017',
      caption: 'Fifteen years of shared dreams and quiet strength.',
      image: '/images/memory-4.png',
    },
    {
      id: 'mem-5',
      year: '2022',
      caption: 'Twenty years and counting, surrounded by loved ones.',
      image: '/images/memory-5.png',
    },
    {
      id: 'mem-6',
      year: '2027',
      caption: 'Twenty-five golden years — celebrating together.',
      image: '/images/memory-6.png',
    },
  ],
  images: {
    tableBg: '/images/table-bg.png',
    bookCover: '/images/book-cover.png',
    pagePaper: '/images/page-paper.webp',
    clasp: '/images/clasp.webp',
    envelopeBody: '/images/envelope-body.webp',
    envelopeFlap: '/images/envelope-flap.webp',
    waxSeal: '/images/wax-seal.webp',
    flowersCorner: '/images/flowers-corner.webp',
    flowersSingle: '/images/flowers-single.webp',
    petal: '/images/petal.webp',
    tape: '/images/tape.webp',
    ogCover: '/images/og-cover.png',
    photoWedding: '/images/photo-wedding.png',
    photoToday: '/images/photo-today.png',
  },
  welcome: {
    heading: 'Our story began',
  },
  thenAndNow: {
    thenYear: '2002',
    nowYear: '2027',
  },
  pages: [
    { id: 'page-1', label: 'Cover' },
    { id: 'page-2', label: 'Invitation' },
    { id: 'page-3', label: 'Our Journey' },
    { id: 'page-4', label: 'Memories I' },
    { id: 'page-5', label: 'Memories II' },
    { id: 'page-6', label: 'Save the Date' },
    { id: 'page-7', label: 'Invitation' },
  ],
};
