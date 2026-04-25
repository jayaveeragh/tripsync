"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getTrips, deleteTrip } from "@/lib/storage";
import { Trip } from "@/lib/types";
import { formatDate, getTripStatusColor } from "@/lib/utils";
import {
  Plane, Plus, MapPin, Clock, Users, Trash2,
  ArrowLeft, Search, Filter
} from "lucide-react";

export default function TripsPage() {
  const [trips, setTrips] = useState<Trip[]>([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState<"all" | "planning" | "active" | "completed">("all");

  useEffect(() => {
    setTrips(getTrips());
  }, []);

  const handleDelete = (e: React.MouseEvent, tripId: string) => {
    e.preventDefault();
    if (confirm("Delete this trip? This cannot be undone.")) {
      deleteTrip(tripId);
      setTrips(getTrips());
    }
  };

  const filtered = trips
    .filter((t) => filter === "all" || t.status === filter)
    .filter((t) =>
      search === "" ||
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.destinations.some((d) => d.toLowerCase().includes(search.toLowerCase()))
    );

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Link href="/" className="text-slate-400 hover:text-slate-600 transition-colors">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 bg-gradient-to-br from-blue-600 to-teal-500 rounded-lg flex items-center justify-center">
                  <Plane className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="font-bold text-slate-900">TripSync</span>
              </div>
            </div>
            <Link
              href="/create"
              className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Plus className="w-4 h-4" />
              New Trip
            </Link>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Title & Search */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-1">My Trips</h1>
          <p className="text-slate-500">{trips.length} trip{trips.length !== 1 ? "s" : ""} planned</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search trips..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div className="flex gap-2">
            {(["all", "planning", "active", "completed"] as const).map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-lg text-sm font-medium capitalize transition-colors ${
                  filter === f
                    ? "bg-blue-600 text-white"
                    : "bg-white border border-slate-200 text-slate-600 hover:border-blue-300"
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Trips Grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-20">
            <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Plane className="w-10 h-10 text-slate-300" />
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">No trips found</h3>
            <p className="text-slate-500 mb-6">
              {trips.length === 0 ? "Start planning your first adventure!" : "Try adjusting your search or filters."}
            </p>
            <Link
              href="/create"
              className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Create a Trip
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((trip) => (
              <Link key={trip.id} href={`/trip/${trip.id}`}>
                <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden card-hover group">
                  {/* Cover */}
                  <div className="h-36 bg-gradient-to-br from-blue-500 via-teal-500 to-green-500 relative">
                    <div className="absolute inset-0 bg-black/20" />
                    <div className="absolute bottom-3 left-4 right-4">
                      <h3 className="font-bold text-white text-lg leading-tight truncate">{trip.name}</h3>
                      <p className="text-blue-100 text-sm truncate flex items-center gap-1 mt-0.5">
                        <MapPin className="w-3 h-3 flex-shrink-0" />
                        {trip.destinations.join(" → ")}
                      </p>
                    </div>
                    <div className="absolute top-3 right-3">
                      <span className={`text-xs font-medium px-2 py-1 rounded-full border ${getTripStatusColor(trip.status)}`}>
                        {trip.status}
                      </span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    <div className="flex items-center justify-between text-sm text-slate-500 mb-3">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {formatDate(trip.startDate)}
                      </span>
                      <span className="font-medium text-slate-700">{trip.numberOfDays}d</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-sm text-slate-500">
                        <Users className="w-3.5 h-3.5" />
                        <span>{trip.travelers.length} traveler{trip.travelers.length !== 1 ? "s" : ""}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="text-xs text-slate-400">{trip.source} →</span>
                        <button
                          onClick={(e) => handleDelete(e, trip.id)}
                          className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded transition-colors opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
