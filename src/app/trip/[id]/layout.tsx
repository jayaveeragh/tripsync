"use client";

import Link from "next/link";
import { usePathname, useParams } from "next/navigation";
import { getTripById } from "@/lib/storage";
import { useEffect, useState } from "react";
import { Trip } from "@/lib/types";
import {
  Plane, Map, Hotel, Car, UtensilsCrossed,
  ShoppingBag, Wallet, ArrowLeft, ChevronRight
} from "lucide-react";

const NAV_ITEMS = [
  { href: "", label: "Overview", icon: Map },
  { href: "/itinerary", label: "Itinerary", icon: Map },
  { href: "/stay", label: "Stay", icon: Hotel },
  { href: "/wheels", label: "Vehicles", icon: Car },
  { href: "/food", label: "Food", icon: UtensilsCrossed },
  { href: "/shop", label: "Shopping", icon: ShoppingBag },
  { href: "/expenses", label: "Expenses", icon: Wallet },
];

export default function TripLayout({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const pathname = usePathname();
  const tripId = params.id as string;
  const [trip, setTrip] = useState<Trip | null>(null);

  useEffect(() => {
    setTrip(getTripById(tripId));
  }, [tripId]);

  const getActivePath = () => {
    const base = `/trip/${tripId}`;
    if (pathname === base) return "";
    return pathname.replace(base, "");
  };

  const active = getActivePath();

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-3 min-w-0">
              <Link href="/trips" className="text-slate-400 hover:text-slate-600 flex-shrink-0">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div className="flex items-center gap-1.5 min-w-0">
                <div className="w-6 h-6 bg-gradient-to-br from-blue-600 to-teal-500 rounded flex items-center justify-center flex-shrink-0">
                  <Plane className="w-3 h-3 text-white" />
                </div>
                <span className="font-bold text-slate-900 text-sm hidden sm:block">TripSync</span>
                <ChevronRight className="w-4 h-4 text-slate-400 flex-shrink-0" />
                <span className="font-semibold text-slate-700 text-sm truncate">{trip?.name || "Trip"}</span>
              </div>
            </div>
          </div>

          {/* Tab Navigation */}
          <nav className="flex overflow-x-auto scrollbar-hide -mb-px gap-1">
            {NAV_ITEMS.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={`/trip/${tripId}${href}`}
                className={`flex items-center gap-1.5 px-3 py-3 text-xs font-medium border-b-2 whitespace-nowrap transition-all flex-shrink-0 ${
                  active === href
                    ? "border-blue-600 text-blue-600"
                    : "border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300"
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main>{children}</main>
    </div>
  );
}
