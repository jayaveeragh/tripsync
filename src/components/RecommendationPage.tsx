"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { getTripById, getTripData } from "@/lib/storage";
import { Trip } from "@/lib/types";
import { Sparkles, ExternalLink, Star } from "lucide-react";

interface Props {
  type: "accommodations" | "vehicles" | "food" | "shopping";
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  saveData: (tripId: string, data: unknown[]) => void;
  renderCard: (item: unknown, idx: number) => React.ReactNode;
  getStoredData: (tripData: Record<string, unknown>) => unknown[] | undefined;
}

export default function RecommendationPage({
  type, title, subtitle, icon, saveData, renderCard, getStoredData
}: Props) {
  const params = useParams();
  const tripId = params.id as string;
  const [trip, setTrip] = useState<Trip | null>(null);
  const [items, setItems] = useState<unknown[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const t = getTripById(tripId);
    setTrip(t);
    const data = getTripData(tripId) as Record<string, unknown>;
    const stored = getStoredData(data);
    if (stored) setItems(stored);
  }, [tripId, getStoredData]);

  const generate = useCallback(async () => {
    if (!trip) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/recommendations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type,
          destinations: trip.destinations,
          numberOfDays: trip.numberOfDays,
          travelers: trip.travelers.length,
          currency: trip.currency,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      saveData(tripId, data.recommendations);
      setItems(data.recommendations);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to generate recommendations");
    } finally {
      setLoading(false);
    }
  }, [trip, type, tripId, saveData]);

  if (!trip) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="flex items-start justify-between mb-8 flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center text-blue-600">
            {icon}
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">{title}</h1>
            <p className="text-slate-500 text-sm">{subtitle}</p>
          </div>
        </div>
        <button
          onClick={generate}
          disabled={loading}
          className="flex items-center gap-2 bg-blue-600 text-white px-5 py-2.5 rounded-xl font-medium hover:bg-blue-700 disabled:opacity-60 transition-colors"
        >
          {loading ? (
            <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Searching...</>
          ) : (
            <><Sparkles className="w-4 h-4" /> {items.length > 0 ? "Refresh" : "Find Recommendations"}</>
          )}
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl mb-6 text-sm">{error}</div>
      )}

      {/* Loading */}
      {loading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-white rounded-2xl border border-slate-200 p-5 animate-pulse">
              <div className="h-4 bg-slate-200 rounded w-3/4 mb-3" />
              <div className="h-3 bg-slate-100 rounded w-1/2 mb-2" />
              <div className="h-3 bg-slate-100 rounded w-2/3" />
            </div>
          ))}
        </div>
      )}

      {/* Empty */}
      {!loading && items.length === 0 && (
        <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
          <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-4 text-2xl">
            {icon}
          </div>
          <h3 className="text-xl font-semibold text-slate-900 mb-2">No recommendations yet</h3>
          <p className="text-slate-500 mb-6">
            Click "Find Recommendations" to get AI-powered suggestions
          </p>
          <button
            onClick={generate}
            className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors"
          >
            <Sparkles className="w-4 h-4" /> Find Recommendations
          </button>
        </div>
      )}

      {/* Cards */}
      {!loading && items.length > 0 && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((item, idx) => renderCard(item, idx))}
        </div>
      )}
    </div>
  );
}

// Shared card components
export function RatingStars({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-1">
      <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400" />
      <span className="text-sm font-medium text-slate-700">{rating.toFixed(1)}</span>
    </div>
  );
}

export function BookingButton({ url, label = "Book Now" }: { url: string; label?: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-1.5 bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
      onClick={(e) => e.stopPropagation()}
    >
      <ExternalLink className="w-3.5 h-3.5" />
      {label}
    </a>
  );
}
