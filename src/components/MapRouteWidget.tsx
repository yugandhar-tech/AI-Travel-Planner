import { useState } from "react";
import { APIProvider, Map, Marker, useMap } from "@vis.gl/react-google-maps";
import { MapPin, Navigation, Compass, AlertCircle, Info, Plane, Bed, Sparkles, Route, RefreshCw } from "lucide-react";
import { motion } from "motion/react";

interface MapRouteWidgetProps {
  city: string;
  country: string;
  hotels: { name: string; class: string }[];
  attractions: { name: string; bestTime: string }[];
}

export default function MapRouteWidget({ city, country, hotels, attractions }: MapRouteWidgetProps) {
  const apiKey = process.env.GOOGLE_MAPS_PLATFORM_KEY || "";
  const hasValidKey = apiKey && apiKey.length > 10 && !apiKey.startsWith("AIzaSyYourKeyHere");
  
  const [selectedPin, setSelectedPin] = useState<string>("Flight Terminal");
  const [transitMode, setTransitMode] = useState<"driving" | "transit" | "walking">("transit");

  // Simulated Coordinates and Steps for Sandbox routing
  const landmarks = [
    { name: "International Airport", type: "airport", desc: "Arrival flight terminal, custom immigration check-in.", icon: Plane, x: 100, y: 150 },
    { name: hotels[0]?.name || "Preferred Lodging", type: "hotel", desc: "Check-in at your curated vacation base.", icon: Bed, x: 280, y: 110 },
    { name: attractions[0]?.name || "Primary Sights", type: "attraction", desc: "Top rated local historic attraction spot.", icon: Sparkles, x: 420, y: 190 },
    { name: attractions[1]?.name || "Secondary Explorer Sights", type: "attraction", desc: "Secondary scenic sightseeing location.", icon: Compass, x: 550, y: 70 }
  ];

  const routingSteps = [
    { from: "International Airport", to: hotels[0]?.name || "Preferred Lodging", dist: "14.2 km", time: "22 mins", method: "Express Taxi/Car" },
    { from: hotels[0]?.name || "Preferred Lodging", to: attractions[0]?.name || "Primary Sights", dist: "3.5 km", time: "11 mins", method: "Metro Transit Line A" },
    { from: attractions[0]?.name || "Primary Sights", to: attractions[1]?.name || "Secondary Explorer Sights", dist: "5.8 km", time: "15 mins", method: "Scenic Guided Walk / Tram" }
  ];

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-6 space-y-6">
      {/* Title block */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4">
        <div className="space-y-1">
          <div className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400">
            <Route className="w-5 h-5 animate-pulse" />
            <span className="text-xs font-black uppercase tracking-widest">Interactive Routes</span>
          </div>
          <h3 className="font-sans font-extrabold text-lg text-slate-800 dark:text-slate-100">
            Navigation & Routing Blueprint
          </h3>
          <p className="text-xs text-slate-400">
            Mapped out coordinates connecting your airport terminals, lodging nodes, and curated tourist sights
          </p>
        </div>

        {/* Transit style tabs */}
        <div className="flex bg-slate-100 dark:bg-slate-800 p-1.5 rounded-xl border border-slate-200/50 dark:border-slate-700/50">
          {(["driving", "transit", "walking"] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setTransitMode(mode)}
              className={`px-3 py-1 text-[10px] font-black uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                transitMode === mode
                  ? "bg-white dark:bg-slate-950 text-indigo-600 dark:text-indigo-400 shadow-sm"
                  : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      {/* Actual Map Provider Rendering */}
      {hasValidKey ? (
        <div className="h-96 w-full rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 relative shadow-inner">
          <APIProvider apiKey={apiKey}>
            <Map
              defaultCenter={{ lat: 48.8566, lng: 2.3522 }} // default to Paris center
              defaultZoom={12}
              gestureHandling={"cooperative"}
              disableDefaultUI={false}
              internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
            >
              <Marker position={{ lat: 48.8566, lng: 2.3522 }} />
            </Map>
          </APIProvider>
          {/* Map Attribution Overlay Badge */}
          <div className="absolute top-4 left-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-800 text-[10px] font-bold text-slate-500">
            Google Maps API Active
          </div>
        </div>
      ) : (
        /* Sandbox Mode vector visual routing canvas */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Sandbox Map Canvas (7 cols) */}
          <div className="lg:col-span-7 h-96 bg-slate-50 dark:bg-slate-950 rounded-2xl border border-slate-200/50 dark:border-slate-900 relative overflow-hidden flex items-center justify-center shadow-inner">
            
            {/* Topographic Background Visualizer Grid */}
            <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] dark:bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-60" />
            
            {/* Compass rose */}
            <Compass className="absolute top-4 right-4 w-10 h-10 text-slate-300 dark:text-slate-800 animate-spin-slow" />

            {/* Simulated Scenic Map Contours */}
            <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 650 300" preserveAspectRatio="none">
              {/* Contours */}
              <path d="M-50,150 C200,80 300,280 700,100" fill="none" stroke="#e2e8f0" strokeWidth="1.5" className="dark:stroke-slate-800/40" />
              <path d="M-50,220 C250,120 400,320 700,240" fill="none" stroke="#e2e8f0" strokeWidth="1.5" className="dark:stroke-slate-800/40" />
              
              {/* Dynamic Route Connection Path line vector */}
              <motion.path
                d="M 100 150 Q 190 130 280 110 T 420 190 T 550 70"
                fill="none"
                stroke="#6366f1"
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray="8 6"
                animate={{ strokeDashoffset: [-50, 0] }}
                transition={{ repeat: Infinity, duration: 4, ease: "linear" }}
              />
            </svg>

            {/* Landmark Interactive Nodes */}
            {landmarks.map((mark, idx) => {
              const Icon = mark.icon;
              const isSelected = selectedPin === mark.name;
              return (
                <button
                  key={idx}
                  onClick={() => setSelectedPin(mark.name)}
                  style={{ left: `${(mark.x / 650) * 100}%`, top: `${(mark.y / 300) * 100}%` }}
                  className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer"
                >
                  {/* Outer ripple */}
                  {isSelected && (
                    <span className="absolute -inset-2.5 bg-indigo-500/20 dark:bg-indigo-500/10 rounded-full animate-ping" />
                  )}
                  {/* Pin Body */}
                  <div className={`p-2.5 rounded-xl border flex items-center justify-center shadow-md transition-all duration-200 ${
                    isSelected
                      ? "bg-indigo-600 border-indigo-600 text-white scale-110"
                      : "bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 hover:scale-105"
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  {/* Tooltip label */}
                  <span className="absolute top-10 left-1/2 -translate-x-1/2 whitespace-nowrap bg-slate-900 text-white px-2 py-0.5 rounded text-[10px] font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                    {mark.name}
                  </span>
                </button>
              );
            })}

            {/* Bottom floating sandbox key */}
            <div className="absolute bottom-4 left-4 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md px-3.5 py-2 rounded-2xl border border-slate-200 dark:border-slate-800 text-[10px] font-bold text-slate-500 flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-indigo-500" />
              <span>Sandbox Interactive Map Mode</span>
            </div>
          </div>

          {/* Sidebar Direction Steps (5 cols) */}
          <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
            
            {/* Selected node card detail */}
            <div className="bg-slate-50 dark:bg-slate-950 p-4 rounded-2xl border border-slate-200/50 dark:border-slate-900/50 space-y-2">
              <div className="text-[10px] font-black uppercase text-indigo-500 tracking-wider">Currently Inspecting</div>
              <h4 className="font-sans font-bold text-slate-800 dark:text-white text-sm flex items-center gap-1.5">
                <MapPin className="w-4 h-4 text-indigo-500" />
                {selectedPin}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                {landmarks.find(l => l.name === selectedPin)?.desc || landmarks[0].desc}
              </p>
            </div>

            {/* Turn by turn blueprint directions */}
            <div className="space-y-3.5 flex-1 overflow-y-auto max-h-56 pr-2">
              <div className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">Transit Path Nodes</div>
              {routingSteps.map((step, idx) => (
                <div key={idx} className="flex gap-3 text-xs">
                  <div className="flex flex-col items-center">
                    <div className="w-6 h-6 rounded-full bg-indigo-500/10 text-indigo-500 flex items-center justify-center font-bold text-[10px]">
                      {idx + 1}
                    </div>
                    {idx < routingSteps.length - 1 && (
                      <div className="w-0.5 h-10 bg-slate-200 dark:bg-slate-800" />
                    )}
                  </div>
                  <div className="space-y-1">
                    <span className="font-bold text-slate-700 dark:text-slate-200 block leading-tight">
                      {step.from} → {step.to}
                    </span>
                    <span className="text-[10px] text-slate-400 block font-semibold">
                      {step.dist} • {step.time} via {step.method} ({transitMode} mode)
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* API conversion alert instruction */}
            <div className="p-3 bg-indigo-500/5 border border-indigo-500/10 rounded-2xl text-[10px] font-bold text-slate-400 leading-relaxed flex gap-2">
              <AlertCircle className="w-4 h-4 text-indigo-500 shrink-0" />
              <span>To switch from Sandbox Mode to real-world live GPS Google Maps routing, please specify your <code className="text-indigo-400">GOOGLE_MAPS_PLATFORM_KEY</code> in Settings.</span>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
