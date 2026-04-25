"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { getTripById, getTripData, saveItinerary } from "@/lib/storage";
import { Trip, ItineraryDay } from "@/lib/types";
import { formatDateShort } from "@/lib/utils";
import {
  Sparkles, MapPin, Clock, DollarSign, Lightbulb,
  ChevronDown, ChevronUp, RefreshCw, Calendar
} from "lucide-react";

const TYPE_COLORS: Record<string, string> = {
  attraction: "bg-blue-100 text-blue-700 border-blue-200",
  restaurant: "bg-orange-100 text-orange-700 border-orange-200",
  hotel: "bg-purple-100 text-purple-700 border-purple-200",
  transport: "bg-green-100 text-green-700 border-green-200",
  activity: "bg-teal-100 text-teal-700 border-teal-200",
};

const TYPE_EMOJIS: Record<string, string> = {
  attraction: "🏛️",
  restaurant: "🍽️",
  hotel: "🏨",
  transport: "🚗",
  activity: "🎭",
};

export default function ItineraryPage() {
  const params = useParams();
  const tripId = params.id as string;
  const [trip, setTrip] = useState<Trip | null>(null);
  const [itinerary, setItinerary] = useState<ItineraryDay[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [expandedDays, setExpandedDays] = useState<Set<number>>(new Set([1]));

  useEffect(() => {
    const t = getTripById(tripId);
    setTrip(t);
    const data = getTripData(tripId);
    if (data.itinerary) setItinerary(data.itinerary);
  }, [tripId]);

  const generateItinerary = async () => {
    if (!trip) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/itinerary", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          destinations: trip.destinations,
          source: trip.source,
          numberOfDays: trip.numberOfDays,
          startDate: trip.startDate,
          travelers: trip.travelers.length,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      saveItinerary(tripId, data.itinerary);
      setItinerary(data.itinerary);
      setExpandedDays(new Set([1]));
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to generate itinerary");
    } finally {
      setLoading(false);
    }
  };

  const toggleDay = (day: number) => {
    setExpandedDays((prev) => {
      const next = new Set(prev);
      if (next.has(day)) next.delete(day);
      else next.add(day);
      return next;
    });
  };

  if (!trip) return <div className="flex items-center justify-center h-64"><div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" /></div>;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 mb-1">Trip Itinerary</h1>
          <p className="text-slate-500">{trip.name} · {trip.numberOfDays} days</p>
        </div>
        <button
          onClick={generateItinerary}
          disabled={loading}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-blue-700 disabled:opacity-60 transition-colors"
        >
          {loading ? (
            <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Generating...</>
          ) : (
            <><Sparkles className="w-4 h-4" /> {itinerary.length > 0 ? "Regenerate" : "Generate AI Itinerary"}</>
          )}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-sm">
          {error}
        </div>
      )}

      {/* Loading State */}
      {loading && (
        <div className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 p-6 animate-pulse">
              <div className="h-5 bg-slate-200 rounded w-1/4 mb-4" />
              <div className="space-y-2">
                <div className="h-3 bg-slate-100 rounded w-3/4" />
                <div className="h-3 bg-slate-100 rounded w-1/2" />
              </div>
            </div>
          ))}
          <p className="text-center text-slate-500 text-sm flex items-center justify-center gap-2">
            <span className="w-4 h-4 border-2 border-blue-300 border-t-blue-600 rounded-full animate-spin" />
            AI is crafting your personalized itinerary...
          </p>
        </div>
      )}

      {/* Empty State */}
      {!loading && itinerary.length === 0 && (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
            <Calendar className="w-8 h-8 text-blue-400" />
          </div>
          <h3 className="text-xl font-semibold text-slate-900 mb-2">No itinerary yet</h3>
          <p className="text-slate-500 mb-6 max-w-sm mx-auto">
            Click "Generate AI Itinerary" to create a personalized day-by-day plan for your trip
          </p>
          <button
            onClick={generateItinerary}
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors"
          >
            <Sparkles className="w-4 h-4" />
            Generate AI Itinerary
          </button>
        </div>
      )}

      {/* Itinerary Days */}
      {!loading && itinerary.length > 0 && (
        <div className="space-y-4">
          {itinerary.map((day) => (
            <div key={day.day} className="bg-white rounded-2xl border border-slate-200 overflow-hidden">
              {/* Day Header */}
              <button
                onClick={() => toggleDay(day.day)}
                className="w-full flex items-center justify-between p-5 hover:bg-slate-50 transition-colors text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-teal-500 rounded-xl flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    D{day.day}
                  </div>
                  <div>
                    <div className="font-semibold text-slate-900">
                      Day {day.day} — {day.theme}
                    </div>
                    {day.date && (
                      <div className="text-xs text-slate-400 flex items-center gap-1 mt-0.5">
                        <Calendar className="w-3 h-3" />
                        {formatDateShort(day.date)}
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400 hidden sm:block">{day.locations.length} stops</span>
                  {expandedDays.has(day.day) ? (
                    <ChevronUp className="w-4 h-4 text-slate-400" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400" />
                  )}
                </div>
              </button>

              {/* Day Content */}
              {expandedDays.has(day.day) && (
                <div className="px-5 pb-5 border-t border-slate-100">
                  {day.notes && (
                    <p className="text-sm text-slate-600 mt-3 mb-4 bg-amber-50 border border-amber-100 rounded-lg px-3 py-2">
                      💡 {day.notes}
                    </p>
                  )}
                  <div className="space-y-3 mt-3">
                    {day.locations.map((loc, idx) => (
                      <div key={loc.id || idx} className="flex gap-3">
                        {/* Timeline dot */}
                        <div className="flex flex-col items-center flex-shrink-0">
                          <div className="w-8 h-8 bg-slate-100 rounded-full flex items-center justify-center text-sm">
                            {TYPE_EMOJIS[loc.type] || "📍"}
                          </div>
                          {idx < day.locations.length - 1 && (
                            <div className="w-px h-full bg-slate-200 mt-1 min-h-4" />
                          )}
                        </div>

                        {/* Location card */}
                        <div className="flex-1 pb-3">
                          <div className="flex items-start justify-between flex-wrap gap-1 mb-1">
                            <h4 className="font-semibold text-slate-900 text-sm">{loc.name}</h4>
                            <span className={`text-xs px-2 py-0.5 rounded-full border ${TYPE_COLORS[loc.type] || "bg-slate-100 text-slate-600"}`}>
                              {loc.type}
                            </span>
                          </div>
                          <p className="text-sm text-slate-600 mb-2">{loc.description}</p>
                          <div className="flex flex-wrap gap-3 text-xs text-slate-400">
                            {loc.time && (
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" /> {loc.time}
                              </span>
                            )}
                            {loc.duration && (
                              <span className="flex items-center gap-1">
                                ⏱ {loc.duration}
                              </span>
                            )}
                            {loc.estimatedCost && (
                              <span className="flex items-center gap-1">
                                <DollarSign className="w-3 h-3" /> {loc.estimatedCost}
                              </span>
                            )}
                            {loc.address && (
                              <span className="flex items-center gap-1">
                                <MapPin className="w-3 h-3" /> {loc.address}
                              </span>
                            )}
                          </div>
                          {loc.tips && (
                            <div className="mt-2 text-xs text-teal-700 bg-teal-50 border border-teal-100 rounded-lg px-2.5 py-1.5 flex items-start gap-1.5">
                              <Lightbulb className="w-3 h-3 mt-0.5 flex-shrink-0" />
                              {loc.tips}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
