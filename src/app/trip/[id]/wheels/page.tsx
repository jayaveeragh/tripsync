"use client";

import { useCallback } from "react";
import { saveVehicles } from "@/lib/storage";
import { Vehicle } from "@/lib/types";
import RecommendationPage, { BookingButton } from "@/components/RecommendationPage";
import { Car, Users } from "lucide-react";

const TYPE_EMOJIS: Record<string, string> = {
  car: "🚗", suv: "🚙", van: "🚐", motorcycle: "🏍️", scooter: "🛵", bus: "🚌", taxi: "🚕"
};

const PLATFORM_LABELS: Record<string, { label: string; color: string }> = {
  rentalcars: { label: "RentalCars", color: "bg-blue-600" },
  kayak: { label: "Kayak", color: "bg-orange-500" },
  hertz: { label: "Hertz", color: "bg-yellow-500" },
  avis: { label: "Avis", color: "bg-red-500" },
  budget: { label: "Budget", color: "bg-orange-600" },
  local: { label: "Local", color: "bg-green-500" },
};

function VehicleCard({ item }: { item: Vehicle }) {
  const platform = PLATFORM_LABELS[item.platform] || { label: item.platform, color: "bg-slate-500" };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden card-hover flex flex-col">
      <div className="h-32 bg-gradient-to-br from-green-400 to-teal-500 flex items-center justify-center text-5xl relative">
        {TYPE_EMOJIS[item.type] || "🚗"}
        <div className={`absolute top-3 right-3 ${platform.color} text-white text-xs px-2 py-1 rounded-full font-medium`}>
          {platform.label}
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-2 mb-1">
          <h3 className="font-semibold text-slate-900">{item.name}</h3>
          <span className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full capitalize">{item.type}</span>
        </div>

        <p className="text-xs text-slate-500 mb-2">{item.company}</p>

        <p className="text-sm text-slate-600 mb-3 flex-1 line-clamp-2">{item.description}</p>

        <div className="grid grid-cols-2 gap-2 mb-3">
          <div className="bg-green-50 border border-green-100 rounded-lg px-3 py-2">
            <div className="text-xs text-slate-500">Per day</div>
            <div className="font-bold text-green-700">{item.pricePerDay}</div>
          </div>
          <div className="bg-slate-50 border border-slate-100 rounded-lg px-3 py-2">
            <div className="text-xs text-slate-500 flex items-center gap-0.5"><Users className="w-3 h-3" /> Seats</div>
            <div className="font-bold text-slate-700">{item.capacity} people</div>
          </div>
        </div>

        {item.features && item.features.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {item.features.slice(0, 4).map((f) => (
              <span key={f} className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full">{f}</span>
            ))}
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

        <BookingButton url={item.bookingUrl} label="Book Vehicle" />
      </div>
    </div>
  );
}

export default function WheelsPage() {
  const saveData = useCallback((tripId: string, data: unknown[]) => {
    saveVehicles(tripId, data as Vehicle[]);
  }, []);

  const getStoredData = useCallback((data: Record<string, unknown>) => {
    return data.vehicles as Vehicle[] | undefined;
  }, []);

  return (
    <RecommendationPage
      type="vehicles"
      title="Get Around"
      subtitle="Vehicle rental options for your trip"
      icon={<Car className="w-5 h-5" />}
      saveData={saveData}
      getStoredData={getStoredData}
      renderCard={(item, idx) => (
        <VehicleCard key={(item as Vehicle).id || idx} item={item as Vehicle} />
      )}
    />
  );
}
