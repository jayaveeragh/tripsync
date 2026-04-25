import { Trip, TripData, Expense, ItineraryDay, Accommodation, Vehicle, FoodRecommendation, ShoppingRecommendation } from "./types";

const TRIPS_KEY = "tripsync_trips";
const TRIP_DATA_PREFIX = "tripsync_trip_";

// Trip CRUD
export function getTrips(): Trip[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(TRIPS_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function saveTrip(trip: Trip): void {
  if (typeof window === "undefined") return;
  const trips = getTrips();
  const idx = trips.findIndex((t) => t.id === trip.id);
  if (idx >= 0) {
    trips[idx] = trip;
  } else {
    trips.unshift(trip);
  }
  localStorage.setItem(TRIPS_KEY, JSON.stringify(trips));
}

export function deleteTrip(tripId: string): void {
  if (typeof window === "undefined") return;
  const trips = getTrips().filter((t) => t.id !== tripId);
  localStorage.setItem(TRIPS_KEY, JSON.stringify(trips));
  localStorage.removeItem(`${TRIP_DATA_PREFIX}${tripId}`);
}

export function getTripById(tripId: string): Trip | null {
  const trips = getTrips();
  return trips.find((t) => t.id === tripId) || null;
}

// Trip data (itinerary, recommendations, expenses)
export function getTripData(tripId: string): Partial<TripData> {
  if (typeof window === "undefined") return {};
  const raw = localStorage.getItem(`${TRIP_DATA_PREFIX}${tripId}`);
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

function saveTripData(tripId: string, data: Partial<TripData>): void {
  if (typeof window === "undefined") return;
  const existing = getTripData(tripId);
  const merged = { ...existing, ...data };
  localStorage.setItem(`${TRIP_DATA_PREFIX}${tripId}`, JSON.stringify(merged));
}

export function saveItinerary(tripId: string, itinerary: ItineraryDay[]): void {
  saveTripData(tripId, { itinerary });
}

export function saveAccommodations(tripId: string, accommodations: Accommodation[]): void {
  saveTripData(tripId, { accommodations });
}

export function saveVehicles(tripId: string, vehicles: Vehicle[]): void {
  saveTripData(tripId, { vehicles });
}

export function saveFoodRecommendations(tripId: string, food: FoodRecommendation[]): void {
  saveTripData(tripId, { food });
}

export function saveShoppingRecommendations(tripId: string, shopping: ShoppingRecommendation[]): void {
  saveTripData(tripId, { shopping });
}

// Expenses
export function getExpenses(tripId: string): Expense[] {
  const data = getTripData(tripId);
  return data.expenses || [];
}

export function saveExpense(tripId: string, expense: Expense): void {
  const expenses = getExpenses(tripId);
  const idx = expenses.findIndex((e) => e.id === expense.id);
  if (idx >= 0) {
    expenses[idx] = expense;
  } else {
    expenses.push(expense);
  }
  saveTripData(tripId, { expenses });
}

export function deleteExpense(tripId: string, expenseId: string): void {
  const expenses = getExpenses(tripId).filter((e) => e.id !== expenseId);
  saveTripData(tripId, { expenses });
}
