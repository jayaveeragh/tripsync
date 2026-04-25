"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { getTripById, getTripData, getExpenses } from "@/lib/storage";
import { Trip } from "@/lib/types";
import { formatDate, formatCurrency, getTripStatusColor } from "@/lib/utils";
import {
  MapPin, Calendar, Users, Clock, DollarSign,
  Map, Hotel, Car, UtensilsCrossed, ShoppingBag, Wallet,
  ArrowRight, Sparkles
} from "lucide-react";

const SECTIONS = [
  { href: "/itinerary", label: "Itinerary", icon: Map, desc: "Day-by-day plans", color: "bg-blue-500" },
  { href: "/stay", label: "Accommodations", icon: Hotel, desc: "Hotels & stays", color: "bg-purple-500" },
  { href: "/wheels", label: "Vehicles", icon: Car, desc: "Rental options", color: "bg-green-500" },
  { href: "/food", label: "Food & Dining", icon: UtensilsCrossed, desc: "Restaurants & cafes", color: "bg-orange-500" },
  { href: "/shop", label: "Shopping", icon: ShoppingBag, desc: "Markets & malls", color: "bg-pink-500" },
  { href: "/expenses", label: "Expenses", icon: Wallet, desc: "Track & split costs", color: "bg-teal-500" },
];

export default function TripOverviewPage() {
  const params = useParams();
  const tripId = params.id as string;
  const [trip, setTrip] = useState<Trip | null>(null);
  const [hasItinerary, setHasItinerary] = useState(false);
  const [totalExpenses, setTotalExpenses] = useState(0);

  useEffect(() => {
    const t = getTripById(tripId);
    setTrip(t);
    const data = getTripData(tripId);
    setHasItinerary(!!(data.itinerary && data.itinerary.length > 0));
    const expenses = getExpenses(tripId);
    setTotalExpenses(expenses.reduce((sum, e) => sum + e.amount, 0));
  }, [tripId]);

  if (!trip) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="w-8 h-8 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  const daysUntil = trip.startDate
    ? Math.ceil((new Date(trip.startDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))
    : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Trip Header Card */}
      <div className="bg-gradient-to-r from-blue-600 via-blue-700 to-teal-600 rounded-2xl p-6 sm:p-8 text-white mb-8 relative overflow-hidden">
        <div className="absolute -top-12 -right-12 w-64 h-64 bg-white/5 rounded-full" />
        <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-white/5 rounded-full" />
        <div className="relative z-10">
          <div className="flex items-start justify-between flex-wrap gap-4 mb-4">
            <div>
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full border bg-white/10 border-white/20 text-white mb-3 inline-block`}>
                {trip.status}
              </span>
              <h1 className="text-3xl font-bold mb-2">{trip.name}</h1>
              <p className="text-blue-100 flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                {trip.source} → {trip.destinations.join(" → ")}
              </p>
            </div>
            {daysUntil > 0 && (
              <div className="bg-white/15 backdrop-blur-sm border border-white/20 rounded-xl p-4 text-center">
                <div className="text-3xl font-bold">{daysUntil}</div>
                <div className="text-blue-100 text-xs">days to go</div>
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {[
              { icon: Calendar, label: "Start Date", value: formatDate(trip.startDate) },
              { icon: Clock, label: "Duration", value: `${trip.numberOfDays} days` },
              { icon: Users, label: "Travelers", value: trip.travelers.map((t) => t.name).join(", ") },
              { icon: DollarSign, label: "Expenses", value: formatCurrency(totalExpenses, trip.currency) },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="bg-white/10 rounded-xl p-3">
                <div className="flex items-center gap-1.5 text-blue-200 text-xs mb-1">
                  <Icon className="w-3 h-3" />
                  {label}
                </div>
                <div className="text-white font-semibold text-sm truncate">{value}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* AI Planning Prompt */}
      {!hasItinerary && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-5 mb-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center flex-shrink-0">
              <Sparkles className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <h3 className="font-semibold text-slate-900">Generate Your AI Itinerary</h3>
              <p className="text-sm text-slate-600">Let AI create a detailed day-by-day plan for your trip</p>
            </div>
          </div>
          <Link
            href={`/trip/${tripId}/itinerary`}
            className="bg-amber-500 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-amber-600 transition-colors flex-shrink-0"
          >
            Generate Now
          </Link>
        </div>
      )}

      {/* Travelers */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 mb-6">
        <h2 className="font-semibold text-slate-900 mb-3 flex items-center gap-2">
          <Users className="w-4 h-4 text-slate-500" />
          Travelers ({trip.travelers.length})
        </h2>
        <div className="flex flex-wrap gap-2">
          {trip.travelers.map((t) => (
            <div key={t.id} className="flex items-center gap-2 bg-slate-50 border border-slate-200 px-3 py-2 rounded-full">
              <div className="w-6 h-6 bg-gradient-to-br from-blue-400 to-teal-400 rounded-full flex items-center justify-center text-white text-xs font-bold">
                {t.name[0].toUpperCase()}
              </div>
              <span className="text-sm font-medium text-slate-700">{t.name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Sections Grid */}
      <h2 className="text-xl font-bold text-slate-900 mb-4">Trip Sections</h2>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {SECTIONS.map(({ href, label, icon: Icon, desc, color }) => (
          <Link key={href} href={`/trip/${tripId}${href}`}>
            <div className="bg-white rounded-2xl border border-slate-200 p-5 card-hover group">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 ${color} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-blue-500 group-hover:translate-x-1 transition-all" />
              </div>
              <h3 className="font-semibold text-slate-900 mb-1">{label}</h3>
              <p className="text-sm text-slate-500">{desc}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
