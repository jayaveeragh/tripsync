"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getTrips } from "@/lib/storage";
import { Trip } from "@/lib/types";
import { formatDate, getTripStatusColor } from "@/lib/utils";
import {
  Plane, Map, Hotel, Car, UtensilsCrossed, ShoppingBag,
  Wallet, ArrowRight, Plus, Clock, Users, Globe,
  Sparkles, Star, TrendingUp
} from "lucide-react";

const FEATURES = [
  { icon: Map, title: "Smart Itinerary", desc: "AI-powered day-by-day plans with top attractions", color: "bg-blue-500" },
  { icon: Hotel, title: "Accommodation", desc: "Curated stays from Booking.com, Airbnb & more", color: "bg-purple-500" },
  { icon: Car, title: "Vehicle Rentals", desc: "Compare cars, bikes & local transport options", color: "bg-green-500" },
  { icon: UtensilsCrossed, title: "Food Guide", desc: "Best restaurants & street food from TripAdvisor", color: "bg-orange-500" },
  { icon: ShoppingBag, title: "Shopping Spots", desc: "Markets, malls & unique local finds", color: "bg-pink-500" },
  { icon: Wallet, title: "Expense Tracker", desc: "Track & split costs with travel companions", color: "bg-teal-500" },
];

const DESTINATIONS = [
  { name: "Bali, Indonesia", emoji: "🌴", trips: "2.4k" },
  { name: "Paris, France", emoji: "🗼", trips: "3.1k" },
  { name: "Tokyo, Japan", emoji: "🗾", trips: "2.8k" },
  { name: "New York, USA", emoji: "🗽", trips: "2.2k" },
  { name: "Dubai, UAE", emoji: "🌆", trips: "1.9k" },
  { name: "Rome, Italy", emoji: "🏛️", trips: "2.6k" },
];

export default function HomePage() {
  const [trips, setTrips] = useState<Trip[]>([]);

  useEffect(() => {
    setTrips(getTrips().slice(0, 3));
  }, []);

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-teal-500 rounded-lg flex items-center justify-center">
                <Plane className="w-4 h-4 text-white" strokeWidth={2.5} />
              </div>
              <span className="text-xl font-bold text-slate-900">TripSync</span>
            </div>
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/trips" className="text-slate-600 hover:text-slate-900 text-sm font-medium transition-colors">
                My Trips
              </Link>
              <Link
                href="/create"
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors flex items-center gap-2"
              >
                <Plus className="w-4 h-4" />
                New Trip
              </Link>
            </nav>
            <Link href="/create" className="md:hidden bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm font-medium">
              + New Trip
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="hero-gradient text-white py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 bg-black/10" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-white/5 rounded-full blur-3xl" />
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-sm border border-white/20 px-3 py-1.5 rounded-full text-sm mb-6">
              <Sparkles className="w-4 h-4" />
              AI-Powered Travel Planning
            </div>
            <h1 className="text-5xl sm:text-6xl font-extrabold mb-6 leading-tight">
              Plan Your Dream Trip <br />
              <span className="text-yellow-300">Effortlessly</span>
            </h1>
            <p className="text-xl text-blue-100 mb-8 leading-relaxed">
              TripSync uses AI to craft perfect itineraries, find the best stays,
              restaurants, and activities — then helps you track every expense.
            </p>
            <div className="flex flex-col sm:flex-row gap-4">
              <Link
                href="/create"
                className="inline-flex items-center justify-center gap-2 bg-white text-blue-700 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5"
              >
                Start Planning
                <ArrowRight className="w-5 h-5" />
              </Link>
              <Link
                href="/trips"
                className="inline-flex items-center justify-center gap-2 bg-white/15 border border-white/30 text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-white/20 transition-all"
              >
                View My Trips
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Bar */}
      <section className="bg-white border-b border-slate-100 py-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-around flex-wrap gap-4">
            {[
              { icon: Globe, label: "Countries", value: "195+" },
              { icon: Star, label: "AI Itineraries", value: "10k+" },
              { icon: Users, label: "Happy Travelers", value: "50k+" },
              { icon: TrendingUp, label: "Trips Planned", value: "100k+" },
            ].map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-50 rounded-lg flex items-center justify-center">
                  <Icon className="w-4 h-4 text-blue-600" />
                </div>
                <div>
                  <div className="font-bold text-slate-900">{value}</div>
                  <div className="text-xs text-slate-500">{label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Recent Trips */}
      {trips.length > 0 && (
        <section className="py-12 px-4 sm:px-6 lg:px-8 bg-slate-50">
          <div className="max-w-7xl mx-auto">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-2xl font-bold text-slate-900">Recent Trips</h2>
              <Link href="/trips" className="text-blue-600 hover:text-blue-700 text-sm font-medium flex items-center gap-1">
                View all <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {trips.map((trip) => (
                <Link key={trip.id} href={`/trip/${trip.id}`}>
                  <div className="bg-white rounded-xl border border-slate-200 p-5 card-hover cursor-pointer">
                    <div className="flex items-start justify-between mb-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-teal-500 rounded-xl flex items-center justify-center">
                        <Plane className="w-5 h-5 text-white" />
                      </div>
                      <span className={`text-xs font-medium px-2 py-1 rounded-full border ${getTripStatusColor(trip.status)}`}>
                        {trip.status}
                      </span>
                    </div>
                    <h3 className="font-semibold text-slate-900 mb-1">{trip.name}</h3>
                    <p className="text-sm text-slate-500 mb-3">{trip.destinations.join(" → ")}</p>
                    <div className="flex items-center gap-4 text-xs text-slate-400">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {trip.numberOfDays} days
                      </span>
                      <span className="flex items-center gap-1">
                        <Users className="w-3 h-3" />
                        {trip.travelers.length} traveler{trip.travelers.length !== 1 ? "s" : ""}
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Features */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-slate-900 mb-4">Everything You Need for the Perfect Trip</h2>
            <p className="text-slate-500 max-w-2xl mx-auto">
              From planning to execution — TripSync covers every aspect of your travel experience
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map(({ icon: Icon, title, desc, color }) => (
              <div key={title} className="p-6 rounded-xl border border-slate-100 hover:border-blue-200 hover:shadow-md transition-all group">
                <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">{title}</h3>
                <p className="text-sm text-slate-500">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Destinations */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-slate-50">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-slate-900 mb-2 text-center">Popular Destinations</h2>
          <p className="text-slate-500 text-center mb-10">Join thousands of travelers exploring these top picks</p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {DESTINATIONS.map(({ name, emoji, trips: t }) => (
              <Link
                key={name}
                href={`/create?destination=${encodeURIComponent(name)}`}
                className="bg-white rounded-xl p-4 text-center card-hover border border-slate-200 group"
              >
                <div className="text-3xl mb-2 group-hover:scale-110 transition-transform inline-block">{emoji}</div>
                <div className="text-sm font-medium text-slate-700">{name.split(",")[0]}</div>
                <div className="text-xs text-slate-400 mt-1">{t} trips</div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 to-teal-600">
        <div className="max-w-3xl mx-auto text-center text-white">
          <h2 className="text-3xl font-bold mb-4">Ready to Explore the World?</h2>
          <p className="text-blue-100 mb-8 text-lg">
            Let AI handle the planning while you focus on making memories.
          </p>
          <Link
            href="/create"
            className="inline-flex items-center gap-2 bg-white text-blue-700 px-8 py-4 rounded-xl font-semibold text-lg hover:bg-blue-50 transition-all shadow-lg hover:shadow-xl"
          >
            <Plus className="w-5 h-5" />
            Create Your Trip
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-8 px-4 text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-teal-500 rounded flex items-center justify-center">
            <Plane className="w-3 h-3 text-white" />
          </div>
          <span className="text-white font-semibold">TripSync</span>
        </div>
        <p className="text-sm">© 2025 TripSync. Smart Travel Planning Powered by AI.</p>
      </footer>
    </div>
  );
}
