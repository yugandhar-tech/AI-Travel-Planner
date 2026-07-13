import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { Trip } from "../types";
import { Compass, Calendar, Users, DollarSign, BedDouble, Plane, ArrowLeft, Loader2, Save, Sparkles } from "lucide-react";

const TRIP_TYPES = ["Solo", "Friends", "Family", "Business"];
const ACCOMMODATIONS = ["Hotel", "Hostel", "Resort", "Apartment", "Luxury", "Budget"];
const TRANSPORTATION = ["Flight", "Train", "Bus", "Car"];
const BUDGET_LEVELS = ["Budget", "Moderate", "Luxury"];

export default function EditTrip() {
  const { id } = useParams<{ id: string }>();
  const { state } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [regenerate, setRegenerate] = useState(false);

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
  const [additionalNotes, setAdditionalNotes] = useState("");

  const fetchTripDetails = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/trip/${id}`, {
        headers: {
          Authorization: `Bearer ${state.token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        const t: Trip = data;
        setCity(t.city);
        setCountry(t.country);
        setStartDate(t.startDate.slice(0, 10)); // YYYY-MM-DD
        setEndDate(t.endDate.slice(0, 10)); // YYYY-MM-DD
        setNumberOfTravelers(t.numberOfTravelers);
        setBudget(t.budget);
        setTripType(t.tripType);
        setAccommodationPreference(t.accommodationPreference);
        setTransportationPreference(t.transportationPreference);
        setAdditionalNotes(t.additionalNotes || "");
      } else {
        showToast(data.error || "Trip not found", "error");
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Fetch details error:", error);
      showToast("Failed to load travel options", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchTripDetails();
    }
  }, [id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!startDate || !endDate) {
      showToast("Please select timing boundaries", "error");
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (end < start) {
      showToast("End date cannot be before the start date", "error");
      return;
    }

    setIsSaving(true);
    try {
      const response = await fetch(`/api/trip/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${state.token}`,
        },
        body: JSON.stringify({
          startDate,
          endDate,
          numberOfTravelers,
          budget,
          tripType,
          accommodationPreference,
          transportationPreference,
          additionalNotes: additionalNotes.trim(),
          regeneratePlan: regenerate,
        }),
      });

      const data = await response.json();
      if (response.ok) {
        showToast(regenerate ? "Trip itinerary regenerated successfully!" : "Trip parameters updated successfully!", "success");
        navigate(`/trip/${id}`);
      } else {
        showToast(data.error || "Failed to update trip", "error");
      }
    } catch (error) {
      console.error("Update trip error:", error);
      showToast("Failed to connect to backend", "error");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4 text-slate-400">
        <Compass className="w-10 h-10 animate-spin text-indigo-500" />
        <span className="text-sm font-medium">Loading details...</span>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-12 space-y-8 transition-colors duration-300">
      <div className="border-b border-slate-100 dark:border-slate-800 pb-5">
        <Link
          to={`/trip/${id}`}
          className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Details
        </Link>
        <h1 className="font-sans font-black text-3xl text-slate-900 dark:text-white mt-3 tracking-tight">
          Edit Journey to {city}
        </h1>
        <p className="text-sm text-slate-400 font-medium">
          Modify dates, passenger count, or special notes for this journey
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Start Date
            </label>
            <input
              type="date"
              required
              value={startDate}
              onChange={(e) => setStartDate(e.target.value)}
              className="block w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 text-sm focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              End Date
            </label>
            <input
              type="date"
              required
              value={endDate}
              onChange={(e) => setEndDate(e.target.value)}
              className="block w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 text-sm focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Travelers Count
            </label>
            <input
              type="number"
              min="1"
              required
              value={numberOfTravelers}
              onChange={(e) => setNumberOfTravelers(parseInt(e.target.value, 10) || 1)}
              className="block w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 text-sm focus:outline-hidden"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 border-t border-slate-100 dark:border-slate-800/60 pt-6">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Trip Style
            </label>
            <select
              value={tripType}
              onChange={(e) => setTripType(e.target.value)}
              className="block w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 text-xs focus:outline-hidden"
            >
              {TRIP_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Budget Level
            </label>
            <select
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              className="block w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 text-xs focus:outline-hidden"
            >
              {BUDGET_LEVELS.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Lodging
            </label>
            <select
              value={accommodationPreference}
              onChange={(e) => setAccommodationPreference(e.target.value)}
              className="block w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 text-xs focus:outline-hidden"
            >
              {ACCOMMODATIONS.map((acc) => (
                <option key={acc} value={acc}>{acc}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-400 mb-1.5">
              Transit Preference
            </label>
            <select
              value={transportationPreference}
              onChange={(e) => setTransportationPreference(e.target.value)}
              className="block w-full px-3 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-700 dark:text-slate-300 text-xs focus:outline-hidden"
            >
              {TRANSPORTATION.map((trans) => (
                <option key={trans} value={trans}>{trans}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="space-y-1.5 border-t border-slate-100 dark:border-slate-800/60 pt-6">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-400">
            Special Notes & Requests
          </label>
          <textarea
            rows={4}
            value={additionalNotes}
            onChange={(e) => setAdditionalNotes(e.target.value)}
            className="block w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/50 text-slate-900 dark:text-white text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
          />
        </div>

        <div className="flex flex-col sm:flex-row justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800/60">
          <button
            type="submit"
            onClick={() => setRegenerate(false)}
            disabled={isSaving}
            className="px-5 py-3 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {isSaving && !regenerate ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Parameters Only
              </>
            )}
          </button>

          <button
            type="submit"
            onClick={() => setRegenerate(true)}
            disabled={isSaving}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/15 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {isSaving && regenerate ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Sparkles className="w-4 h-4 fill-white" />
                Regenerate AI Itinerary
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
