import React, { useState, useEffect, useRef, ChangeEvent, FormEvent } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { useLanguage } from "../context/LanguageContext";
import { Trip } from "../types";
import WeatherWidget from "../components/WeatherWidget";
import BudgetCard from "../components/BudgetCard";
import MapRouteWidget from "../components/MapRouteWidget";
import { parseBudgetNumber, formatDate } from "../utils/math";
import { jsPDF } from "jspdf";
import { getTripImage } from "./Dashboard";
import { motion, AnimatePresence } from "motion/react";
import {
  Compass, MapPin, Calendar, Users, DollarSign, BedDouble, Plane, Sparkles,
  Printer, ArrowLeft, Heart, Edit, FileText, ChevronRight, CheckSquare, Square,
  Map, Phone, ExternalLink, Info, Copy, Globe, ShieldAlert, Trash2, AlertTriangle,
  Loader2, Mail, MessageSquare, Share2, Bell, Send, Upload, UserPlus, Check
} from "lucide-react";

export default function TripDetails() {
  const { id } = useParams<{ id: string }>();
  const { state } = useAuth();
  const { showToast } = useToast();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const [trip, setTrip] = useState<Trip | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"itinerary" | "sights" | "hotels" | "packing">("itinerary");

  // Custom modal delete states
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Checklist state for items (persisted in localStorage for convenience)
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});

  // Collaboration state variables
  const [showCollaborateModal, setShowCollaborateModal] = useState(false);
  const [collaboratorEmail, setCollaboratorEmail] = useState("");
  const [isCollaborating, setIsCollaborating] = useState(false);

  // Email Sharing state variables
  const [showShareEmailModal, setShowShareEmailModal] = useState(false);
  const [shareEmailAddress, setShareEmailAddress] = useState("");
  const [isSharingEmail, setIsSharingEmail] = useState(false);

  // Custom Image Upload ref & state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  // AI Travel Chatbot state variables
  const [showChatbot, setShowChatbot] = useState(false);
  const [chatInput, setChatInput] = useState("");
  const [isChatSending, setIsChatSending] = useState(false);
  const [chatMessages, setChatMessages] = useState<{ sender: "user" | "ai"; text: string }[]>([
    { sender: "ai", text: "Hello! I am your Vagabond travel assistant. Ask me anything about local transit, weather adjustments, custom foods, or cultural etiquette!" }
  ]);

  // Flights & Hotels simulation states
  const [selectedFlightOffer, setSelectedFlightOffer] = useState<string | null>(null);
  const [selectedHotelOffer, setSelectedHotelOffer] = useState<string | null>(null);

  // Smart Trip Notifications & Reminders badge
  const [showNotifications, setShowNotifications] = useState(false);
  const [alerts, setAlerts] = useState<{ id: string; text: string; type: "alert" | "info" | "success" }[]>([
    { id: "1", text: "Heavy local rains expected on Day 2 morning - explore indoor options!", type: "alert" },
    { id: "2", text: "Group bookings locked: flight departures checked in on time.", type: "success" },
    { id: "3", text: "Custom itineraries synced with co-travelers successfully.", type: "info" }
  ]);

  const fetchTrip = async () => {
    setIsLoading(true);
    try {
      const response = await fetch(`/api/trip/${id}`, {
        headers: {
          Authorization: `Bearer ${state.token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        setTrip(data);
        // Load checkbox state
        const saved = localStorage.getItem(`packing_${id}`);
        if (saved) {
          setCheckedItems(JSON.parse(saved));
        }
      } else {
        showToast(data.error || "Trip not found", "error");
        navigate("/dashboard");
      }
    } catch (error) {
      console.error("Fetch trip error:", error);
      showToast("Failed to retrieve trip details", "error");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchTrip();
    }
  }, [id]);

  const toggleCheckItem = (itemName: string) => {
    const updated = { ...checkedItems, [itemName]: !checkedItems[itemName] };
    setCheckedItems(updated);
    localStorage.setItem(`packing_${id}`, JSON.stringify(updated));
  };

  const handleToggleFavorite = async () => {
    if (!trip) return;
    try {
      const response = await fetch(`/api/trip/${trip.id}/favorite`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${state.token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        showToast(data.message, "success");
        setTrip((prev) => (prev ? { ...prev, isFavorite: data.trip.isFavorite } : null));
      }
    } catch (error) {
      console.error("Favorite toggle error:", error);
    }
  };

  // Invite a planner to collaborate
  const handleShareCollaborator = async () => {
    if (!trip || !collaboratorEmail) return;
    setIsCollaborating(true);
    try {
      const response = await fetch(`/api/trip/${trip.id}/share`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${state.token}`,
        },
        body: JSON.stringify({ email: collaboratorEmail }),
      });
      const data = await response.json();
      if (response.ok) {
        showToast("Collaborator invited successfully!", "success");
        setTrip((prev) => prev ? { ...prev, sharedWith: [...(prev.sharedWith || []), collaboratorEmail] } : null);
        setCollaboratorEmail("");
        setShowCollaborateModal(false);
      } else {
        showToast(data.error || "Failed to invite collaborator", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Network error inviting collaborator", "error");
    } finally {
      setIsCollaborating(false);
    }
  };

  // Share itinerary details via Email
  const handleShareEmail = async () => {
    if (!trip || !shareEmailAddress) return;
    setIsSharingEmail(true);
    try {
      const response = await fetch(`/api/trip/${trip.id}/share-email`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${state.token}`,
        },
        body: JSON.stringify({ email: shareEmailAddress }),
      });
      const data = await response.json();
      if (response.ok) {
        showToast("Itinerary email sent successfully!", "success");
        setShareEmailAddress("");
        setShowShareEmailModal(false);
      } else {
        showToast(data.error || "Failed to email itinerary", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Network error emailing itinerary", "error");
    } finally {
      setIsSharingEmail(false);
    }
  };

  // Upload Custom Cover Image
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!trip || !file) return;

    setIsUploadingImage(true);
    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      try {
        const response = await fetch(`/api/trip/${trip.id}/upload-image`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${state.token}`,
          },
          body: JSON.stringify({ image: base64String }),
        });
        const data = await response.json();
        if (response.ok) {
          showToast("Custom cover image uploaded successfully!", "success");
          setTrip((prev) => prev ? { ...prev, customImage: base64String } : null);
        } else {
          showToast(data.error || "Failed to upload cover photo", "error");
        }
      } catch (err) {
        console.error(err);
        showToast("Network error uploading cover photo", "error");
      } finally {
        setIsUploadingImage(false);
      }
    };
    reader.readAsDataURL(file);
  };

  // Submit query to AI Travel Chatbot
  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!trip || !chatInput.trim()) return;

    const userMsg = chatInput.trim();
    setChatInput("");
    setChatMessages((prev) => [...prev, { sender: "user", text: userMsg }]);
    setIsChatSending(true);

    const history = chatMessages.map((msg) => ({
      role: msg.sender === "user" ? "user" : "model",
      text: msg.text,
    }));

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${state.token}`,
        },
        body: JSON.stringify({
          tripId: trip.id,
          message: userMsg,
          history,
        }),
      });
      const data = await response.json();
      if (response.ok) {
        const replyText = data.response || data.reply || "I'm sorry, I couldn't generate a response.";
        setChatMessages((prev) => [...prev, { sender: "ai", text: replyText }]);
      } else {
        setChatMessages((prev) => [...prev, { sender: "ai", text: "I'm having trouble connecting to my knowledge bank right now. Please try again soon!" }]);
      }
    } catch (err) {
      console.error(err);
      setChatMessages((prev) => [...prev, { sender: "ai", text: "I'm offline right now. Let me know when you'd like to try again." }]);
    } finally {
      setIsChatSending(false);
    }
  };

  // Export trip as formatted Markdown text
  const handleExportText = () => {
    if (!trip) return;
    const plan = trip.generatedPlan;

    let txt = `# Travel Blueprint: ${trip.destination}\n`;
    txt += `Dates: ${formatDate(trip.startDate)} to ${formatDate(trip.endDate)}\n`;
    txt += `Travelers: ${trip.numberOfTravelers} | Style: ${trip.tripType} | Budget: ${trip.budget}\n\n`;
    txt += `## Summary\n${plan.tripSummary}\n\n`;
    txt += `## Daily Itinerary\n`;
    plan.dailySchedule.forEach((day) => {
      txt += `### Day ${day.dayNumber}: ${day.title}\n`;
      txt += `- Morning: ${day.morning.title} - ${day.morning.description} (Est. cost: ${day.morning.estimatedCost})\n`;
      txt += `- Afternoon: ${day.afternoon.title} - ${day.afternoon.description} (Est. cost: ${day.afternoon.estimatedCost})\n`;
      txt += `- Evening: ${day.evening.title} - ${day.evening.description} (Est. cost: ${day.evening.estimatedCost})\n\n`;
    });

    txt += `## Accommodations & Lodging\n`;
    plan.hotelRecommendations.forEach((hotel) => {
      txt += `- ${hotel.name} (${hotel.class})\n`;
      txt += `  Rate: ${hotel.estimatedRate}\n`;
      txt += `  Description: ${hotel.description}\n`;
      txt += `  Amenities: ${hotel.amenities.join(", ")}\n\n`;
    });

    txt += `## Top Attractions\n`;
    plan.touristAttractions.forEach((att) => {
      txt += `- ${att.name}: ${att.description} (Best time: ${att.bestTime})\n`;
    });

    const blob = new Blob([txt], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `itinerary_${trip.city.toLowerCase().replace(/\s+/g, "_")}.txt`;
    link.click();
    showToast("Markdown text exported successfully!", "success");
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = () => {
    if (!trip) return;
    const plan = trip.generatedPlan;
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4"
    });

    // Color theme definition
    const primaryColor = [79, 70, 229]; // Indigo-600
    const textColor = [30, 41, 59];    // Slate-800
    const secondaryTextColor = [100, 116, 139]; // Slate-500

    let y = 20;
    const margin = 20;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const contentWidth = pageWidth - 2 * margin;

    const checkPageBreak = (neededHeight: number) => {
      if (y + neededHeight > pageHeight - margin) {
        doc.addPage();
        y = margin;
        return true;
      }
      return false;
    };

    const printWrappedText = (text: string, fontSize = 10, color = textColor, isBold = false) => {
      doc.setFont("helvetica", isBold ? "bold" : "normal");
      doc.setFontSize(fontSize);
      doc.setTextColor(color[0], color[1], color[2]);
      
      const lines = doc.splitTextToSize(text, contentWidth);
      const lineHeight = fontSize * 0.45;
      
      checkPageBreak(lines.length * lineHeight + 2);
      
      lines.forEach((line: string) => {
        doc.text(line, margin, y);
        y += lineHeight;
      });
      y += 2; 
    };

    // Header Banner
    doc.setFillColor(primaryColor[0], primaryColor[1], primaryColor[2]);
    doc.rect(0, 0, pageWidth, 45, "F");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.setTextColor(255, 255, 255);
    doc.text(`Journey to ${trip.city}`, margin, 18);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);
    doc.setTextColor(224, 231, 255); 
    doc.text(`${trip.city}, ${trip.country} | ${trip.numberOfTravelers} Travelers | ${trip.budget} Budget`, margin, 26);
    doc.text(`Dates: ${formatDate(trip.startDate)} - ${formatDate(trip.endDate)}`, margin, 32);

    y = 55;

    // Trip Summary
    printWrappedText("Trip Summary", 14, primaryColor, true);
    printWrappedText(plan.tripSummary || "", 10, textColor, false);
    y += 5;

    // Daily Schedule
    printWrappedText("Daily Itinerary", 14, primaryColor, true);
    
    plan.dailySchedule.forEach((day: any) => {
      checkPageBreak(30);
      printWrappedText(`Day ${day.dayNumber}: ${day.title}`, 11, primaryColor, true);
      
      if (day.morning) {
        printWrappedText(`• Morning: ${day.morning.title}`, 10, textColor, true);
        printWrappedText(day.morning.description, 9, secondaryTextColor, false);
      }
      if (day.afternoon) {
        printWrappedText(`• Afternoon: ${day.afternoon.title}`, 10, textColor, true);
        printWrappedText(day.afternoon.description, 9, secondaryTextColor, false);
      }
      if (day.evening) {
        printWrappedText(`• Evening: ${day.evening.title}`, 10, textColor, true);
        printWrappedText(day.evening.description, 9, secondaryTextColor, false);
      }
      y += 3;
    });

    // Lodging
    checkPageBreak(30);
    y += 4;
    printWrappedText("Recommended Lodging", 14, primaryColor, true);
    plan.hotelRecommendations.forEach((hotel: any) => {
      checkPageBreak(20);
      printWrappedText(`${hotel.name} (${hotel.class} Star)`, 11, textColor, true);
      printWrappedText(`Rate: ${hotel.estimatedRate} | Amenities: ${hotel.amenities?.join(", ") || "None"}`, 9, secondaryTextColor, true);
      printWrappedText(hotel.description, 9.5, textColor, false);
      y += 2;
    });

    // Top Sights & Restaurants
    checkPageBreak(35);
    y += 4;
    printWrappedText("Attractions & Dining Recommendations", 14, primaryColor, true);
    
    if (plan.touristAttractions && plan.touristAttractions.length > 0) {
      printWrappedText("Top Attractions", 11, primaryColor, true);
      plan.touristAttractions.forEach((att: any) => {
        checkPageBreak(15);
        printWrappedText(`• ${att.name} (Best time: ${att.bestTime || "Anytime"})`, 10, textColor, true);
        printWrappedText(att.description, 9, secondaryTextColor, false);
      });
      y += 2;
    }

    if (plan.restaurants && plan.restaurants.length > 0) {
      checkPageBreak(20);
      printWrappedText("Dining Recommendations", 11, primaryColor, true);
      plan.restaurants.forEach((rest: any) => {
        checkPageBreak(15);
        printWrappedText(`• ${rest.name} (${rest.cuisine || "Local Cuisine"})`, 10, textColor, true);
        printWrappedText(`${rest.description} (Recommended Dish: ${rest.recommendedDish || "Signature"})`, 9, secondaryTextColor, false);
      });
    }

    // Packing Checklist
    if (plan.packingChecklist && plan.packingChecklist.length > 0) {
      checkPageBreak(30);
      y += 4;
      printWrappedText("Packing Checklist", 14, primaryColor, true);
      plan.packingChecklist.forEach((cat: any) => {
        checkPageBreak(20);
        printWrappedText(cat.category, 11, textColor, true);
        const listItems = cat.items.map((item: string) => `[ ] ${item}`).join(", ");
        printWrappedText(listItems, 9.5, secondaryTextColor, false);
        y += 2;
      });
    }

    // Travel Tips & Safety
    checkPageBreak(30);
    y += 4;
    printWrappedText("Essential Tips & Safety Guidelines", 14, primaryColor, true);
    
    if (plan.travelTips && plan.travelTips.length > 0) {
      printWrappedText("Travel Tips:", 10, textColor, true);
      plan.travelTips.forEach((tip: string) => {
        printWrappedText(`- ${tip}`, 9, secondaryTextColor, false);
      });
      y += 2;
    }

    if (plan.safetyGuidelines && plan.safetyGuidelines.length > 0) {
      checkPageBreak(15);
      printWrappedText("Safety Guidelines:", 10, textColor, true);
      plan.safetyGuidelines.forEach((guideline: string) => {
        printWrappedText(`- ${guideline}`, 9, secondaryTextColor, false);
      });
    }

    doc.save(`itinerary_${trip.city.toLowerCase().replace(/\s+/g, "_")}.pdf`);
    showToast("PDF itinerary downloaded successfully!", "success");
  };

  const handleDeleteTrip = () => {
    setShowDeleteConfirm(true);
  };

  const executeDeleteTrip = async () => {
    if (!trip) return;
    setIsDeleting(true);
    try {
      const response = await fetch(`/api/trip/${trip.id}`, {
        method: "DELETE",
        headers: {
          Authorization: `Bearer ${state.token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        showToast("Trip deleted successfully", "success");
        navigate("/dashboard");
      } else {
        showToast(data.error || "Failed to delete trip", "error");
      }
    } catch (error) {
      console.error("Delete trip error:", error);
      showToast("Failed to connect to server", "error");
    } finally {
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] gap-4 text-slate-400">
        <Compass className="w-10 h-10 animate-spin text-indigo-500" />
        <span className="text-sm font-medium">Loading your travel blueprint...</span>
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="text-center py-16 text-slate-400">
        <p>No trip found</p>
      </div>
    );
  }

  const plan = trip.generatedPlan;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 transition-colors duration-300">
      {/* Back button and controls row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 dark:border-slate-800/60 pb-5 print:hidden">
        <Link
          to="/dashboard"
          className="flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        {/* Action Controls */}
        <div className="flex flex-wrap gap-2">
          <button
            onClick={handleToggleFavorite}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold border flex items-center gap-1.5 cursor-pointer transition-colors ${
              trip.isFavorite
                ? "bg-rose-500/10 border-rose-500/20 text-rose-600 dark:text-rose-400"
                : "border-slate-200 dark:border-slate-800 text-slate-500 hover:bg-slate-50 dark:hover:bg-slate-800"
            }`}
          >
            <Heart className={`w-4 h-4 ${trip.isFavorite ? "fill-current" : ""}`} />
            {trip.isFavorite ? "Favorited" : "Favorite"}
          </button>

          <button
            onClick={() => setShowCollaborateModal(true)}
            className="px-3.5 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5 cursor-pointer"
          >
            <Share2 className="w-4 h-4" />
            Invite Planner
          </button>

          <button
            onClick={() => setShowShareEmailModal(true)}
            className="px-3.5 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5 cursor-pointer"
          >
            <Mail className="w-4 h-4" />
            Email Plan
          </button>

          <Link
            to={`/trip/${trip.id}/edit`}
            className="px-3.5 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5"
          >
            <Edit className="w-4 h-4" />
            Edit Parameters
          </Link>

          <button
            onClick={handleExportText}
            className="px-3.5 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            Export Text
          </button>

          <button
            onClick={handlePrint}
            className="px-3.5 py-2 border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 flex items-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            Print Page
          </button>

          <button
            onClick={handleDownloadPDF}
            className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-bold shadow-md shadow-indigo-600/15 flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-4 h-4" />
            Download PDF
          </button>

          <button
            onClick={handleDeleteTrip}
            className="px-3.5 py-2 border border-rose-200 dark:border-rose-900/40 hover:bg-rose-50 dark:hover:bg-rose-950/20 rounded-xl text-xs font-bold text-rose-600 dark:text-rose-400 flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Delete Trip
          </button>
        </div>
      </div>

      {/* Visual Location Banner */}
      <div className="relative h-60 sm:h-72 w-full rounded-3xl overflow-hidden shadow-md border border-slate-200/50 dark:border-slate-800/50 print:hidden shrink-0 group">
        <img
          src={trip.customImage || getTripImage(trip.city, trip.country)}
          alt={`${trip.city}, ${trip.country}`}
          className="w-full h-full object-cover"
          loading="eager"
          referrerPolicy="no-referrer"
          onError={(e) => {
            e.currentTarget.src = "https://images.unsplash.com/photo-1488646953014-85cb44e25828?auto=format&fit=crop&w=800&q=80";
          }}
        />
        {/* Upload Custom Cover Overlay Trigger */}
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploadingImage}
          className="absolute top-4 right-4 p-2.5 rounded-xl bg-slate-900/70 text-white hover:bg-slate-900/90 hover:scale-105 transition-all duration-200 cursor-pointer flex items-center gap-1.5 text-xs font-bold border border-white/10 opacity-0 group-hover:opacity-100 backdrop-blur-xs"
        >
          {isUploadingImage ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              Uploading Cover...
            </>
          ) : (
            <>
              <Upload className="w-4 h-4" />
              Upload Custom Cover
            </>
          )}
        </button>
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImageUpload}
          accept="image/*"
          className="hidden"
        />

        {/* Ambient Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-900/20 to-transparent pointer-events-none" />
        
        {/* Bottom Floating Info Badge */}
        <div className="absolute bottom-6 left-6 right-6 flex items-end justify-between text-white">
          <div className="space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-indigo-300">
              <MapPin className="w-4 h-4 text-indigo-400" />
              {trip.country}
            </div>
            <h2 className="text-2xl sm:text-4xl font-black tracking-tight drop-shadow-sm">
              Exploring {trip.city}
            </h2>
          </div>
          <div className="hidden sm:block px-4 py-2 bg-white/10 backdrop-blur-md border border-white/10 rounded-2xl text-xs font-bold uppercase tracking-wider text-slate-100">
            {trip.tripType} Style • {trip.budget} Budget
          </div>
        </div>
      </div>

      {/* Printable Paper Heading */}
      <div className="space-y-4 print:space-y-2">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400">
              <MapPin className="w-5 h-5 shrink-0" />
              <span className="text-xs uppercase font-extrabold tracking-widest">
                {trip.country}
              </span>
            </div>
            <h1 className="font-sans font-black text-3xl sm:text-4xl text-slate-900 dark:text-white tracking-tight mt-1">
              Journey to {trip.city}
            </h1>
          </div>

          <div className="hidden sm:flex flex-col items-end text-right text-xs text-slate-400 font-semibold uppercase tracking-wider">
            <span>START: {formatDate(trip.startDate)}</span>
            <span>END: {formatDate(trip.endDate)}</span>
          </div>
        </div>

        {/* Short Parameter Grid Info */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 bg-slate-50 dark:bg-slate-900/40 border border-slate-200/50 dark:border-slate-800/50 p-4 rounded-2xl text-xs text-slate-600 dark:text-slate-300">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-slate-400 shrink-0" />
            <span>{formatDate(trip.startDate)} to {formatDate(trip.endDate)}</span>
          </div>
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-slate-400 shrink-0" />
            <span>{trip.numberOfTravelers} traveler(s)</span>
          </div>
          <div className="flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-slate-400 shrink-0" />
            <span>{trip.budget} budget level</span>
          </div>
          <div className="flex items-center gap-2">
            <BedDouble className="w-4 h-4 text-slate-400 shrink-0" />
            <span>Stay: {trip.accommodationPreference}</span>
          </div>
        </div>

        {/* Fallback Mode Notice Banner */}
        {plan.isFallback && (
          <div className="bg-amber-500/10 border border-amber-500/20 p-5 rounded-2xl flex flex-col sm:flex-row items-start gap-4 shadow-sm print:hidden">
            <div className="p-2 bg-amber-500/10 rounded-xl text-amber-600 dark:text-amber-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="font-sans font-bold text-slate-950 dark:text-white text-sm">
                Offline Fallback Mode Active
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Since no <code className="px-1.5 py-0.5 bg-slate-100 dark:bg-slate-800 rounded font-mono text-[11px] text-amber-600 dark:text-amber-400">GEMINI_API_KEY</code> was detected, or all models are experiencing high demand / quota limits, we generated a robust local travel blueprint for you. You can fully view, print, edit, download the PDF, and manage checklists for this trip. To enable full dynamic AI planning, simply provide your Gemini API Key.
              </p>
            </div>
          </div>
        )}

        {/* Dynamic Trip Summary Card */}
        <div className="bg-gradient-to-tr from-white to-indigo-50/20 dark:from-slate-900 dark:to-slate-950/20 border border-slate-200/60 dark:border-slate-800/60 p-6 rounded-2xl shadow-xs">
          <h3 className="font-bold text-xs uppercase tracking-wider text-indigo-500 mb-2">
            Executive Summary
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
            {plan.tripSummary}
          </p>
          <div className="mt-3 text-xs text-slate-400 font-semibold uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-indigo-500 fill-indigo-500" />
            Best Time to Visit: <span className="text-indigo-600 dark:text-indigo-400 ml-1">{plan.bestTimeToVisit}</span>
          </div>
        </div>
      </div>

      {/* Smart Alerts and Reminders Notifications block */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 rounded-3xl p-5 shadow-xs space-y-3.5 print:hidden">
        <button
          onClick={() => setShowNotifications(!showNotifications)}
          className="w-full flex items-center justify-between text-left cursor-pointer group"
        >
          <div className="flex items-center gap-2">
            <div className="relative">
              <Bell className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              {alerts.length > 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-rose-500 rounded-full animate-pulse border border-white dark:border-slate-900" />
              )}
            </div>
            <span className="font-sans font-bold text-sm text-slate-800 dark:text-slate-200">
              Active Trip Reminders & Notifications ({alerts.length})
            </span>
          </div>
          <span className="text-xs text-indigo-600 dark:text-indigo-400 font-bold group-hover:underline">
            {showNotifications ? "Collapse Alerts" : "Expand Alerts"}
          </span>
        </button>

        <AnimatePresence>
          {showNotifications && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-2 pt-2 overflow-hidden"
            >
              {alerts.map((al) => (
                <div
                  key={al.id}
                  className={`flex items-center justify-between p-3.5 rounded-2xl border text-xs font-semibold ${
                    al.type === "alert"
                      ? "bg-rose-50/50 dark:bg-rose-950/20 border-rose-200/50 dark:border-rose-900/40 text-rose-700 dark:text-rose-400"
                      : al.type === "success"
                      ? "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200/50 dark:border-emerald-900/40 text-emerald-700 dark:text-emerald-400"
                      : "bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-200/50 dark:border-indigo-900/40 text-indigo-700 dark:text-indigo-400"
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                    <span>{al.text}</span>
                  </div>
                  <button
                    onClick={() => setAlerts((prev) => prev.filter((item) => item.id !== al.id))}
                    className="text-[10px] uppercase font-bold hover:underline cursor-pointer"
                  >
                    Dismiss
                  </button>
                </div>
              ))}
              {alerts.length === 0 && (
                <p className="text-xs text-slate-400 font-semibold italic text-center py-4">All notification reminders caught up!</p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Google Maps with Interactive Routes */}
      <MapRouteWidget
        city={trip.city}
        country={trip.country}
        hotels={plan.hotelRecommendations}
        attractions={plan.touristAttractions}
      />

      {/* Beautiful Layout Tabs selection */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 gap-6 overflow-x-auto print:hidden">
        {[
          { id: "itinerary", label: "Daily Itinerary" },
          { id: "sights", label: "Sights & Diners" },
          { id: "hotels", label: "Lodging & Budget" },
          { id: "packing", label: "Packing & Tips" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`pb-3 text-sm font-semibold transition-all relative shrink-0 cursor-pointer ${
              activeTab === tab.id
                ? "text-indigo-600 dark:text-indigo-400"
                : "text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            }`}
          >
            {tab.label}
            {activeTab === tab.id && (
              <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-indigo-600 dark:bg-indigo-400 rounded-full" />
            )}
          </button>
        ))}
      </div>

      {/* Tab content displays */}
      <div className="space-y-8">
        {/* TAB 1: DAILY ITINERARY */}
        {(activeTab === "itinerary" || window.matchMedia("print").matches) && (
          <div className="space-y-6">
            <h2 className="font-sans font-extrabold text-xl text-slate-900 dark:text-white border-b border-slate-100 dark:border-slate-800 pb-3">
              Day-by-Day Schedule
            </h2>

            <div className="space-y-8 relative pl-4 sm:pl-6 border-l border-slate-200 dark:border-slate-800 ml-3">
              {plan.dailySchedule.map((day) => (
                <div key={day.dayNumber} className="relative space-y-4">
                  {/* Timeline indicator node */}
                  <div className="absolute -left-10 top-0.5 w-6 h-6 rounded-full bg-indigo-600 border-4 border-white dark:border-slate-950 flex items-center justify-center text-[10px] font-black text-white shadow-xs">
                    {day.dayNumber}
                  </div>

                  {/* Day heading */}
                  <div>
                    <h3 className="font-sans font-bold text-lg text-slate-800 dark:text-slate-100">
                      Day {day.dayNumber}: {day.title}
                    </h3>
                  </div>

                  {/* Activity Slots Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* Morning */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 p-4 rounded-xl flex flex-col justify-between">
                      <div>
                        <div className="text-[10px] uppercase font-bold text-indigo-500 mb-1">Morning Activities</div>
                        <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 mb-1.5">{day.morning.title}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{day.morning.description}</p>
                      </div>
                      <div className="text-[10px] font-bold font-mono text-slate-400 mt-4 uppercase">Est. Outlay: {day.morning.estimatedCost}</div>
                    </div>

                    {/* Afternoon */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 p-4 rounded-xl flex flex-col justify-between">
                      <div>
                        <div className="text-[10px] uppercase font-bold text-emerald-500 mb-1">Afternoon Activities</div>
                        <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 mb-1.5">{day.afternoon.title}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{day.afternoon.description}</p>
                      </div>
                      <div className="text-[10px] font-bold font-mono text-slate-400 mt-4 uppercase">Est. Outlay: {day.afternoon.estimatedCost}</div>
                    </div>

                    {/* Evening */}
                    <div className="bg-white dark:bg-slate-900 border border-slate-200/50 dark:border-slate-800/50 p-4 rounded-xl flex flex-col justify-between">
                      <div>
                        <div className="text-[10px] uppercase font-bold text-amber-500 mb-1">Evening Activities</div>
                        <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 mb-1.5">{day.evening.title}</h4>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{day.evening.description}</p>
                      </div>
                      <div className="text-[10px] font-bold font-mono text-slate-400 mt-4 uppercase">Est. Outlay: {day.evening.estimatedCost}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* TAB 2: SIGHTS & DINERS */}
        {(activeTab === "sights" && !window.matchMedia("print").matches) && (
          <div className="space-y-10">
            {/* Top Sights Section */}
            <div className="space-y-4">
              <h3 className="font-sans font-bold text-lg text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-indigo-500" />
                Featured Tourist Attractions
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {plan.touristAttractions.map((att) => (
                  <div key={att.name} className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-5 rounded-2xl flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100">{att.name}</h4>
                        <span className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950/40 text-[9px] font-bold text-indigo-600 dark:text-indigo-400">
                          Best Time: {att.bestTime}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{att.description}</p>
                    </div>

                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(att.googleMapsSearch)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-bold"
                    >
                      <Map className="w-4 h-4" />
                      Locate on Google Maps
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ))}
              </div>
            </div>

            {/* Local Dining Recommendations */}
            <div className="space-y-4 border-t border-slate-100 dark:border-slate-800/60 pt-8">
              <h3 className="font-sans font-bold text-lg text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Compass className="w-5 h-5 text-emerald-500" />
                Restaurants & Dining
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {plan.restaurants.map((rest) => (
                  <div key={rest.name} className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-5 rounded-2xl flex flex-col justify-between gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100">{rest.name}</h4>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-50 dark:bg-emerald-950/40 text-[9px] font-bold text-emerald-600 dark:text-emerald-400">
                          {rest.cuisine}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{rest.description}</p>
                      <div className="text-xs text-slate-600 dark:text-slate-300 italic font-medium">
                        Recommended: {rest.recommendedDish}
                      </div>
                    </div>

                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(rest.googleMapsSearch)}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-indigo-600 dark:text-indigo-400 hover:underline font-bold"
                    >
                      <Map className="w-4 h-4" />
                      Locate on Google Maps
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                ))}
              </div>
            </div>

            {/* Local Cuisines and delicacies */}
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-900/60 p-6 rounded-2xl space-y-4">
              <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 uppercase tracking-wider text-indigo-500">
                Must-Try Local Delicacies
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {plan.localFood.map((food) => (
                  <div key={food.name} className="space-y-1 bg-white dark:bg-slate-900 p-4 rounded-xl border border-slate-100 dark:border-slate-800">
                    <h5 className="font-bold text-xs text-slate-800 dark:text-slate-200">{food.name}</h5>
                    <p className="text-xs text-slate-400 leading-relaxed">{food.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Hidden Gems and Local Attractions */}
            {plan.hiddenGems && plan.hiddenGems.length > 0 && (
              <div className="space-y-4 border-t border-slate-100 dark:border-slate-800/60 pt-8">
                <h3 className="font-sans font-bold text-lg text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500 fill-amber-500" />
                  Hidden Sights (AI Picks)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {plan.hiddenGems.map((gem) => (
                    <div key={gem.name} className="bg-slate-50/50 dark:bg-slate-900/40 p-4 rounded-2xl border border-slate-100 dark:border-slate-800">
                      <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 mb-1">{gem.name}</h4>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{gem.description}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: HOTELS & FINANCES */}
        {(activeTab === "hotels" && !window.matchMedia("print").matches) && (
          <div className="space-y-10">
            {/* Weather Widget */}
            <WeatherWidget weather={plan.weatherInformation} />

            {/* Hotel Recommendations */}
            <div className="space-y-4 border-t border-slate-100 dark:border-slate-800/60 pt-8">
              <h3 className="font-sans font-bold text-lg text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <BedDouble className="w-5 h-5 text-indigo-500" />
                Accommodation Preferences & Lodging
              </h3>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {plan.hotelRecommendations.map((hotel) => (
                  <div key={hotel.name} className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-5 rounded-2xl space-y-4">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100">{hotel.name}</h4>
                        <span className="px-2 py-0.5 bg-indigo-50 dark:bg-indigo-950/40 text-[9px] font-bold text-indigo-600 dark:text-indigo-400 rounded-md">
                          {hotel.class} Star
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{hotel.description}</p>
                    </div>

                    <div className="flex flex-wrap gap-1">
                      {hotel.amenities.map((am) => (
                        <span key={am} className="px-2 py-0.5 rounded-md bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-800 text-[9px] text-slate-400">
                          {am}
                        </span>
                      ))}
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-slate-100 dark:border-slate-800/60 text-xs">
                      <span className="text-slate-400 font-semibold uppercase">Estimated Rate:</span>
                      <span className="font-bold text-emerald-600 dark:text-emerald-400">{hotel.estimatedRate}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Dynamic Flights & Hotel Booking Hub */}
            <div className="space-y-6 border-t border-slate-100 dark:border-slate-800/60 pt-8">
              <div>
                <h3 className="font-sans font-bold text-lg text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <Plane className="w-5 h-5 text-indigo-500" />
                  Flight & Hotel Real-Time Booking Hub
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Compare active flight and hotel room inventories synced for your travel window ({formatDate(trip.startDate)} - {formatDate(trip.endDate)}).
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Simulated Flight Search Engine */}
                <div className="bg-gradient-to-tr from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-950/20 border border-slate-200/60 dark:border-slate-800/60 p-5 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-2.5">
                    <span className="text-[10px] font-black uppercase text-indigo-500 tracking-wider">Available Flight Inventory</span>
                    <span className="text-[10px] font-bold text-slate-400">Synced via Booking API</span>
                  </div>

                  <div className="space-y-2">
                    {[
                      { carrier: "Wanderer Airways", duration: "6h 45m", stops: "Nonstop", price: 420 },
                      { carrier: "Horizon Jetliner", duration: "8h 15m", stops: "1 Stop", price: 345 },
                      { carrier: "Vagabond Express", duration: "10h 30m", stops: "1 Stop", price: 299 }
                    ].map((f) => (
                      <button
                        key={f.carrier}
                        onClick={() => setSelectedFlightOffer(f.carrier === selectedFlightOffer ? null : f.carrier)}
                        className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                          selectedFlightOffer === f.carrier
                            ? "bg-indigo-600 border-indigo-600 text-white"
                            : "bg-white dark:bg-slate-900 border-slate-200/50 dark:border-slate-800 hover:bg-slate-50"
                        }`}
                      >
                        <div>
                          <p className="text-xs font-bold">{f.carrier}</p>
                          <p className={`text-[10px] ${selectedFlightOffer === f.carrier ? "text-indigo-200" : "text-slate-400 font-medium"}`}>
                            {f.duration} • {f.stops}
                          </p>
                        </div>
                        <span className="text-xs font-black">${f.price}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Simulated Hotel Search Engine */}
                <div className="bg-gradient-to-tr from-white to-slate-50/50 dark:from-slate-900 dark:to-slate-950/20 border border-slate-200/60 dark:border-slate-800/60 p-5 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-850 pb-2.5">
                    <span className="text-[10px] font-black uppercase text-indigo-500 tracking-wider">Active Room Specials</span>
                    <span className="text-[10px] font-bold text-slate-400">Synced via Lodging API</span>
                  </div>

                  <div className="space-y-2">
                    {plan.hotelRecommendations.map((hotel) => {
                      const estimatedNum = parseBudgetNumber(hotel.estimatedRate);
                      return (
                        <button
                          key={hotel.name}
                          onClick={() => setSelectedHotelOffer(hotel.name === selectedHotelOffer ? null : hotel.name)}
                          className={`w-full text-left p-3.5 rounded-xl border flex items-center justify-between cursor-pointer transition-all ${
                            selectedHotelOffer === hotel.name
                              ? "bg-indigo-600 border-indigo-600 text-white"
                              : "bg-white dark:bg-slate-900 border-slate-200/50 dark:border-slate-800 hover:bg-slate-50"
                          }`}
                        >
                          <div>
                            <p className="text-xs font-bold truncate max-w-[200px]">{hotel.name}</p>
                            <p className={`text-[10px] ${selectedHotelOffer === hotel.name ? "text-indigo-200" : "text-slate-400 font-medium"}`}>
                              {hotel.class} Star • Specially Discounted Room
                            </p>
                          </div>
                          <span className="text-xs font-black">${estimatedNum}/night</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Checkout / Booking Summary bar */}
              {(selectedFlightOffer || selectedHotelOffer) && (
                <div className="bg-indigo-500/10 border border-indigo-500/20 p-5 rounded-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-1">
                    <span className="text-[9px] font-black uppercase text-indigo-600 dark:text-indigo-400 tracking-widest block">Selected Specials Summary</span>
                    <p className="text-xs text-slate-700 dark:text-slate-300 font-bold">
                      {selectedFlightOffer && `Flight: ${selectedFlightOffer}`}
                      {selectedFlightOffer && selectedHotelOffer && " + "}
                      {selectedHotelOffer && `Hotel: ${selectedHotelOffer}`}
                    </p>
                  </div>

                  <button
                    onClick={() => {
                      const refId = "VGB-" + Math.floor(100000 + Math.random() * 900000);
                      showToast(`Booking Confirmed! Your Booking Reference is ${refId}`, "success");
                      setAlerts((prev) => [
                        { id: Date.now().toString(), text: `Booking confirmed! Ref: ${refId}. Flight & Lodging itineraries added to traveler alerts.`, type: "success" },
                        ...prev
                      ]);
                      setSelectedFlightOffer(null);
                      setSelectedHotelOffer(null);
                    }}
                    className="px-4.5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-black rounded-xl shadow-md cursor-pointer transition-all shrink-0 flex items-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    Complete Secure Reservation
                  </button>
                </div>
              )}
            </div>

            {/* Transportation Suggestions */}
            <div className="bg-slate-50 dark:bg-slate-950 border border-slate-200/50 dark:border-slate-900/60 p-5 rounded-2xl space-y-3">
              <h4 className="font-bold text-xs uppercase tracking-wider text-indigo-500 flex items-center gap-1.5">
                <Plane className="w-4 h-4" />
                Transit Suggestions
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {plan.transportationSuggestions.map((transit) => (
                  <div key={transit.type} className="space-y-1">
                    <h5 className="font-bold text-xs text-slate-800 dark:text-slate-100 uppercase">{transit.type}</h5>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">{transit.description}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Budget Estimator Component */}
            <BudgetCard budget={plan.estimatedBudget} moneySavingTips={plan.moneySavingTips} />
          </div>
        )}

        {/* TAB 4: PACKING & TIPS */}
        {(activeTab === "packing" && !window.matchMedia("print").matches) && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Interactive Packing Checklists */}
            <div className="lg:col-span-6 space-y-6">
              <div className="border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="font-sans font-bold text-lg text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <CheckSquare className="w-5 h-5 text-indigo-500" />
                  Travel Packing Checklist
                </h3>
              </div>

              <div className="space-y-6">
                {plan.packingChecklist.map((cat) => (
                  <div key={cat.category} className="space-y-3 bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-5 rounded-2xl">
                    <h4 className="font-bold text-sm text-slate-800 dark:text-slate-100 border-b border-slate-100 dark:border-slate-800 pb-2">
                      {cat.category}
                    </h4>

                    <div className="space-y-2">
                      {cat.items.map((item) => {
                        const isChecked = !!checkedItems[item];
                        return (
                          <button
                            key={item}
                            onClick={() => toggleCheckItem(item)}
                            className="flex items-center gap-2.5 w-full text-left text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-slate-900 cursor-pointer select-none py-1"
                          >
                            {isChecked ? (
                              <CheckSquare className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" />
                            ) : (
                              <Square className="w-4 h-4 text-slate-300 shrink-0" />
                            )}
                            <span className={isChecked ? "line-through text-slate-400 font-medium" : ""}>
                              {item}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* General Tips & Customs Side panel */}
            <div className="lg:col-span-6 space-y-8">
              {/* Emergency Contacts card */}
              <div className="bg-rose-500/10 border border-rose-500/20 text-rose-800 dark:text-rose-300 p-5 rounded-2xl space-y-3">
                <h4 className="font-bold text-xs uppercase tracking-wider text-rose-600 dark:text-rose-400 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" />
                  Emergency & Contacts
                </h4>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-[10px] text-rose-400 block font-medium">POLICE SERVICES</span>
                    <span className="font-bold flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-rose-400" />
                      {plan.emergencyContacts.police}
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-rose-400 block font-medium">AMBULANCE SERVICES</span>
                    <span className="font-bold flex items-center gap-1">
                      <Phone className="w-3.5 h-3.5 text-rose-400" />
                      {plan.emergencyContacts.ambulance}
                    </span>
                  </div>
                </div>
                {plan.emergencyContacts.notes && (
                  <p className="text-[10px] text-rose-500/90 leading-relaxed font-medium">
                    Notes: {plan.emergencyContacts.notes}
                  </p>
                )}
              </div>

              {/* Travel Guidelines */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-5 rounded-2xl space-y-4">
                <h4 className="font-bold text-xs uppercase tracking-wider text-indigo-500">
                  Essential Safety Guidelines
                </h4>
                <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {plan.safetyGuidelines.map((g, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="font-bold text-rose-500 shrink-0">•</span>
                      <span>{g}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Local Customs */}
              <div className="bg-white dark:bg-slate-900 border border-slate-200/60 dark:border-slate-800/60 p-5 rounded-2xl space-y-4">
                <h4 className="font-bold text-xs uppercase tracking-wider text-indigo-500">
                  Cultural Norms & Local Customs
                </h4>
                <ul className="space-y-2 text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  {plan.localCustoms.map((custom, idx) => (
                    <li key={idx} className="flex gap-2">
                      <span className="font-bold text-indigo-500 shrink-0">•</span>
                      <span>{custom}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modern High-Fidelity Custom Deletion Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop blur layer */}
          <div 
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm transition-opacity"
            onClick={() => !isDeleting && setShowDeleteConfirm(false)}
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
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="px-4.5 py-2.5 border border-slate-200 dark:border-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-all disabled:opacity-50 cursor-pointer"
              >
                Keep Journey
              </button>
              <button
                type="button"
                onClick={executeDeleteTrip}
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

      {/* Collaboration sharing Modal */}
      {showCollaborateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setShowCollaborateModal(false)} />
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl relative z-10 space-y-6">
            <div className="space-y-1.5">
              <h3 className="font-sans font-black text-lg text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                <Share2 className="w-5 h-5 text-indigo-500" />
                Collaborative Planning
              </h3>
              <p className="text-xs text-slate-400">Invite friends or co-planners to edit and update your travel itinerary together.</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-indigo-500 tracking-wider">Collaborator Email</label>
                <div className="flex gap-2">
                  <input
                    type="email"
                    value={collaboratorEmail}
                    onChange={(e) => setCollaboratorEmail(e.target.value)}
                    placeholder="explorer@domain.com"
                    className="flex-1 px-4 py-2.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <button
                    onClick={handleShareCollaborator}
                    disabled={isCollaborating || !collaboratorEmail}
                    className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer flex items-center gap-1 shrink-0"
                  >
                    {isCollaborating ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
                    <span>Invite</span>
                  </button>
                </div>
              </div>

              {/* Shared users lists */}
              <div className="space-y-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider block">Currently Shared With</span>
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  <div className="flex items-center gap-2 p-2 bg-slate-50 dark:bg-slate-950 rounded-xl text-xs font-semibold">
                    <div className="w-6 h-6 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-600 text-center font-bold text-[10px] flex items-center justify-center">ME</div>
                    <span className="text-slate-700 dark:text-slate-300">You (Owner)</span>
                  </div>
                  {trip.sharedWith?.map((email) => (
                    <div key={email} className="flex items-center justify-between p-2 bg-slate-50 dark:bg-slate-950 rounded-xl text-xs font-semibold">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-600 text-center font-bold text-[10px] flex items-center justify-center">CO</div>
                        <span className="text-slate-700 dark:text-slate-300 truncate max-w-[200px]">{email}</span>
                      </div>
                      <span className="text-[9px] uppercase font-bold text-indigo-500 bg-indigo-50 dark:bg-indigo-950/40 px-2 py-0.5 rounded-md">Editor</span>
                    </div>
                  ))}
                  {(!trip.sharedWith || trip.sharedWith.length === 0) && (
                    <p className="text-[11px] text-slate-400 font-medium italic py-2">No other co-planners invited yet.</p>
                  )}
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowCollaborateModal(false)}
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 transition-all cursor-pointer"
            >
              Close Panel
            </button>
          </div>
        </div>
      )}

      {/* Email Sharing Modal */}
      {showShareEmailModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setShowShareEmailModal(false)} />
          <div className="bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 rounded-3xl p-6 max-w-md w-full shadow-2xl relative z-10 space-y-6">
            <div className="space-y-1.5">
              <h3 className="font-sans font-black text-lg text-slate-900 dark:text-white tracking-tight flex items-center gap-2">
                <Mail className="w-5 h-5 text-indigo-500" />
                Email Travel Blueprint
              </h3>
              <p className="text-xs text-slate-400">Send a beautiful HTML layout of this curated itinerary directly to your inbox or client email addresses.</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-black uppercase text-indigo-500 tracking-wider">Recipient Email</label>
                <input
                  type="email"
                  value={shareEmailAddress}
                  onChange={(e) => setShareEmailAddress(e.target.value)}
                  placeholder="traveler@domain.com"
                  className="w-full px-4 py-2.5 bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Sample format preview */}
              <div className="bg-slate-50 dark:bg-slate-950 p-3.5 rounded-2xl border border-slate-100 dark:border-slate-850 space-y-2">
                <span className="text-[9px] font-black text-slate-400 uppercase tracking-wider block">Email Format Outline</span>
                <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed font-semibold">
                  📬 Subject: Your AI-Generated Vagabond Travel Itinerary to {trip.city} ({trip.country}) is ready! <br />
                  📄 Contains: Full daily schedules, hotels compare rates, packing checklists, and local dining links.
                </p>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setShowShareEmailModal(false)}
                className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-800 rounded-xl text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700 cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleShareEmail}
                disabled={isSharingEmail || !shareEmailAddress}
                className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-indigo-400 text-white font-bold text-xs rounded-xl shadow-md cursor-pointer flex items-center justify-center gap-1.5"
              >
                {isSharingEmail ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4" />
                    <span>Send Email</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Floating Chatbot Widget */}
      <div className="fixed bottom-6 right-6 z-50 print:hidden flex flex-col items-end gap-3.5">
        <AnimatePresence>
          {showChatbot && (
            <motion.div
              initial={{ opacity: 0, y: 30, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 30, scale: 0.95 }}
              className="w-[340px] sm:w-[380px] h-[480px] bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-800 rounded-3xl shadow-2xl flex flex-col justify-between overflow-hidden relative"
            >
              {/* Header */}
              <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 text-white px-5 py-4 flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center">
                    <Sparkles className="w-4 h-4 text-indigo-200 animate-pulse" />
                  </div>
                  <div>
                    <h4 className="text-xs font-black uppercase tracking-wider text-indigo-100">Luxury AI Assistant</h4>
                    <span className="text-[10px] font-bold text-indigo-300">Ask Travel Questions</span>
                  </div>
                </div>
                <button
                  onClick={() => setShowChatbot(false)}
                  className="text-white/60 hover:text-white font-bold text-lg cursor-pointer"
                >
                  ×
                </button>
              </div>

              {/* Chat Message Scroll Log */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-slate-50/50 dark:bg-slate-950/20">
                {chatMessages.map((msg, index) => (
                  <div
                    key={index}
                    className={`flex flex-col max-w-[85%] ${
                      msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"
                    }`}
                  >
                    <div
                      className={`p-3 rounded-2xl text-xs font-medium leading-relaxed shadow-sm ${
                        msg.sender === "user"
                          ? "bg-indigo-600 text-white rounded-br-none"
                          : "bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 rounded-bl-none border border-slate-200/50 dark:border-slate-800"
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}
                {isChatSending && (
                  <div className="flex items-center gap-2 mr-auto text-slate-400 bg-white dark:bg-slate-900 p-3 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-xs max-w-[85%]">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-indigo-500" />
                    <span className="text-[10px] font-bold">Wanderlust engine drafting answer...</span>
                  </div>
                )}
              </div>

              {/* Quick suggestion prompt chips */}
              <div className="px-3.5 py-1.5 flex gap-1.5 overflow-x-auto bg-slate-50 dark:bg-slate-950 border-t border-slate-150 dark:border-slate-850 shrink-0 select-none">
                {[
                  "Dining picks",
                  "Weather outfits",
                  "Transit help",
                  "Hidden gems"
                ].map((chip) => (
                  <button
                    key={chip}
                    onClick={() => {
                      setChatInput(`Tell me about ${chip} for our trip to ${trip.city}`);
                    }}
                    className="px-2.5 py-1 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[9px] font-black text-indigo-600 dark:text-indigo-400 uppercase tracking-wider rounded-full hover:bg-slate-50 shrink-0 cursor-pointer transition-all duration-150"
                  >
                    {chip}
                  </button>
                ))}
              </div>

              {/* Footer Form input */}
              <form onSubmit={handleChatSubmit} className="p-3 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-850 flex gap-2">
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Type a travel question..."
                  className="flex-1 px-3.5 py-2 bg-slate-50 dark:bg-slate-950 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-indigo-500 text-slate-800 dark:text-slate-200"
                />
                <button
                  type="submit"
                  disabled={isChatSending || !chatInput.trim()}
                  className="p-2 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-200 dark:disabled:bg-slate-800 disabled:text-slate-400 text-white rounded-xl cursor-pointer flex items-center justify-center shrink-0 transition-colors"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Toggle floating launcher button */}
        <button
          onClick={() => setShowChatbot(!showChatbot)}
          className="w-14 h-14 rounded-full bg-gradient-to-tr from-indigo-600 to-indigo-700 text-white flex items-center justify-center shadow-xl hover:scale-105 transition-transform duration-200 cursor-pointer relative"
        >
          {showChatbot ? (
            <span className="font-sans font-bold text-lg">×</span>
          ) : (
            <>
              <MessageSquare className="w-5.5 h-5.5" />
              <span className="absolute -top-1 -right-1 bg-rose-500 text-[8px] font-extrabold px-1.5 py-0.5 rounded-full border-2 border-white dark:border-slate-950 animate-bounce">AI</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
