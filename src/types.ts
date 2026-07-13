export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: string;
}

export interface WeatherInfo {
  climateType: string;
  expectedConditions: string;
  averageTemp: string;
  packingWeatherTip: string;
}

export interface ActivityPlan {
  title: string;
  description: string;
  estimatedCost: string;
}

export interface DayItinerary {
  dayNumber: number;
  title: string;
  morning: ActivityPlan;
  afternoon: ActivityPlan;
  evening: ActivityPlan;
}

export interface TouristAttraction {
  name: string;
  description: string;
  bestTime: string;
  googleMapsSearch: string;
}

export interface Restaurant {
  name: string;
  cuisine: string;
  description: string;
  recommendedDish: string;
  googleMapsSearch: string;
}

export interface LocalFood {
  name: string;
  description: string;
}

export interface HotelRecommendation {
  name: string;
  class: string;
  description: string;
  amenities: string[];
  estimatedRate: string;
}

export interface TransportationSuggestion {
  type: string;
  description: string;
}

export interface PackingCategory {
  category: string;
  items: string[];
}

export interface EstimatedBudget {
  accommodationCost: string;
  foodCost: string;
  activitiesCost: string;
  transportationCost: string;
  miscellaneousCost: string;
  totalCost: string;
}

export interface EmergencyContacts {
  police: string;
  ambulance: string;
  notes: string;
}

export interface HiddenGem {
  name: string;
  description: string;
}

export interface NearbyAttraction {
  name: string;
  distance: string;
  description: string;
}

export interface GeneratedPlan {
  tripSummary: string;
  bestTimeToVisit: string;
  weatherInformation: WeatherInfo;
  dailySchedule: DayItinerary[];
  touristAttractions: TouristAttraction[];
  restaurants: Restaurant[];
  localFood: LocalFood[];
  hotelRecommendations: HotelRecommendation[];
  transportationSuggestions: TransportationSuggestion[];
  estimatedBudget: EstimatedBudget;
  packingChecklist: PackingCategory[];
  travelTips: string[];
  safetyGuidelines: string[];
  emergencyContacts: EmergencyContacts;
  localCustoms: string[];
  moneySavingTips: string[];
  alternativeIndoorActivities: string[];
  hiddenGems: HiddenGem[];
  nearbyAttractions: NearbyAttraction[];
}

export interface Trip {
  id: string;
  userId: string;
  destination: string;
  country: string;
  city: string;
  startDate: string;
  endDate: string;
  numberOfTravelers: number;
  budget: string;
  tripType: string;
  accommodationPreference: string;
  transportationPreference: string;
  interests: string[];
  additionalNotes: string;
  generatedPlan: GeneratedPlan;
  isFavorite: boolean;
  viewedAt: string;
  createdAt: string;
  updatedAt: string;
  sharedWith?: string[];
  customImage?: string;
}

export interface AuthState {
  user: User | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}
