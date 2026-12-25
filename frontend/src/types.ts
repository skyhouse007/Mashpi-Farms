export interface Faq {
  _id?: string;
  question: string;
  answer: string;
  order?: number;
}

/** Admin-managed photo tour category (Airbnb-style). */
export interface CottagePhotoTourCategory {
  id: string;
  title: string;
  coverImage?: string;
  photos: string[];
  order?: number;
}

export interface Cottage {
  _id: string;
  slug: string;
  name: string;
  /** Kannada script shown in brackets after the English name */
  nameKannada?: string;
  tagline?: string;
  description?: string;
  longDescription?: string;
  heroImage?: string;
  /** Optional override for cottage detail hero grid video. */
  heroVideo?: string;
  gallery?: string[];
  photoTourCategories?: CottagePhotoTourCategory[];
  amenities?: string[];
  maxGuests: number;
  bedrooms: number;
  /** Interior area in square feet */
  areaSqFt?: number;
  pricePerNight: number;
  checkInTime?: string;
  checkOutTime?: string;
  featured?: boolean;
  faqs?: Faq[];
  isActive?: boolean;
}

export interface Farm {
  _id: string;
  heroTitle?: string;
  heroSubtitle?: string;
  heroImage?: string;
  about?: string;
  philosophy?: string;
  experiences?: { title: string; description: string; icon?: string }[];
  sustainability?: string[];
  gallery?: string[];
  location?: {
    address?: string;
    city?: string;
    region?: string;
    coordinates?: { lat: number; lng: number };
  };
}

export interface BookingStayOrder {
  description: string;
  amount: number;
  quantity: number;
  createdAt?: string;
}

export interface BookingStayChecklist {
  towels?: boolean;
  roomClean?: boolean;
  bathroomClean?: boolean;
  freebiesGiven?: boolean;
  belongingsCleared?: boolean;
  cottageInspected?: boolean;
  keysReturned?: boolean;
  extrasSettled?: boolean;
}

export interface BookingStayBill {
  generatedAt?: string;
  roomTotal?: number;
  ordersTotal?: number;
  grandTotal?: number;
}

export interface BookingStay {
  checkedInAt?: string;
  checkedOutAt?: string;
  checkInChecklist?: BookingStayChecklist;
  checkOutChecklist?: BookingStayChecklist;
  orders?: BookingStayOrder[];
  bill?: BookingStayBill;
}

export interface Booking {
  _id: string;
  cottage: Cottage | string;
  guestName: string;
  guestEmail: string;
  guestPhone?: string;
  guestIdNumber?: string;
  guestIdDocument?: string;
  guestIdDocumentName?: string;
  guestIdDocumentFileId?: string;
  checkInDate: string;
  checkOutDate: string;
  checkInTime?: string;
  checkOutTime?: string;
  guests: number;
  nights: number;
  totalAmount: number;
  pricePerNight?: number;
  status: string;
  paymentStatus: string;
  confirmationCode?: string;
  specialRequests?: string;
  stay?: BookingStay;
  createdAt?: string;
}

export interface AdminStats {
  bookingsTotal: number;
  revenue: number;
  pendingBookings: number;
  activeCottages: number;
}