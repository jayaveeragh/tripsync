"use client";

import { useCallback } from "react";
import { saveAccommodations } from "@/lib/storage";
import { Accommodation } from "@/lib/types";
import RecommendationPage, { RatingStars, BookingButton } from "@/components/RecommendationPage";
import { Hotel, MapPin, Wifi, Star } from "lucide-react";

const PLATFORM_LABELS: Record<string, { label: string; color: string }> = {
  booking: { label: "Booking.com", color: "bg-blue-500" },
  airbnb: { label: "Airbnb", color: "bg-rose-500" },
  agoda: { label: "Agoda", color: "bg-orange-500" },
  hotels: { label: "Hotels.com", color: "bg-red-500" },
  expedia: { label: "Expedia", color: "bg-yellow-500" },
  google: { label: "Google Hotels", color: "bg-blue-400" },
};

const TYPE_EMOJIS: Record<string, string> = {
  hotel: "🏨", hostel: "🏠", apartment: "🏢", resort: "🌴", villa: "🏡", guesthouse: "🏠"
};

function AccommodationCard({ item }: { item: Accommodation }) {
  const platform = PLATFORM_LABELS[item.platform] || { label: item.platform, color: "bg-slate-500" };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden card-hover flex flex-col">
      {/* Header */}
      <div className="h-32 bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-5xl relative">
        {TYPE_EMOJIS[item.type] || "🏨"}
        <div className={`absolute top-3 right-3 ${platform.color} text-white text-xs px-2 py-1 rounded-full font-medium`}>
          {platform.label}
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-2">
          <h3 className="font-semibold text-slate-900 leading-tight">{item.name}</h3>
          <RatingStars rating={item.rating} />
        </div>

        <div className="flex items-center gap-1 text-slate-500 text-xs mb-2">
          <MapPin className="w-3 h-3" />
          <span className="truncate">{item.location}</span>
        </div>

        <p className="text-sm text-slate-600 mb-3 flex-1 line-clamp-2">{item.description}</p>

        {/* Price */}
        <div className="bg-green-50 border border-green-100 rounded-lg px-3 py-2 mb-3">
          <div className="text-xs text-slate-500">Per night</div>
          <div className="font-bold text-green-700">{item.pricePerNight}</div>
        </div>

        {/* Amenities */}
        {item.amenities && item.amenities.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {item.amenities.slice(0, 4).map((a) => (
              <span key={a} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{a}</span>
            ))}
            {item.amenities.length > 4 && (
              <span className="text-xs text-slate-400">+{item.amenities.length - 4} more</span>
            )}
          </div>
        )}

        {/* Pros */}
        {item.pros && item.pros.length > 0 && (
          <ul className="mb-3 space-y-1">
            {item.pros.slice(0, 2).map((pro) => (
              <li key={pro} className="text-xs text-teal-700 flex items-center gap-1">
                <span className="text-teal-500">✓</span> {pro}
              </li>
            ))}
          </ul>
        )}

        <BookingButton url={item.bookingUrl} label="Check Availability" />
      </div>
    </div>
  );
}

export default function StayPage() {
  const saveData = useCallback((tripId: string, data: unknown[]) => {
    saveAccommodations(tripId, data as Accommodation[]);
  }, []);

  const getStoredData = useCallback((data: Record<string, unknown>) => {
    return data.accommodations as Accommodation[] | undefined;
  }, []);

  return (
    <RecommendationPage
      type="accommodations"
      title="Where to Stay"
      subtitle="Hand-picked accommodations from top booking platforms"
      icon={<Hotel className="w-5 h-5" />}
      saveData={saveData}
      getStoredData={getStoredData}
      renderCard={(item, idx) => (
        <AccommodationCard key={(item as Accommodation).id || idx} item={item as Accommodation} />
      )}
    />
  );
}
