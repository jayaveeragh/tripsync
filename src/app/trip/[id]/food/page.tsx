"use client";

import { useCallback } from "react";
import { saveFoodRecommendations } from "@/lib/storage";
import { FoodRecommendation } from "@/lib/types";
import RecommendationPage, { RatingStars, BookingButton } from "@/components/RecommendationPage";
import { UtensilsCrossed, MapPin, Clock } from "lucide-react";

const TYPE_EMOJIS: Record<string, string> = {
  restaurant: "🍽️", cafe: "☕", "street-food": "🌮", "fine-dining": "🥂", bakery: "🥐", bar: "🍸"
};

const PRICE_LABELS: Record<string, string> = {
  "$": "Budget-friendly",
  "$$": "Moderate",
  "$$$": "Upscale",
  "$$$$": "Fine Dining"
};

const PLATFORM_LABELS: Record<string, { label: string; color: string }> = {
  tripadvisor: { label: "TripAdvisor", color: "bg-green-600" },
  yelp: { label: "Yelp", color: "bg-red-500" },
  zomato: { label: "Zomato", color: "bg-red-600" },
  google: { label: "Google", color: "bg-blue-500" },
  opentable: { label: "OpenTable", color: "bg-red-700" },
};

function FoodCard({ item }: { item: FoodRecommendation }) {
  const platform = PLATFORM_LABELS[item.platform] || { label: item.platform, color: "bg-slate-500" };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden card-hover flex flex-col">
      <div className="h-32 bg-gradient-to-br from-orange-400 to-red-500 flex items-center justify-center text-5xl relative">
        {TYPE_EMOJIS[item.type] || "🍽️"}
        <div className={`absolute top-3 right-3 ${platform.color} text-white text-xs px-2 py-1 rounded-full font-medium`}>
          {platform.label}
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-slate-900 leading-tight">{item.name}</h3>
          <RatingStars rating={item.rating} />
        </div>

        <div className="flex items-center gap-3 mb-2">
          <span className="text-xs text-slate-500">{item.cuisine}</span>
          <span className="text-xs font-semibold text-green-600">{item.priceRange}</span>
          <span className="text-xs text-slate-400">{PRICE_LABELS[item.priceRange]}</span>
        </div>

        <div className="flex items-center gap-1 text-slate-500 text-xs mb-2">
          <MapPin className="w-3 h-3" />
          <span className="truncate">{item.location}</span>
        </div>

        <p className="text-sm text-slate-600 mb-3 flex-1 line-clamp-2">{item.description}</p>

        {item.openHours && (
          <div className="flex items-center gap-1 text-xs text-slate-400 mb-2">
            <Clock className="w-3 h-3" />
            {item.openHours}
          </div>
        )}

        {item.mustTry && item.mustTry.length > 0 && (
          <div className="mb-3">
            <div className="text-xs font-medium text-slate-600 mb-1.5">Must Try:</div>
            <div className="flex flex-wrap gap-1">
              {item.mustTry.map((dish) => (
                <span key={dish} className="text-xs bg-orange-50 text-orange-700 border border-orange-100 px-2 py-0.5 rounded-full">
                  {dish}
                </span>
              ))}
            </div>
          </div>
        )}

        {item.pros && item.pros.length > 0 && (
          <ul className="mb-3 space-y-1">
            {item.pros.slice(0, 2).map((pro) => (
              <li key={pro} className="text-xs text-teal-700 flex items-center gap-1">
                <span className="text-teal-500">✓</span> {pro}
              </li>
            ))}
          </ul>
        )}

        <BookingButton url={item.reviewUrl} label="View Reviews" />
      </div>
    </div>
  );
}

export default function FoodPage() {
  const saveData = useCallback((tripId: string, data: unknown[]) => {
    saveFoodRecommendations(tripId, data as FoodRecommendation[]);
  }, []);

  const getStoredData = useCallback((data: Record<string, unknown>) => {
    return data.food as FoodRecommendation[] | undefined;
  }, []);

  return (
    <RecommendationPage
      type="food"
      title="Food & Dining"
      subtitle="Best restaurants, cafes & local eats curated from TripAdvisor & more"
      icon={<UtensilsCrossed className="w-5 h-5" />}
      saveData={saveData}
      getStoredData={getStoredData}
      renderCard={(item, idx) => (
        <FoodCard key={(item as FoodRecommendation).id || idx} item={item as FoodRecommendation} />
      )}
    />
  );
}
