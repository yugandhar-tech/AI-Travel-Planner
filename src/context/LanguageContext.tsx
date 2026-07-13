import React, { createContext, useContext, useState, useEffect } from "react";

export type Language = "en" | "es" | "fr" | "te" | "hi";

interface TranslationDictionary {
  [key: string]: {
    en: string;
    es: string;
    fr: string;
    te: string;
    hi: string;
  };
}

const translations: TranslationDictionary = {
  // Navigation
  explore: {
    en: "Explore",
    es: "Explorar",
    fr: "Explorer",
    te: "అన్వేషించండి",
    hi: "खोजें"
  },
  about: {
    en: "About",
    es: "Acerca de",
    fr: "À propos",
    te: "గురించి",
    hi: "परिचय"
  },
  pricing: {
    en: "Pricing",
    es: "Precios",
    fr: "Tarification",
    te: "ధరలు",
    hi: "मूल्य निर्धारण"
  },
  dashboard: {
    en: "My Dashboard",
    es: "Mi Tablero",
    fr: "Mon Tableau",
    te: "నా డ్యాష్‌బోర్డ్",
    hi: "मेरा डैशबोर्ड"
  },
  get_started: {
    en: "Get Started",
    es: "Empezar",
    fr: "Commencer",
    te: "ప్రారంభించండి",
    hi: "शुरू करें"
  },
  log_in: {
    en: "Log In",
    es: "Iniciar Sesión",
    fr: "Connexion",
    te: "లాగిన్",
    hi: "लॉग इन"
  },
  sign_out: {
    en: "Sign Out",
    es: "Cerrar Sesión",
    fr: "Déconnexion",
    te: "లాగౌట్",
    hi: "साइन आउट"
  },
  my_profile: {
    en: "My Profile",
    es: "Mi Perfil",
    fr: "Mon Profil",
    te: "నా ప్రొఫైల్",
    hi: "मेरी प्रोफाइल"
  },

  // Dashboard & Planning
  welcome_back: {
    en: "Welcome back",
    es: "Bienvenido de nuevo",
    fr: "Bon retour",
    te: "మళ్ళీ స్వాగతం",
    hi: "स्वागत है"
  },
  plan_new_trip: {
    en: "Plan a New Journey",
    es: "Planificar un Nuevo Viaje",
    fr: "Planifier un Nouveau Voyage",
    te: "కొత్త ప్రయాణాన్ని ప్లాన్ చేయండి",
    hi: "नई यात्रा की योजना बनाएं"
  },
  your_active_itineraries: {
    en: "Your Active Itineraries",
    es: "Tus Itinerarios Activos",
    fr: "Vos Itineraires Actifs",
    te: "మీ క్రియాశీల ప్రయాణ ప్రణాళికలు",
    hi: "आपकी सक्रिय यात्रा योजनाएं"
  },
  destination: {
    en: "Destination",
    es: "Destino",
    fr: "Destination",
    te: "గమ్యస్థానం",
    hi: "गंतव्य"
  },
  duration: {
    en: "Duration",
    es: "Duración",
    fr: "Durée",
    te: "వ్యవధి",
    hi: "अवधि"
  },
  budget: {
    en: "Budget",
    es: "Presupuesto",
    fr: "Budget",
    te: "బడ్జెట్",
    hi: "बजट"
  },
  style: {
    en: "Style",
    es: "Estilo",
    fr: "Style",
    te: "శైలి",
    hi: "शैली"
  },
  travelers: {
    en: "Travelers",
    es: "Viajeros",
    fr: "Voyageurs",
    te: "ప్రయాణికులు",
    hi: "यात्री"
  },

  // Trip Details Tabs
  daily_itinerary: {
    en: "Daily Itinerary",
    es: "Itinerario Diario",
    fr: "Itinéraire Quotidien",
    te: "రోజువారీ ప్రయాణ కార్యక్రమం",
    hi: "दैनिक कार्य-सूची"
  },
  sights_diners: {
    en: "Sights & Diners",
    es: "Atracciones y Cenas",
    fr: "Sites et Restaurants",
    te: "సందర్శన స్థలాలు & భోజనశాలలు",
    hi: "दर्शनीय स्थल और भोजन"
  },
  lodging_budget: {
    en: "Lodging & Budget",
    es: "Alojamiento y Presupuesto",
    fr: "Hébergement et Budget",
    te: "వసతి & బడ్జెట్",
    hi: "आवास और बजट"
  },
  packing_tips: {
    en: "Packing & Tips",
    es: "Equipaje y Consejos",
    fr: "Bagages et Conseils",
    te: "ప్యాకింగ్ & చిట్కాలు",
    hi: "पैकिंग और युक्तियाँ"
  },

  // Chatbot & Sharing
  ask_assistant: {
    en: "Ask AI Assistant",
    es: "Preguntar al Asistente",
    fr: "Demander à l'Assistant",
    te: "AI అసిస్టెంట్ ని అడగండి",
    hi: "एआई सहायक से पूछें"
  },
  share_with_collaborators: {
    en: "Share & Collaborate",
    es: "Compartir y Colaborar",
    fr: "Partager et Collaborer",
    te: "భాగస్వామ్యం & సహకారం",
    hi: "साझा और सहयोग करें"
  },
  email_itinerary: {
    en: "Email Itinerary",
    es: "Enviar por Correo",
    fr: "Envoyer par E-mail",
    te: "ఇమెయిల్ ప్రయాణ ప్రణాళిక",
    hi: "यात्रा कार्यक्रम ईमेल करें"
  },
  analytics: {
    en: "Analytics",
    es: "Analítica",
    fr: "Analytique",
    te: "విశ్లేషణలు",
    hi: "विश्लेषण"
  }
};

interface LanguageContextProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextProps | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    const saved = localStorage.getItem("vagabond_language");
    return (saved as Language) || "en";
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem("vagabond_language", lang);
  };

  const t = (key: string): string => {
    const entry = translations[key];
    if (!entry) return key;
    return entry[language] || entry["en"];
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }
  return context;
}
