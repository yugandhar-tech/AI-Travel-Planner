import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { Trip } from "../types";
import { 
  Compass, Search, Calendar, Users, Heart, Trash2, Copy, Eye, Plus, 
  ArrowUpDown, ChevronLeft, ChevronRight, Loader2, Sparkles, Map,
  AlertTriangle, Globe, Coins, ArrowRight
} from "lucide-react";

// Curated high-quality travel photographs map
const TRIP_IMAGES: Record<string, string> = {
  tokyo: "https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?auto=format&fit=crop&w=600&q=80",
  paris: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80",
  london: "https://images.unsplash.com/photo-1513635269975-59663e0ca1ad?auto=format&fit=crop&w=600&q=80",
  "new york": "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=600&q=80",
  rome: "https://images.unsplash.com/photo-1552832230-c0197dd311b5?auto=format&fit=crop&w=600&q=80",
  sydney: "https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?auto=format&fit=crop&w=600&q=80",
  singapore: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=600&q=80",
  bali: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80",
  dubai: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c?auto=format&fit=crop&w=600&q=80",
  bangkok: "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=600&q=80",
  barcelona: "https://images.unsplash.com/photo-1583422409516-2895a77efedd?auto=format&fit=crop&w=600&q=80",
  hyderabad: "https://images.unsplash.com/photo-1608958416715-db147770bc90?auto=format&fit=crop&w=600&q=80",
  mumbai: "https://images.unsplash.com/photo-1566552881560-0be862a7c445?auto=format&fit=crop&w=600&q=80",
  delhi: "https://images.unsplash.com/photo-1587474260584-136574528ed5?auto=format&fit=crop&w=600&q=80",
  bangalore: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=600&q=80",
  goa: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=600&q=80",
  agra: "https://images.unsplash.com/photo-1564507592333-c60657eea523?auto=format&fit=crop&w=600&q=80",
  jaipur: "https://images.unsplash.com/photo-1477584322813-433845533d3e?auto=format&fit=crop&w=600&q=80",
  chennai: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=600&q=80",
  kolkata: "https://images.unsplash.com/photo-1558431382-27e303142255?auto=format&fit=crop&w=600&q=80",
  kerala: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=600&q=80",
  pune: "https://images.unsplash.com/photo-1601999109332-542b18dbec57?auto=format&fit=crop&w=600&q=80",
  amritsar: "https://images.unsplash.com/photo-1514222134-b57cbb8ce073?auto=format&fit=crop&w=600&q=80",
  varanasi: "https://images.unsplash.com/photo-1561361531-99522c3a1211?auto=format&fit=crop&w=600&q=80",
  india: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=600&q=80",
  japan: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80",
  italy: "https://images.unsplash.com/photo-1529260830199-42c24126f198?auto=format&fit=crop&w=600&q=80",
  france: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80",
  germany: "https://images.unsplash.com/photo-1467269204594-9661b134dd2b?auto=format&fit=crop&w=600&q=80",
  spain: "https://images.unsplash.com/photo-1543783207-ec64e4d95325?auto=format&fit=crop&w=600&q=80",
  canada: "https://images.unsplash.com/photo-1507608869274-d3177c8bb4c7?auto=format&fit=crop&w=600&q=80",
  switzerland: "https://images.unsplash.com/photo-1530122037265-a5f1f91d3b99?auto=format&fit=crop&w=600&q=80",
  usa: "https://images.unsplash.com/photo-1485738422979-f5c462d49f74?auto=format&fit=crop&w=600&q=80",
  uk: "https://images.unsplash.com/photo-1513635269975-59663e0ca1ad?auto=format&fit=crop&w=600&q=80",
  egypt: "https://images.unsplash.com/photo-1539650116574-8efeb43e2750?auto=format&fit=crop&w=600&q=80",
  greece: "https://images.unsplash.com/photo-1533105079780-92b9be482077?auto=format&fit=crop&w=600&q=80",
  iceland: "https://images.unsplash.com/photo-1517581177682-a085bb7ffb15?auto=format&fit=crop&w=600&q=80",
  mexico: "https://images.unsplash.com/photo-1512813583145-baaa340ef29f?auto=format&fit=crop&w=600&q=80",
  brazil: "https://images.unsplash.com/photo-1483728642387-6c3bdd6c93e5?auto=format&fit=crop&w=600&q=80",
  thailand: "https://images.unsplash.com/photo-1508009603885-50cf7c579365?auto=format&fit=crop&w=600&q=80",
  vietnam: "https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=600&q=80",
  turkey: "https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?auto=format&fit=crop&w=600&q=80",
  indonesia: "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80",
  "new zealand": "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?auto=format&fit=crop&w=600&q=80",
  netherlands: "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=600&q=80",
  austria: "https://images.unsplash.com/photo-1516550893923-42d28e5677af?auto=format&fit=crop&w=600&q=80",
};

export function getTripImage(city: string, country?: string): string {
  const normCity = city ? city.toLowerCase().trim() : "";
  const normCountry = country ? country.toLowerCase().trim() : "";

  if (normCity && TRIP_IMAGES[normCity]) {
    return TRIP_IMAGES[normCity];
  }

  const countryMap: Record<string, string> = {
    "united states": "usa",
    "united states of america": "usa",
    "united kingdom": "uk",
    "great britain": "uk",
    "england": "uk",
    "indian": "india",
  };

  const resolvedCountry = countryMap[normCountry] || normCountry;
  if (resolvedCountry && TRIP_IMAGES[resolvedCountry]) {
    return TRIP_IMAGES[resolvedCountry];
  }

  const query = encodeURIComponent(`${normCity || normCountry || "travel"}`);
  return `https://images.unsplash.com/featured/600x400/?${query},travel,landmark`;
}

// Exchange Rates relative to 1 USD
const CURRENCY_RATES: Record<string, number> = {
  USD: 1.0,
  EUR: 0.92,
  INR: 83.5,
  GBP: 0.79,
  JPY: 158.2,
  AUD: 1.51,
  CAD: 1.37,
};

export default function Dashboard() {
  const { state } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [trips, setTrips] = useState<Trip[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Deletion Modal state (prevents iframe sandbox confirm() freeze)
  const [tripToDelete, setTripToDelete] = useState<string | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Interactive Currency Tool state
  const [convertAmount, setConvertAmount] = useState<string>("100");
  const [fromCurrency, setFromCurrency] = useState<string>("USD");
  const [toCurrency, setToCurrency] = useState<string>("EUR");
  const [convertedResult, setConvertedResult] = useState<string>("");

  // Filter & Search & Sort states
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [favoriteOnly, setFavoriteOnly] = useState<boolean | undefined>(undefined);
  const [sortBy, setSortBy] = useState<"createdAt" | "viewedAt" | "startDate">("createdAt");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Pagination state
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const limit = 6;

  // Config Status state
  const [configStatus, setConfigStatus] = useState<{ geminiKeyConfigured: boolean; mongodbConfigured: boolean } | null>(null);

  useEffect(() => {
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

  // Simple, elegant custom debounce
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // reset to page 1 on search change
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [search]);

  // Simple, elegant currency conversion hook
  useEffect(() => {
    const amt = parseFloat(convertAmount);
    if (isNaN(amt) || amt <= 0) {
      setConvertedResult("0.00");
      return;
    }
    const usdAmount = amt / (CURRENCY_RATES[fromCurrency] || 1);
    const converted = usdAmount * (CURRENCY_RATES[toCurrency] || 1);
    setConvertedResult(converted.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  }, [convertAmount, fromCurrency, toCurrency]);

  const fetchTrips = async () => {
    setIsLoading(true);
    try {
      const favParam = favoriteOnly !== undefined ? `&isFavorite=${favoriteOnly}` : "";
      const searchParam = debouncedSearch ? `&search=${encodeURIComponent(debouncedSearch)}` : "";
      
      const response = await fetch(
        `/api/trip?page=${page}&limit=${limit}&sortBy=${sortBy}&sortOrder=${sortOrder}${favParam}${searchParam}`,
        {
          headers: {
            Authorization: `Bearer ${state.token}`,
          },
        }
      );

      const data = await response.json();
      if (response.ok) {
        setTrips(data.trips);
        setTotalPages(data.pagination.totalPages || 1);
      } else {
        showToast(data.error || "Failed to load trips", "error");
      }
    } catch (error) {
      console.error("Fetch trips error:", error);
      showToast("Could not retrieve trips from database", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, [page, favoriteOnly, sortBy, sortOrder, debouncedSearch]);

  // Handle Search on Enter or Button Click (optional fast-path)
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setDebouncedSearch(search);
    setPage(1);
  };

  // Toggle favorite status
  const handleToggleFavorite = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    e.preventDefault();
    try {
      const response = await fetch(`/api/trip/${id}/favorite`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${state.token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        showToast(data.message, "success");
        // Update local state
        setTrips((prev) =>
          prev.map((t) => (t.id === id ? { ...t, isFavorite: data.trip.isFavorite } : t))
        );
      } else {
        showToast(data.error || "Could not save favorite", "error");
      }
    } catch (error) {
      console.error("Favorite toggle error:", error);
      showToast("Network error favoriting trip", "error");
    }
  };

  // Duplicate trip
  const handleDuplicate = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    e.preventDefault();
    try {
      const response = await fetch(`/api/trip/${id}/duplicate`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${state.token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        showToast(data.message, "success");
        // Refresh
        fetchTrips();
      } else {
        showToast(data.error || "Could not duplicate trip", "error");
      }
    } catch (error) {
      console.error("Duplicate error:", error);
      showToast("Network error duplicating trip", "error");
    }
  };

  // Safe custom modal delete triggers
  const handleDelete = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    e.preventDefault();
    setTripToDelete(id);
  };

  const executeDelete = async () => {
    if (!tripToDelete) return;
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/trip/${tripToDelete}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${state.token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        showToast(data.message || "Trip deleted successfully", "success");
        setTripToDelete(null);
        fetchTrips();
      } else {
        showToast(data.error || "Could not delete trip", "error");
      }
    } catch (error) {
      console.error("Delete error:", error);
      showToast("Network error deleting trip", "error");
    } finally {
      setIsDeleting(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10 transition-colors duration-300">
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
                No active <code className="px-1 bg-slate-100 dark:bg-slate-800 rounded font-mono text-[10px] text-amber-600 dark:text-amber-400">GEMINI_API_KEY</code> detected on the server. Trips will compile seamlessly using high-fidelity, hand-crafted local blueprints.
              </p>
            </div>
          </div>
          <div className="text-xs font-semibold text-amber-700 dark:text-amber-400 px-3.5 py-1.5 bg-amber-500/10 rounded-xl">
            API key missing in .env
          </div>
        </div>
      )}

      {/* Welcome Card banner */}
      <div className="bg-gradient-to-r from-indigo-600 via-indigo-700 to-violet-700 rounded-3xl p-6 sm:p-10 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 bg-grid-white/5 pointer-events-none" />
        <div className="space-y-2 relative z-10 text-center sm:text-left">
          <h1 className="font-sans font-black text-3xl sm:text-4xl tracking-tight leading-tight">
            Welcome, {state.user?.name}!
          </h1>
          <p className="text-sm text-indigo-100 max-w-md">
            Explore your pre-configured journeys, map out hidden sights, or spin up a new custom AI-generated travel blueprint.
          </p>
        </div>
        <Link
          to="/create-trip"
          className="w-full sm:w-auto px-6 py-3.5 bg-white text-indigo-700 hover:bg-indigo-50 font-bold text-sm rounded-xl text-center shadow-md shadow-indigo-900/10 flex items-center justify-center gap-2 transition-transform active:scale-98 relative z-10 shrink-0 cursor-pointer"
        >
          <Plus className="w-5 h-5" />
          Plan New Journey
        </Link>
      </div>

      {/* Dynamic Statistics and Interactive Currency Dashboard */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Stat 1 */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-5 flex items-center gap-4 shadow-xs">
          <div className="p-3.5 bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 rounded-2xl shrink-0">
            <Globe className="w-5.5 h-5.5" />
          </div>
          <div>
            <div className="text-2xl font-sans font-black text-slate-800 dark:text-white leading-none">
              {trips.length}
            </div>
            <div className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mt-1.5">
              Total Journeys
            </div>
          </div>
        </div>

        {/* Stat 2 */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-5 flex items-center gap-4 shadow-xs">
          <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-2xl shrink-0">
            <Heart className="w-5.5 h-5.5 fill-current animate-pulse" />
          </div>
          <div>
            <div className="text-2xl font-sans font-black text-slate-800 dark:text-white leading-none">
              {trips.filter((t) => t.isFavorite).length}
            </div>
            <div className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mt-1.5">
              Saved Favorites
            </div>
          </div>
        </div>

        {/* Stat 3 */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-5 flex items-center gap-4 shadow-xs">
          <div className="p-3.5 bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 rounded-2xl shrink-0">
            <Map className="w-5.5 h-5.5" />
          </div>
          <div>
            <div className="text-2xl font-sans font-black text-slate-800 dark:text-white leading-none">
              {Array.from(new Set(trips.map((t) => t.city.toLowerCase().trim()))).length}
            </div>
            <div className="text-xs text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mt-1.5">
              Cities Mapped
            </div>
          </div>
        </div>

        {/* Interactive Currency Converter Panel */}
        <div className="bg-gradient-to-br from-indigo-50/50 via-white to-sky-50/20 dark:from-slate-900/40 dark:via-slate-950 dark:to-slate-900/20 border border-indigo-100/60 dark:border-indigo-950/40 rounded-3xl p-4 shadow-xs flex flex-col justify-between space-y-2.5">
          <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800/60 pb-1.5">
            <div className="flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-indigo-500" />
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-slate-700 dark:text-slate-300">
                Rate Converter
              </span>
            </div>
            <span className="text-[9px] bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold px-1.5 py-0.5 rounded-full">
              Live Rate
            </span>
          </div>

          <div className="grid grid-cols-3 gap-1 items-center">
            <input
              type="number"
              value={convertAmount}
              onChange={(e) => setConvertAmount(e.target.value)}
              className="col-span-1 w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2 py-0.5 text-xs font-semibold focus:outline-hidden text-slate-900 dark:text-white"
              placeholder="Amt"
            />
            <select
              value={fromCurrency}
              onChange={(e) => setFromCurrency(e.target.value)}
              className="bg-transparent text-[10px] font-bold border border-slate-200 dark:border-slate-800 rounded-lg px-1 py-0.5 focus:outline-hidden text-slate-700 dark:text-slate-300"
            >
              {Object.keys(CURRENCY_RATES).map((cur) => (
                <option key={cur} value={cur}>{cur}</option>
              ))}
            </select>
            <select
              value={toCurrency}
              onChange={(e) => setToCurrency(e.target.value)}
              className="bg-transparent text-[10px] font-bold border border-slate-200 dark:border-slate-800 rounded-lg px-1 py-0.5 focus:outline-hidden text-slate-700 dark:text-slate-300"
            >
              {Object.keys(CURRENCY_RATES).map((cur) => (
                <option key={cur} value={cur}>{cur}</option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between bg-indigo-50/40 dark:bg-indigo-950/20 rounded-xl px-2.5 py-1.5 border border-indigo-100/40 dark:border-indigo-950/25">
            <span className="text-[9px] text-slate-400 dark:text-slate-500 font-extrabold tracking-wider uppercase">
              Result:
            </span>
            <span className="text-xs font-sans font-black text-indigo-600 dark:text-indigo-400 flex items-center gap-1">
              {convertedResult} {toCurrency}
            </span>
          </div>
        </div>
      </div>

      {/* Filtering, Search & Sorting Panel */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-5 rounded-2xl shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
        {/* Search Input Form */}
        <form onSubmit={handleSearchSubmit} className="relative w-full md:max-w-sm flex items-center gap-2">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400 pointer-events-none">
              <Search className="w-4.5 h-4.5" />
            </div>
            <input
              type="text"
              placeholder="Search by city or country..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="block w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-hidden"
            />
          </div>
          <button type="submit" className="px-4 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 cursor-pointer transition-colors">
            Search
          </button>
        </form>

        {/* Filters and Sorting selectors */}
        <div className="flex flex-wrap items-center gap-3.5 w-full md:w-auto justify-end">
          {/* Favorite filter toggle */}
          <div className="flex items-center gap-1 border border-slate-200 dark:border-slate-800 rounded-xl p-1 bg-slate-50/50 dark:bg-slate-950/40">
            <button
              onClick={() => { setFavoriteOnly(undefined); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                favoriteOnly === undefined
                  ? "bg-white dark:bg-slate-800 text-slate-900 dark:text-white shadow-xs"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-700"
              }`}
            >
              All
            </button>
            <button
              onClick={() => { setFavoriteOnly(true); setPage(1); }}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 cursor-pointer ${
                favoriteOnly === true
                  ? "bg-white dark:bg-slate-800 text-indigo-600 dark:text-indigo-400 shadow-xs"
                  : "text-slate-500 dark:text-slate-400 hover:text-slate-700"
              }`}
            >
              <Heart className="w-3.5 h-3.5 fill-current" />
              Favorites
            </button>
          </div>

          {/* Sort By selector */}
          <div className="flex items-center gap-2">
            <ArrowUpDown className="w-4 h-4 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => { setSortBy(e.target.value as any); setPage(1); }}
              className="text-xs font-bold bg-transparent text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 rounded-xl px-3 py-2 focus:outline-hidden"
            >
              <option value="createdAt">Date Created</option>
              <option value="viewedAt">Recently Viewed</option>
              <option value="startDate">Travel Date</option>
            </select>
          </div>
        </div>
      </div>

      {/* Trips list */}
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-slate-400">
          <Loader2 className="w-10 h-10 animate-spin text-indigo-500" />
          <span className="text-sm font-medium">Synchronizing itineraries...</span>
        </div>
      ) : trips.length === 0 ? (
        <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl py-16 px-4 text-center space-y-4">
          <div className="mx-auto w-12 h-12 rounded-xl bg-slate-50 dark:bg-slate-800 text-slate-400 flex items-center justify-center">
            <Map className="w-6 h-6" />
          </div>
          <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">
            No trips found
          </h3>
          <p className="text-sm text-slate-400 dark:text-slate-500 max-w-sm mx-auto">
            {search || favoriteOnly
              ? "We couldn't find any trips matching your filters. Try clearing search or selection."
              : "You haven't generated any travel itineraries yet. Start your journey with AI!"}
          </p>
          {(search || favoriteOnly) ? (
            <button
              onClick={() => { setSearch(""); setFavoriteOnly(undefined); }}
              className="px-4 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-xs font-bold rounded-xl cursor-pointer"
            >
              Clear Filters
            </button>
          ) : (
            <Link
              to="/create-trip"
              className="inline-flex items-center gap-1.5 px-4.5 py-2.5 bg-indigo-600 text-white rounded-xl text-xs font-bold hover:bg-indigo-700 shadow-md shadow-indigo-600/10"
            >
              <Plus className="w-4 h-4" />
              Build Itinerary
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {trips.map((trip) => (
              <div
                key={trip.id}
                onClick={() => navigate(`/trip/${trip.id}`)}
                className="group bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl overflow-hidden shadow-xs relative hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col justify-between"
              >
                {/* Visual Cover Image Card */}
                <div className="h-48 w-full relative overflow-hidden bg-slate-100 dark:bg-slate-800 shrink-0">
                  <img
                    src={getTripImage(trip.city, trip.country)}
                    alt={`${trip.city}, ${trip.country}`}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    loading="lazy"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=600&q=80";
                    }}
                  />
                  {/* Subtle Gradient Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/70 via-slate-900/10 to-transparent" />
                  
                  {/* Absolute Floating Action Buttons */}
                  <div className="absolute top-3 right-3 flex gap-2 z-10">
                    <button
                      onClick={(e) => handleToggleFavorite(e, trip.id)}
                      className={`p-2 rounded-xl backdrop-blur-md shadow-sm transition-colors cursor-pointer ${
                        trip.isFavorite
                          ? "bg-rose-500/90 text-white"
                          : "bg-white/80 dark:bg-slate-900/80 text-slate-700 dark:text-slate-300 hover:text-rose-500"
                      }`}
                      title={trip.isFavorite ? "Remove from Favorites" : "Add to Favorites"}
                    >
                      <Heart className={`w-3.5 h-3.5 ${trip.isFavorite ? "fill-current" : ""}`} />
                    </button>
                    <button
                      onClick={(e) => handleDuplicate(e, trip.id)}
                      className="p-2 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md text-slate-700 dark:text-slate-300 hover:text-indigo-600 rounded-xl transition-colors cursor-pointer shadow-sm"
                      title="Duplicate Trip"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={(e) => handleDelete(e, trip.id)}
                      className="p-2 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md text-slate-700 dark:text-slate-300 hover:bg-rose-500/90 hover:text-white rounded-xl transition-colors cursor-pointer shadow-sm"
                      title="Delete Trip"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {/* Floating Date Badge */}
                  <div className="absolute bottom-3 left-3 bg-slate-950/40 backdrop-blur-md px-2.5 py-1 rounded-lg text-[10px] font-bold text-white shadow-xs flex items-center gap-1.5">
                    <Calendar className="w-3 h-3 text-indigo-400" />
                    <span>{formatDate(trip.startDate)}</span>
                  </div>
                </div>

                {/* Content Details Block */}
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div>
                    <h3 className="font-sans font-black text-xl text-slate-800 dark:text-slate-100 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors truncate">
                      {trip.city}
                    </h3>
                    <p className="text-xs text-indigo-500 dark:text-indigo-400 font-extrabold uppercase tracking-widest mt-0.5">
                      {trip.country}
                    </p>
                  </div>

                  {/* Traveler Stats */}
                  <div className="flex items-center gap-3 text-xs font-semibold text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-1.5">
                      <Users className="w-4 h-4 text-slate-400" />
                      <span>{trip.numberOfTravelers} Traveler(s)</span>
                    </div>
                  </div>

                  {/* Badges Row */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    <span className="px-2.5 py-1 rounded-md bg-indigo-50 dark:bg-indigo-950/40 text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                      {trip.tripType} Style
                    </span>
                    <span className="px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                      {trip.budget} Budget
                    </span>
                  </div>
                </div>

                {/* Card CTA Footer */}
                <div className="px-5 py-3.5 bg-slate-50/50 dark:bg-slate-900/50 border-t border-slate-100 dark:border-slate-800/60 flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400">
                  <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 dark:text-slate-500 truncate max-w-[150px]">
                    {trip.accommodationPreference}
                  </span>
                  <div className="flex items-center gap-1 text-indigo-600 dark:text-indigo-400 font-extrabold">
                    <span>View Itinerary</span>
                    <Eye className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-4 border-t border-slate-100 dark:border-slate-800/60 pt-6">
              <button
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                disabled={page === 1}
                className="p-2 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 text-slate-600 dark:text-slate-400 cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="text-sm font-semibold text-slate-700 dark:text-slate-300">
                Page {page} of {totalPages}
              </span>
              <button
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                disabled={page === totalPages}
                className="p-2 border border-slate-200 dark:border-slate-800 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-50 text-slate-600 dark:text-slate-400 cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      )}

      {/* Modern High-Fidelity Custom Deletion Confirmation Modal */}
      {tripToDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop blur layer */}
          <div 
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
            onClick={() => !isDeleting && setTripToDelete(null)}
          />
          
          {/* Dialog Container */}
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl relative z-10 space-y-6 transform scale-100 transition-all">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 rounded-2xl shrink-0">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div className="space-y-1.5">
                <h3 className="font-sans font-black text-lg text-slate-900 dark:text-white tracking-tight">
                  Delete Itinerary?
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                  Are you absolutely sure you want to delete this trip permanently? This action will remove all custom schedules, packing lists, and visual maps, and cannot be undone.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3.5 border-t border-slate-100 dark:border-slate-800/60 pt-4">
              <button
                type="button"
                onClick={() => setTripToDelete(null)}
                disabled={isDeleting}
                className="px-4.5 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all disabled:opacity-50 cursor-pointer"
              >
                Keep Journey
              </button>
              <button
                type="button"
                onClick={executeDelete}
                disabled={isDeleting}
                className="px-4.5 py-2.5 bg-rose-600 hover:bg-rose-700 disabled:bg-rose-400 text-white rounded-xl text-xs font-bold shadow-md shadow-rose-600/10 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                {isDeleting ? (
                  <>
                    <Loader2 className="w-4.5 h-4.5 animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <Trash2 className="w-4.5 h-4.5" />
                    <span>Yes, Delete Trip</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
