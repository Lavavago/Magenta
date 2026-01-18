import { Product, ContactInfo, SocialLinks, Collection } from './types';

export const SOCIALS: SocialLinks = {
  facebook: "https://www.facebook.com/share/16zCRwLEpX/?mibextid=wwXIfr",
  tiktok: "https://www.tiktok.com/@magenta_trendy?_r=1&_t=ZS-936reqb4dDW",
  instagram: "https://www.instagram.com/magenta_women?igsh=YjNjNnY4NW1qNXcw"
};

export const CONTACT: ContactInfo = {
  whatsapp: "573005117832",
  phoneDisplay: "300 511 7832",
  nequi: "3244190689",
  daviplata: "3244190689",
  address: "Centro Comercial Bolívar, Local C1, Armenia, Quindío, Colombia",
  adminName: "Carolina Lasso"
};

export const VIDEO_URL = "/magenta.mp4";

export const MOCK_COLLECTIONS: Collection[] = [
  {
    id: 'c1',
    name: 'Midnight Glam',
    image: 'https://picsum.photos/seed/magentac1/800/600',
    description: 'Elegancia para la noche.'
  },
  {
    id: 'c2',
    name: 'Urban Chic',
    image: 'https://picsum.photos/seed/magentac2/800/600',
    description: 'Estilo diario con toque fino.'
  }
];

export const MOCK_PRODUCTS: Product[] = [];