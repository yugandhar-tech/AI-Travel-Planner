import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { User, Mail, Calendar, Loader2, Save, UserCheck } from "lucide-react";

export default function Profile() {
  const { state, updateUser } = useAuth();
  const { showToast } = useToast();

  const [name, setName] = useState(state.user?.name || "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      showToast("Please enter a valid name", "error");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${state.token}`,
        },
        body: JSON.stringify({ name }),
      });

      const data = await response.json();
      if (response.ok) {
        updateUser(data.user);
        showToast("Profile name updated successfully!", "success");
      } else {
        showToast(data.error || "Failed to update profile", "error");
      }
    } catch (error) {
      console.error("Update profile error:", error);
      showToast("Network error. Please try again later.", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (isoString?: string) => {
    if (!isoString) return "";
    return new Date(isoString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  return (
    <div className="max-w-2xl mx-auto px-4 py-12 space-y-8 transition-colors duration-300">
      <div className="border-b border-slate-100 dark:border-slate-800 pb-5">
        <h1 className="font-sans font-black text-3xl text-slate-900 dark:text-white tracking-tight">
          My Account
        </h1>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          Review details and update your public name
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Info Side column */}
        <div className="md:col-span-1 bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 space-y-5 text-center">
          <div className="w-16 h-16 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 flex items-center justify-center font-bold text-2xl mx-auto shadow-xs">
            {state.user?.name.slice(0, 2).toUpperCase()}
          </div>
          <div className="space-y-1">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 truncate">
              {state.user?.name}
            </h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
              Traveler Profile
            </p>
          </div>
        </div>

        {/* Form and info */}
        <div className="md:col-span-2 space-y-6">
          <form onSubmit={handleUpdate} className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-6 shadow-xs space-y-5">
            <h3 className="font-bold text-slate-800 dark:text-slate-100 font-sans border-b border-slate-100 dark:border-slate-800/60 pb-3">
              Profile Settings
            </h3>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Email Address (Immutable)
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                    <Mail className="w-4.5 h-4.5" />
                  </div>
                  <input
                    type="email"
                    disabled
                    value={state.user?.email || ""}
                    className="block w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 text-slate-400 dark:text-slate-500 text-sm focus:outline-hidden"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="name-input" className="block text-xs font-semibold uppercase tracking-wider text-slate-400 mb-1.5">
                  Public Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400 pointer-events-none">
                    <User className="w-4.5 h-4.5" />
                  </div>
                  <input
                    id="name-input"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your name"
                    className="block w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-900 dark:text-white placeholder-slate-400 text-sm focus:outline-hidden focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-slate-100 dark:border-slate-800/60">
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/15 flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>

          {/* Account metadata card */}
          <div className="bg-slate-50 dark:bg-slate-900/40 border border-slate-100 dark:border-slate-800 rounded-2xl p-5 flex items-center gap-4 text-sm text-slate-500 dark:text-slate-400">
            <div className="p-3 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 shrink-0">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <span className="text-xs text-slate-400 block font-medium">ACCOUNT CREATED ON</span>
              <span className="font-bold text-slate-700 dark:text-slate-300">
                {formatDate(state.user?.createdAt)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
