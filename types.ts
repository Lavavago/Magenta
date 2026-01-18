export interface Product {
  id: string;
  name: string;
  price: number;
  description: string;
  images: string[];
  category: string;
  sizes: string[];
  colors: string[];
  material?: string;
  isNew?: boolean;
  isBestSeller?: boolean;
  stock: number;
  hasDiscount?: boolean;
  discountPercentage?: number;
  originalPrice?: number;
  discountCode?: string;
  discountRequiresCode?: boolean;
  codeDiscountActive?: boolean;
  codeDiscountPercentage?: number;
}

export interface CartItem extends Product {
  selectedSize: string;
  selectedColor: string;
  quantity: number;
}

export interface Collection {
  id: string;
  name: string;
  image: string;
  description: string;
}

export interface SocialLinks {
  instagram: string;
  facebook: string;
  tiktok: string;
}

export interface ContactInfo {
  whatsapp: string;
  phoneDisplay: string;
  nequi: string;
  daviplata: string;
  address: string;
  adminName: string;
}