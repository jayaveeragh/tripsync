"use client";

import { useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import { v4 as uuidv4 } from "uuid";
import { saveTrip } from "@/lib/storage";
import { Trip, Traveler } from "@/lib/types";
import { CURRENCIES, addDays } from "@/lib/utils";
import {
  Plane, ArrowLeft, ArrowRight, Plus, X, Check,
  MapPin, Calendar, Users, DollarSign, Globe
} from "lucide-react";

const COUNTRIES = [
  "Afghanistan", "Albania", "Algeria", "Argentina", "Australia", "Austria",
  "Bahrain", "Bangladesh", "Belgium", "Brazil", "Cambodia", "Canada",
  "Chile", "China", "Colombia", "Croatia", "Czech Republic", "Denmark",
  "Egypt", "Ethiopia", "Finland", "France", "Germany", "Ghana", "Greece",
  "Hungary", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel",
  "Italy", "Japan", "Jordan", "Kenya", "Kuwait", "Malaysia", "Mexico",
  "Morocco", "Myanmar", "Nepal", "Netherlands", "New Zealand", "Nigeria",
  "Norway", "Pakistan", "Peru", "Philippines", "Poland", "Portugal",
  "Qatar", "Romania", "Russia", "Saudi Arabia", "Singapore", "South Africa",
  "South Korea", "Spain", "Sri Lanka", "Sweden", "Switzerland", "Taiwan",
  "Tanzania", "Thailand", "Turkey", "UAE", "UK", "Ukraine", "USA",
  "Venezuela", "Vietnam", "Zimbabwe"
];

const POPULAR_PLACES = [
  "Bali, Indonesia", "Paris, France", "Tokyo, Japan", "New York, USA",
  "Dubai, UAE", "Rome, Italy", "Barcelona, Spain", "Bangkok, Thailand",
  "Sydney, Australia", "Singapore", "Amsterdam, Netherlands", "Istanbul, Turkey",
  "Santorini, Greece", "Maldives", "London, UK", "Phuket, Thailand",
  "Prague, Czech Republic", "Kyoto, Japan", "Venice, Italy", "Lisbon, Portugal"
];

function CreateTripContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefilledDest = searchParams.get("destination") || "";

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [source, setSource] = useState("");
  const [destinations, setDestinations] = useState<string[]>(prefilledDest ? [prefilledDest] : []);
  const [destInput, setDestInput] = useState("");
  const [startDate, setStartDate] = useState("");
  const [numberOfDays, setNumberOfDays] = useState(5);
  const [travelers, setTravelers] = useState<Traveler[]>([{ id: uuidv4(), name: "Me" }]);
  const [travelerInput, setTravelerInput] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [totalBudget, setTotalBudget] = useState("");
  const [status, setStatus] = useState<"planning" | "active">("planning");
  const [sourceInput, setSourceInput] = useState("");
  const [showSourceSuggestions, setShowSourceSuggestions] = useState(false);
  const [showDestSuggestions, setShowDestSuggestions] = useState(false);

  const sourceSuggestions = COUNTRIES.filter((c) =>
    c.toLowerCase().includes(sourceInput.toLowerCase()) && sourceInput.length > 0
  ).slice(0, 5);

  const destSuggestions = [
    ...POPULAR_PLACES.filter((p) =>
      p.toLowerCase().includes(destInput.toLowerCase()) && destInput.length > 0
    ),
    ...COUNTRIES.filter((c) =>
      c.toLowerCase().includes(destInput.toLowerCase()) && destInput.length > 0
    )
  ].slice(0, 6);

  const addDestination = (dest: string) => {
    const trimmed = dest.trim();
    if (trimmed && !destinations.includes(trimmed)) {
      setDestinations([...destinations, trimmed]);
    }
    setDestInput("");
    setShowDestSuggestions(false);
  };

  const removeDestination = (dest: string) => {
    setDestinations(destinations.filter((d) => d !== dest));
  };

  const addTraveler = () => {
    const trimmed = travelerInput.trim();
    if (trimmed && !travelers.find((t) => t.name === trimmed)) {
      setTravelers([...travelers, { id: uuidv4(), name: trimmed }]);
      setTravelerInput("");
    }
  };

  const removeTraveler = (id: string) => {
    if (travelers.length > 1) {
      setTravelers(travelers.filter((t) => t.id !== id));
    }
  };

  const endDate = startDate ? addDays(startDate, numberOfDays - 1) : "";
  const isStep1Valid = source && destinations.length > 0;
  const isStep2Valid = startDate && numberOfDays > 0;
  const isStep3Valid = travelers.length > 0 && name;

  const handleSubmit = async () => {
    setLoading(true);
    const tripId = uuidv4();
    const trip: Trip = {
      id: tripId,
      name: name || `${destinations[0]} Adventure`,
      source,
      destinations,
      startDate,
      endDate,
      numberOfDays,
      travelers,
      status,
      currency,
      totalBudget: totalBudget ? parseFloat(totalBudget) : undefined,
      createdAt: new Date().toISOString(),
    };
    saveTrip(trip);
    setLoading(false);
    router.push(`/trip/${tripId}`);
  };

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <Link href="/" className="text-slate-400 hover:text-slate-600">
                <ArrowLeft className="w-5 h-5" />
              </Link>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 bg-gradient-to-br from-blue-600 to-teal-500 rounded-lg flex items-center justify-center">
                  <Plane className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="font-bold text-slate-900">TripSync</span>
              </div>
            </div>
            <div className="text-sm text-slate-500">Step {step} of 3</div>
          </div>
        </div>
      </header>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
        {/* Progress */}
        <div className="flex items-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                s < step ? "bg-green-500 text-white" :
                s === step ? "bg-blue-600 text-white" :
                "bg-slate-200 text-slate-500"
              }`}>
                {s < step ? <Check className="w-4 h-4" /> : s}
              </div>
              <span className={`text-sm hidden sm:block ${s === step ? "font-medium text-slate-900" : "text-slate-400"}`}>
                {s === 1 ? "Destination" : s === 2 ? "Schedule" : "Details"}
              </span>
              {s < 3 && <div className={`flex-1 h-0.5 w-12 ${s < step ? "bg-green-500" : "bg-slate-200"}`} />}
            </div>
          ))}
        </div>

        {/* Step 1: Destination */}
        {step === 1 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 animate-fade-in">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Where are you going?</h2>
              <p className="text-slate-500">Tell us your starting point and destinations</p>
            </div>

            {/* Source */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                <Globe className="w-4 h-4 inline mr-1.5" />
                Traveling from (Source)
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="e.g. New York, USA"
                  value={sourceInput}
                  onChange={(e) => {
                    setSourceInput(e.target.value);
                    setSource(e.target.value);
                    setShowSourceSuggestions(true);
                  }}
                  onBlur={() => setTimeout(() => setShowSourceSuggestions(false), 200)}
                  className="w-full pl-10 pr-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {showSourceSuggestions && sourceSuggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-50">
                    {sourceSuggestions.map((s) => (
                      <button
                        key={s}
                        className="w-full text-left px-4 py-2.5 text-sm hover:bg-slate-50 first:rounded-t-xl last:rounded-b-xl"
                        onMouseDown={() => { setSource(s); setSourceInput(s); setShowSourceSuggestions(false); }}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Destinations */}
            <div className="mb-6">
              <label className="block text-sm font-medium text-slate-700 mb-2">
                <MapPin className="w-4 h-4 inline mr-1.5" />
                Destinations (add multiple)
              </label>
              {destinations.length > 0 && (
                <div className="flex flex-wrap gap-2 mb-3">
                  {destinations.map((dest) => (
                    <span key={dest} className="inline-flex items-center gap-1.5 bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1.5 rounded-full text-sm">
                      {dest}
                      <button onClick={() => removeDestination(dest)} className="text-blue-400 hover:text-blue-600">
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search country or city, press Enter to add"
                  value={destInput}
                  onChange={(e) => { setDestInput(e.target.value); setShowDestSuggestions(true); }}
                  onKeyDown={(e) => { if (e.key === "Enter" && destInput.trim()) addDestination(destInput); }}
                  onBlur={() => setTimeout(() => setShowDestSuggestions(false), 200)}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {showDestSuggestions && destSuggestions.length > 0 && (
                  <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-xl shadow-lg z-50">
                    {destSuggestions.map((s) => (
                      <button
                        key={s}
                        className="w-full text-left px-4 py-2.5 text-sm hover:bg-slate-50 first:rounded-t-xl last:rounded-b-xl"
                        onMouseDown={() => addDestination(s)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}
              </div>
              {/* Popular picks */}
              <div className="mt-3">
                <p className="text-xs text-slate-400 mb-2">Popular picks:</p>
                <div className="flex flex-wrap gap-1.5">
                  {POPULAR_PLACES.slice(0, 8).filter((p) => !destinations.includes(p)).map((p) => (
                    <button
                      key={p}
                      onClick={() => addDestination(p)}
                      className="text-xs px-2.5 py-1 bg-slate-100 hover:bg-blue-50 hover:text-blue-700 text-slate-600 rounded-full transition-colors"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              onClick={() => setStep(2)}
              disabled={!isStep1Valid}
              className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
            >
              Continue <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* Step 2: Schedule */}
        {step === 2 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 animate-fade-in">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">When are you traveling?</h2>
              <p className="text-slate-500">Set your travel dates and duration</p>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  <Calendar className="w-4 h-4 inline mr-1.5" />
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  min={new Date().toISOString().split("T")[0]}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Number of Days: <span className="text-blue-600 font-bold">{numberOfDays}</span>
                </label>
                <input
                  type="range"
                  min={1}
                  max={30}
                  value={numberOfDays}
                  onChange={(e) => setNumberOfDays(parseInt(e.target.value))}
                  className="w-full accent-blue-600"
                />
                <div className="flex justify-between text-xs text-slate-400 mt-1">
                  <span>1 day</span><span>30 days</span>
                </div>
              </div>

              {startDate && (
                <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-slate-500">Start</span>
                      <div className="font-semibold text-slate-900">{new Date(startDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" })}</div>
                    </div>
                    <div>
                      <span className="text-slate-500">End</span>
                      <div className="font-semibold text-slate-900">{endDate ? new Date(endDate).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" }) : "—"}</div>
                    </div>
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Trip Status</label>
                <div className="flex gap-3">
                  {(["planning", "active"] as const).map((s) => (
                    <button
                      key={s}
                      onClick={() => setStatus(s)}
                      className={`flex-1 py-2.5 px-4 rounded-xl text-sm font-medium capitalize border-2 transition-all ${
                        status === s ? "bg-blue-600 text-white border-blue-600" : "border-slate-200 text-slate-600 hover:border-blue-300"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setStep(1)}
                className="flex-1 bg-slate-100 text-slate-700 py-3 rounded-xl font-semibold hover:bg-slate-200 transition-colors flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button
                onClick={() => setStep(3)}
                disabled={!isStep2Valid}
                className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
              >
                Continue <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {/* Step 3: Travelers & Details */}
        {step === 3 && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 animate-fade-in">
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Trip Details</h2>
              <p className="text-slate-500">Add travelers and finalize your trip</p>
            </div>

            <div className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Trip Name</label>
                <input
                  type="text"
                  placeholder={`${destinations[0]} Adventure`}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  <Users className="w-4 h-4 inline mr-1.5" />
                  Travelers ({travelers.length})
                </label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {travelers.map((t) => (
                    <span key={t.id} className="inline-flex items-center gap-1.5 bg-teal-50 text-teal-700 border border-teal-200 px-3 py-1.5 rounded-full text-sm">
                      {t.name}
                      {travelers.length > 1 && (
                        <button onClick={() => removeTraveler(t.id)} className="text-teal-400 hover:text-teal-600">
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </span>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Add traveler name"
                    value={travelerInput}
                    onChange={(e) => setTravelerInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") addTraveler(); }}
                    className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                  <button
                    onClick={addTraveler}
                    className="px-4 py-2.5 bg-teal-500 text-white rounded-xl hover:bg-teal-600 transition-colors"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">
                    <DollarSign className="w-4 h-4 inline mr-1.5" />
                    Currency
                  </label>
                  <select
                    value={currency}
                    onChange={(e) => setCurrency(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white"
                  >
                    {CURRENCIES.map((c) => (
                      <option key={c.code} value={c.code}>{c.code} – {c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Total Budget (optional)</label>
                  <input
                    type="number"
                    placeholder="e.g. 2000"
                    value={totalBudget}
                    onChange={(e) => setTotalBudget(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setStep(2)}
                className="flex-1 bg-slate-100 text-slate-700 py-3 rounded-xl font-semibold hover:bg-slate-200 transition-colors flex items-center justify-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" /> Back
              </button>
              <button
                onClick={handleSubmit}
                disabled={!isStep3Valid || loading}
                className="flex-1 bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 disabled:opacity-50 transition-colors flex items-center justify-center gap-2"
              >
                {loading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Creating...
                  </span>
                ) : (
                  <><Check className="w-4 h-4" /> Create Trip</>
                )}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function CreateTripPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center">Loading...</div>}>
      <CreateTripContent />
    </Suspense>
  );
}
