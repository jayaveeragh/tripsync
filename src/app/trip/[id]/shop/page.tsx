"use client";

import { useCallback } from "react";
import { saveShoppingRecommendations } from "@/lib/storage";
import { ShoppingRecommendation } from "@/lib/types";
import RecommendationPage from "@/components/RecommendationPage";
import { ShoppingBag, MapPin, Clock, Lightbulb } from "lucide-react";

const TYPE_EMOJIS: Record<string, string> = {
  mall: "🏬", market: "🛒", bazaar: "🏺", boutique: "👗", souvenir: "🎁", outlet: "🏷️"
};

const PRICE_COLORS: Record<string, string> = {
  budget: "bg-green-100 text-green-700",
  "mid-range": "bg-blue-100 text-blue-700",
  luxury: "bg-purple-100 text-purple-700",
};

function ShoppingCard({ item }: { item: ShoppingRecommendation }) {
  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden card-hover flex flex-col">
      <div className="h-32 bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-5xl relative">
        {TYPE_EMOJIS[item.type] || "🛍️"}
        <div className={`absolute top-3 right-3 text-xs px-2 py-1 rounded-full font-medium ${PRICE_COLORS[item.priceRange] || "bg-slate-100 text-slate-600"}`}>
          {item.priceRange}
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-slate-900 leading-tight">{item.name}</h3>
          <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full capitalize flex-shrink-0">{item.type}</span>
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

        {item.specialties && item.specialties.length > 0 && (
          <div className="mb-3">
            <div className="text-xs font-medium text-slate-600 mb-1.5">Shop For:</div>
            <div className="flex flex-wrap gap-1">
              {item.specialties.map((s) => (
                <span key={s} className="text-xs bg-pink-50 text-pink-700 border border-pink-100 px-2 py-0.5 rounded-full">
                  {s}
                </span>
              ))}
            </div>
          </div>
        )}

        {item.tips && item.tips.length > 0 && (
          <div className="space-y-1">
            {item.tips.slice(0, 2).map((tip) => (
              <div key={tip} className="text-xs text-teal-700 bg-teal-50 border border-teal-100 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5">
                <Lightbulb className="w-3 h-3 mt-0.5 flex-shrink-0" />
                {tip}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function ShopPage() {
  const saveData = useCallback((tripId: string, data: unknown[]) => {
    saveShoppingRecommendations(tripId, data as ShoppingRecommendation[]);
  }, []);

  const getStoredData = useCallback((data: Record<string, unknown>) => {
    return data.shopping as ShoppingRecommendation[] | undefined;
  }, []);

  return (
    <RecommendationPage
      type="shopping"
      title="Shopping Guide"
      subtitle="Best markets, malls & local shopping spots"
      icon={<ShoppingBag className="w-5 h-5" />}
      saveData={saveData}
      getStoredData={getStoredData}
      renderCard={(item, idx) => (
        <ShoppingCard key={(item as ShoppingRecommendation).id || idx} item={item as ShoppingRecommendation} />
      )}
    />
  );
}
