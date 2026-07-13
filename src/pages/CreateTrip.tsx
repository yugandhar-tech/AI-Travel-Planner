import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import LoadingScreen from "../components/LoadingScreen";
import { MapPin, Calendar, Users, DollarSign, BedDouble, Plane, Compass, Sparkles, AlertTriangle } from "lucide-react";

const TRIP_TYPES = ["Solo", "Friends", "Family", "Business"];
const ACCOMMODATIONS = ["Hotel", "Hostel", "Resort", "Apartment", "Luxury", "Budget"];
const TRANSPORTATION = ["Flight", "Train", "Bus", "Car"];
const BUDGET_LEVELS = ["Budget", "Moderate", "Luxury"];

const INTEREST_LIST = [
  { id: "Adventure", label: "Adventure" },
  { id: "Nature", label: "Nature" },
  { id: "Food", label: "Food & Gastronomy" },
  { id: "Shopping", label: "Shopping" },
  { id: "Historical Places", label: "Historical Places" },
  { id: "Nightlife", label: "Nightlife" },
  { id: "Photography", label: "Photography" },
  { id: "Wildlife", label: "Wildlife & Safari" },
  { id: "Beaches", label: "Beaches" },
  { id: "Culture", label: "Culture & Art" },
];

export default function CreateTrip() {
  const { state } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);

  // Config Status state
  const [configStatus, setConfigStatus] = useState<{ geminiKeyConfigured: boolean; mongodbConfigured: boolean } | null>(null);

  React.useEffect(() => {
    const fetchStatus = async () => {
      try {
        const res = await fetch("/api/status");
        if (res.ok) {
          const data = await res.json();
          setConfigStatus(data);
        }
      } catch (e) {
        console.warn("Failed to fetch system status config:", e);
      }
    };
    fetchStatus();
  }, []);

  // Form State
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [numberOfTravelers, setNumberOfTravelers] = useState(1);
  const [budget, setBudget] = useState("Moderate");
  const [tripType, setTripType] = useState("Solo");
  const [accommodationPreference, setAccommodationPreference] = useState("Hotel");
  const [transportationPreference, setTransportationPreference] = useState("Flight");
  const [interests, setInterests] = useState<string[]>([]);
  const [additionalNotes, setAdditionalNotes] = useState("");

  const handleInterestToggle = (id: string) => {
    setInterests((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validations
    if (!city.trim() || !country.trim()) {
      showToast("Please enter both city and country", "error");
      return;
    }

    if (!startDate || !endDate) {
      showToast("Please select travel dates", "error");
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (start < today) {
      showToast("Start date cannot be in the past", "error");
      return;
    }

    if (end < start) {
      showToast("End date cannot be before the start date", "error");
      return;
    }

    if (numberOfTravelers <= 0) {
      showToast("Travelers count must be at least 1", "error");
      return;
    }

    setIsLoading(true);

    try {
      const response = await fetch("/api/trip", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${state.token}`,
        },
        body: JSON.stringify({
          destination: `${city.trim()}, ${country.trim()}`,
          country: country.trim(),
          city: city.trim(),
          startDate,
          endDate,
          numberOfTravelers,
          budget,
          tripType,
          accommodationPreference,
          transportationPreference,
          interests,
          additionalNotes: additionalNotes.trim(),
        }),
      });

      const data = await response.json();

      if (response.ok) {
        showToast("AI Travel plan compiled successfully!", "success");
        navigate(`/trip/${data.trip.id}`);
      } else {
        showToast(data.error || "Failed to generate plan. Please try again.", "error");
      }
    } catch (error) {
      console.error("Generate trip error:", error);
      showToast("Connection failed. Please check network and try again.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-slate-50 dark:bg-slate-950 min-h-screen flex items-center justify-center">
        <LoadingScreen />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-12 space-y-10 transition-colors duration-300">
      <div className="border-b border-slate-100 dark:border-slate-800/80 pb-5 text-center sm:text-left">
        <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-100/60 dark:border-indigo-900/60 text-xs font-semibold text-indigo-600 dark:text-indigo-400 mb-3">
          <Sparkles className="w-3.5 h-3.5" />
          Seamless Travel Blueprints
        </div>
        <h1 className="font-sans font-black text-3xl sm:text-4xl text-slate-900 dark:text-white tracking-tight">
          Plan Your Next Adventure
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Provide your preferences, and Gemini AI will curate a complete personalized journey.
        </p>
      </div>

      {/* Fallback Configuration Warning Banner */}
      {configStatus && !configStatus.geminiKeyConfigured && (
        <div className="bg-amber-500/10 border border-amber-500/20 p-5 rounded-3xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="p-2.5 bg-amber-500/10 rounded-xl text-amber-600 dark:text-amber-400 shrink-0">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="space-y-0.5">
              <h4 className="font-sans font-bold text-slate-950 dark:text-white text-sm">
                Local/Offline Fallback Mode Active
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                No active <code className="px-1 bg-slate-100 dark:bg-slate-800 rounded font-mono text-[10px] text-amber-600 dark:text-amber-400">GEMINI_API_KEY</code> detected on the server. Your travel plans will be created instantly using high-fidelity local pre-configured blueprints.
              </p>
            </div>
          </div>
          <div className="text-xs font-semibold text-amber-700 dark:text-amber-400 px-3.5 py-1.5 bg-amber-500/10 rounded-xl whitespace-nowrap">
            No API key in .env
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-6 sm:p-8 rounded-3xl shadow-sm">
        {/* Destination & Travelers Section */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Destination */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm uppercase tracking-wider text-indigo-500 flex items-center gap-2">
              <MapPin className="w-4.5 h-4.5" />
              1. Where are you heading?
            </h3>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="city" className="block text-xs font-semibold text-slate-400 mb-1.5">City</label>
                <input
                  id="city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="e.g. Paris"
                  className="block w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>
              <div>
                <label htmlFor="country" className="block text-xs font-semibold text-slate-400 mb-1.5">Country</label>
                <input
                  id="country"
                  type="text"
                  required
                  value={country}
                  onChange={(e) => setCountry(e.target.value)}
                  placeholder="e.g. France"
                  className="block w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                />
              </div>
            </div>
          </div>

          {/* Timing & Party Size */}
          <div className="space-y-4">
            <h3 className="font-bold text-sm uppercase tracking-wider text-indigo-500 flex items-center gap-2">
              <Calendar className="w-4.5 h-4.5" />
              2. Travel Dates & Party
            </h3>

            <div className="grid grid-cols-3 gap-3">
              <div className="col-span-1">
                <label htmlFor="startDate" className="block text-xs font-semibold text-slate-400 mb-1.5">Start</label>
                <input
                  id="startDate"
                  type="date"
                  required
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="block w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-xs focus:outline-hidden focus:ring-2"
                />
              </div>
              <div className="col-span-1">
                <label htmlFor="endDate" className="block text-xs font-semibold text-slate-400 mb-1.5">End</label>
                <input
                  id="endDate"
                  type="date"
                  required
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="block w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-xs focus:outline-hidden focus:ring-2"
                />
              </div>
              <div className="col-span-1">
                <label htmlFor="travelers" className="block text-xs font-semibold text-slate-400 mb-1.5">Travelers</label>
                <input
                  id="travelers"
                  type="number"
                  min="1"
                  required
                  value={numberOfTravelers}
                  onChange={(e) => setNumberOfTravelers(parseInt(e.target.value, 10) || 1)}
                  className="block w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-xs focus:outline-hidden focus:ring-2"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Preferences Section */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 border-t border-slate-100 dark:border-slate-800/60 pt-6">
          {/* Trip Type */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-slate-500" />
              Trip Type
            </label>
            <select
              value={tripType}
              onChange={(e) => setTripType(e.target.value)}
              className="block w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 text-sm focus:outline-hidden"
            >
              {TRIP_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          {/* Budget */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <DollarSign className="w-4 h-4 text-slate-500" />
              Budget
            </label>
            <select
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="block w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 text-sm focus:outline-hidden"
            >
              {BUDGET_LEVELS.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          {/* Accommodation */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <BedDouble className="w-4 h-4 text-slate-500" />
              Lodging
            </label>
            <select
              value={accommodationPreference}
              onChange={(e) => setAccommodationPreference(e.target.value)}
              className="block w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 text-sm focus:outline-hidden"
            >
              {ACCOMMODATIONS.map((acc) => (
                <option key={acc} value={acc}>{acc}</option>
              ))}
            </select>
          </div>

          {/* Transportation */}
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Plane className="w-4 h-4 text-slate-500" />
              Transit
            </label>
            <select
              value={transportationPreference}
              onChange={(e) => setTransportationPreference(e.target.value)}
              className="block w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 text-sm focus:outline-hidden"
            >
              {TRANSPORTATION.map((trans) => (
                <option key={trans} value={trans}>{trans}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Interests Selector */}
        <div className="space-y-3.5 border-t border-slate-100 dark:border-slate-800/60 pt-6">
          <label className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Compass className="w-4.5 h-4.5 text-indigo-500" />
            3. Select Interests & Preferences
          </label>
          
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {INTEREST_LIST.map((interest) => {
              const isSelected = interests.includes(interest.id);
              return (
                <button
                  key={interest.id}
                  type="button"
                  onClick={() => handleInterestToggle(interest.id)}
                  className={`px-3.5 py-3 rounded-xl text-xs font-semibold text-center border transition-all cursor-pointer select-none ${
                    isSelected
                      ? "bg-indigo-600 border-indigo-600 text-white shadow-md shadow-indigo-600/10 scale-[1.02]"
                      : "bg-slate-50/50 dark:bg-slate-950/50 border-slate-200/80 dark:border-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900"
                  }`}
                >
                  {interest.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Additional Notes */}
        <div className="space-y-2 border-t border-slate-100 dark:border-slate-800/60 pt-6">
          <label htmlFor="notes" className="text-xs font-bold uppercase tracking-wider text-slate-400">
            4. Special Notes & Customs Requests
          </label>
          <textarea
            id="notes"
            rows={3}
            value={additionalNotes}
            onChange={(e) => setAdditionalNotes(e.target.value)}
            placeholder="e.g. Vegetarian restaurants only, visiting with an elderly traveler, prefer walking tours, interested in photography locations..."
            className="block w-full px-4 py-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>

        {/* Generate Button */}
        <div className="flex justify-center sm:justify-end pt-4 border-t border-slate-100 dark:border-slate-800/60">
          <button
            type="submit"
            className="w-full sm:w-auto px-8 py-3.5 rounded-xl text-base font-bold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-600/15 hover:shadow-indigo-600/20 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <Sparkles className="w-5 h-5 fill-white" />
            Generate My Trip
          </button>
        </div>
      </form>
    </div>
  );
}
