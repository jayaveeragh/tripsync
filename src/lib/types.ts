export interface Trip {
  id: string;
  name: string;
  source: string;
  destinations: string[];
  startDate: string;
  endDate: string;
  numberOfDays: number;
  travelers: Traveler[];
  status: "planning" | "active" | "completed";
  coverImage?: string;
  createdAt: string;
  currency: string;
  totalBudget?: number;
}

export interface Traveler {
  id: string;
  name: string;
  email?: string;
}

export interface ItineraryDay {
  day: number;
  date: string;
  theme: string;
  locations: ItineraryLocation[];
  notes?: string;
}

export interface ItineraryLocation {
  id: string;
  name: string;
  description: string;
  type: "attraction" | "restaurant" | "hotel" | "transport" | "activity";
  time?: string;
  duration?: string;
  address?: string;
  coordinates?: { lat: number; lng: number };
  tips?: string;
  estimatedCost?: string;
}

export interface Accommodation {
  id: string;
  name: string;
  type: "hotel" | "hostel" | "apartment" | "resort" | "villa" | "guesthouse";
  rating: number;
  pricePerNight: string;
  location: string;
  amenities: string[];
  description: string;
  platform: "booking" | "airbnb" | "agoda" | "hotels" | "expedia" | "google";
  bookingUrl: string;
  image?: string;
  pros: string[];
}

export interface Vehicle {
  id: string;
  type: "car" | "suv" | "van" | "motorcycle" | "scooter" | "bus" | "taxi";
  name: string;
  company: string;
  pricePerDay: string;
  capacity: number;
  features: string[];
  description: string;
  platform: "rentalcars" | "kayak" | "hertz" | "avis" | "budget" | "local";
  bookingUrl: string;
  pros: string[];
}

export interface FoodRecommendation {
  id: string;
  name: string;
  cuisine: string;
  type: "restaurant" | "cafe" | "street-food" | "fine-dining" | "bakery" | "bar";
  rating: number;
  priceRange: "$" | "$$" | "$$$" | "$$$$";
  location: string;
  mustTry: string[];
  description: string;
  openHours?: string;
  platform: "tripadvisor" | "yelp" | "zomato" | "google" | "opentable";
  reviewUrl: string;
  pros: string[];
}

export interface ShoppingRecommendation {
  id: string;
  name: string;
  type: "mall" | "market" | "bazaar" | "boutique" | "souvenir" | "outlet";
  location: string;
  specialties: string[];
  description: string;
  priceRange: "budget" | "mid-range" | "luxury";
  openHours?: string;
  tips: string[];
}

export interface Expense {
  id: string;
  tripId: string;
  date: string;
  description: string;
  amount: number;
  currency: string;
  category: ExpenseCategory;
  paidBy: string;
  splitBetween: string[];
  receipt?: string;
  notes?: string;
  createdAt: string;
}

export type ExpenseCategory =
  | "accommodation"
  | "transport"
  | "food"
  | "activities"
  | "shopping"
  | "entertainment"
  | "health"
  | "communication"
  | "other";

export interface Settlement {
  from: string;
  to: string;
  amount: number;
  currency: string;
}

export interface SettlementSummary {
  balances: Record<string, number>;
  settlements: Settlement[];
  totalExpenses: number;
  perPersonShare: number;
}

export interface TripData {
  trip: Trip;
  itinerary?: ItineraryDay[];
  accommodations?: Accommodation[];
  vehicles?: Vehicle[];
  food?: FoodRecommendation[];
  shopping?: ShoppingRecommendation[];
  expenses?: Expense[];
}
