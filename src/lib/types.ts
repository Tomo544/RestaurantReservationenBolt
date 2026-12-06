export type ReservationStatus = 'pending' | 'confirmed' | 'declined';

export interface Restaurant {
  id: string;
  slug: string;
  name: string;
  description: string;
  short_description: string;
  cuisine: string;
  city: string;
  address: string;
  image_url: string;
  price_level: number;
  owner_email: string;
  created_at: string;
}

export interface Reservation {
  id: string;
  restaurant_id: string;
  guest_name: string;
  guest_email: string;
  guest_phone: string;
  guests: number;
  date: string;
  time: string;
  notes: string | null;
  status: ReservationStatus;
  created_at: string;
  restaurants?: {
    name: string;
    city: string;
  };
}
