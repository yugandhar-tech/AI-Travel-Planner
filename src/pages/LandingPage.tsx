import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Compass, Sparkles, Map, ShieldCheck, HelpCircle, ArrowRight, HeartHandshake, Globe } from "lucide-react";

export default function LandingPage() {
  const { state } = useAuth();

  const features = [
    {
      icon: Sparkles,
      title: "Generative AI Itineraries",
      desc: "Our Gemini engine builds full day-by-day morning, afternoon, and evening plans tailored specifically to your interests.",
    },
    {
      icon: Map,
      title: "Google Maps Ready",
      desc: "Get copy-paste queries and search recommendations for exact landmarks and restaurants on Google Maps.",
    },
    {
      icon: Globe,
      title: "Local Food & Customs",
      desc: "Navigate foreign locations safely with detailed guides on local cuisines, cultural norms, and emergency details.",
    },
    {
      icon: ShieldCheck,
      title: "Budget Distribution",
      desc: "Get detailed financial distributions across Lodgings, Food, Excursions, and Transit alongside cost-saving tips.",
    },
  ];

  const popularDestinations = [
    { city: "Kyoto", country: "Japan", tags: ["Culture", "Nature"], img: "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=600&auto=format&fit=crop" },
    { city: "Amalfi Coast", country: "Italy", tags: ["Beaches", "Food"], img: "https://images.unsplash.com/photo-1533105079780-92b9be482077?q=80&w=600&auto=format&fit=crop" },
    { city: "Reykjavik", country: "Iceland", tags: ["Adventure", "Wildlife"], img: "https://images.unsplash.com/photo-1517581177682-a085bb7ffb15?q=80&w=600&auto=format&fit=crop" },
  ];

  return (
    <div className="space-y-20 pb-20 transition-colors duration-300">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-radial from-indigo-50/50 via-white to-white dark:from-slate-950 dark:via-slate-950 dark:to-slate-950 py-20 sm:py-28">
        <div className="absolute inset-0 bg-grid-slate-100 [mask-image:radial-gradient(ellipse_at_center,white,transparent)] dark:bg-grid-slate-900/40 pointer-events-none" />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center space-y-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-indigo-50 dark:bg-indigo-950/50 border border-indigo-100 dark:border-indigo-900/60 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
            <Sparkles className="w-3.5 h-3.5 fill-indigo-600 dark:fill-indigo-400" />
            Empowered by Google Gemini 3.5 AI
          </div>

          <h1 className="max-w-3xl mx-auto font-sans font-black text-4xl sm:text-6xl tracking-tight text-slate-900 dark:text-white leading-tight">
            Stop planning. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 via-violet-600 to-indigo-500 dark:from-indigo-400 dark:to-violet-400">
              Start wandering.
            </span>
          </h1>

          <p className="max-w-xl mx-auto text-base sm:text-lg text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
            Enter your destination, select your travel style, and get a complete personalized itinerary with estimated costs, hidden sights, local foods, and packing tips in seconds.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            {state.isAuthenticated ? (
              <Link
                to="/create-trip"
                className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-base font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 transition-all active:scale-98"
              >
                Plan a New Trip
                <ArrowRight className="w-4.5 h-4.5" />
              </Link>
            ) : (
              <>
                <Link
                  to="/register"
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-base font-semibold text-white bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-600/20 hover:shadow-indigo-600/30 transition-all active:scale-98"
                >
                  Create Free Account
                  <ArrowRight className="w-4.5 h-4.5" />
                </Link>
                <Link
                  to="/login"
                  className="w-full sm:w-auto flex items-center justify-center px-7 py-3.5 rounded-xl text-base font-semibold text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-900 transition-colors"
                >
                  Log In
                </Link>
              </>
            )}
          </div>
        </div>
      </section>

      {/* Bento Grid Feature Overview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-2xl mx-auto space-y-3 mb-16">
          <span className="text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
            Intelligent Features
          </span>
          <h2 className="font-sans font-bold text-3xl sm:text-4xl text-slate-900 dark:text-white tracking-tight">
            Designed for frictionless travel
          </h2>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Ditch the multiple open browser tabs. Get a single unified plan with everything you need.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feat) => (
            <div
              key={feat.title}
              className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-6 rounded-2xl shadow-xs transition-transform duration-300 hover:-translate-y-1"
            >
              <div className="w-11 h-11 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-5 shadow-xs">
                <feat.icon className="w-5.5 h-5.5" />
              </div>
              <h3 className="font-sans font-bold text-base text-slate-800 dark:text-slate-100 mb-2">
                {feat.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {feat.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Inspirational Destinations */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 mb-10 border-b border-slate-100 dark:border-slate-900 pb-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-widest text-indigo-600 dark:text-indigo-400">
              Get Inspired
            </span>
            <h2 className="font-sans font-bold text-2xl sm:text-3xl text-slate-900 dark:text-white tracking-tight mt-1">
              Top locations trending today
            </h2>
          </div>
          <Link
            to={state.isAuthenticated ? "/create-trip" : "/register"}
            className="text-sm font-semibold text-indigo-600 dark:text-indigo-400 hover:underline inline-flex items-center gap-1.5"
          >
            Create your itinerary
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
          {popularDestinations.map((dest) => (
            <div
              key={dest.city}
              className="group bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-2xl overflow-hidden shadow-xs relative"
            >
              <div className="relative h-48 overflow-hidden bg-slate-100">
                <img
                  src={dest.img}
                  alt={dest.city}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute top-3 left-3 flex gap-1.5">
                  {dest.tags.map((t) => (
                    <span key={t} className="px-2 py-0.5 rounded-md bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <div className="p-5">
                <h3 className="font-bold text-base text-slate-800 dark:text-slate-100">
                  {dest.city}
                </h3>
                <p className="text-xs text-slate-400 dark:text-slate-500 font-medium">
                  {dest.country}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Free Plan / HeartHandshake Banner */}
      <section className="max-w-4xl mx-auto px-4">
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 p-8 sm:p-10 rounded-3xl shadow-xl text-white flex flex-col sm:flex-row items-center justify-between gap-6 relative overflow-hidden">
          <div className="absolute inset-0 bg-radial-gradient from-white/10 to-transparent pointer-events-none" />
          <div className="space-y-2 relative z-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/15 rounded-full text-[10px] font-bold uppercase tracking-wider">
              <HeartHandshake className="w-3.5 h-3.5" />
              100% Free & Open
            </div>
            <h3 className="font-sans font-black text-2xl sm:text-3xl tracking-tight leading-tight">
              Create unlimited plans.
            </h3>
            <p className="text-sm text-indigo-100 max-w-sm">
              We believe travel is a universal right. No hidden subscription walls, no paid limits.
            </p>
          </div>
          <Link
            to={state.isAuthenticated ? "/create-trip" : "/register"}
            className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-white text-indigo-600 hover:bg-slate-50 text-center font-bold text-sm shadow-md shadow-indigo-900/20 hover:shadow-indigo-900/30 transition-all cursor-pointer relative z-10 shrink-0"
          >
            Start Planning Now
          </Link>
        </div>
      </section>
    </div>
  );
}
