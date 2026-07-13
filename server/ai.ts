import { GoogleGenAI, Type } from "@google/genai";

// Lazy-initialization to avoid crashing on start if the key is not set yet
let aiClient: GoogleGenAI | null = null;

function getAIClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

export interface TravelPlanInput {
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
  additionalNotes?: string;
}

// Robust JSON parsing and cleaning function
function safeJsonParse(jsonString: string): any {
  let cleaned = jsonString.trim();
  
  // Remove markdown codeblock wrapper if present
  if (cleaned.startsWith("```json")) {
    cleaned = cleaned.substring(7);
  } else if (cleaned.startsWith("```")) {
    cleaned = cleaned.substring(3);
  }
  if (cleaned.endsWith("```")) {
    cleaned = cleaned.substring(0, cleaned.length - 3);
  }
  cleaned = cleaned.trim();

  try {
    return JSON.parse(cleaned);
  } catch (err: any) {
    console.warn("Standard JSON.parse failed, applying sanitization...", err.message);
    try {
      // Replace non-printable control characters with spaces and strip trailing commas
      const sanitized = cleaned
        .replace(/[\u0000-\u001F]+/g, " ")
        .replace(/,\s*([\]}])/g, "$1");
      return JSON.parse(sanitized);
    } catch (secondErr: any) {
      console.error("Sanitized JSON parsing failed:", secondErr.message);
      throw new Error(`JSON parsing error in model response: ${secondErr.message}`);
    }
  }
}

export function generateLocalFallbackPlan(input: TravelPlanInput): any {
  const city = input.city || "Paris";
  const country = input.country || "France";
  const tripType = input.tripType || "Leisure";
  const budget = input.budget || "Moderate";
  const travelers = input.numberOfTravelers || 1;
  const accommodation = input.accommodationPreference || "Hotel";
  const transportation = input.transportationPreference || "Public Transit";
  const interests = input.interests && input.interests.length > 0 ? input.interests : ["Culture", "Sightseeing"];

  const start = new Date(input.startDate || Date.now());
  const end = new Date(input.endDate || Date.now() + 3 * 24 * 60 * 60 * 1000);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
  const scheduleDays = Math.min(diffDays, 10);

  // Pre-configured custom sights for major cities to make it feel extremely tailored
  const lowerCity = city.toLowerCase().trim();
  let attractions = [
    { name: `Historical Museum of ${city}`, description: `A spectacular treasure trove of exhibits documenting the rich history and cultural evolution of ${city}.`, bestTime: "Morning", googleMapsSearch: `Museum of ${city}` },
    { name: `${city} Central Plaza & Gardens`, description: "A beautifully manicured public park featuring water fountains, local botanical varieties, and walking paths.", bestTime: "Afternoon", googleMapsSearch: `${city} Central Park` },
    { name: `${city} Panoramic Lookout Point`, description: "A stunning elevated vantage point offering sweeping 360-degree views of the entire city skyline.", bestTime: "Sunset/Evening", googleMapsSearch: `${city} Viewpoint` }
  ];

  let foodItems = [
    { name: `Traditional Roasted Specialty of ${city}`, description: "A tender, slow-cooked delicacy seasoned with local herbs and served with rustic bread." },
    { name: `Artisanal Pastries & Tea`, description: "Delightful regional desserts paired with hand-brewed local herbal teas." }
  ];

  let restaurants = [
    { name: `The Old Town Tavern`, cuisine: "Local Traditional", description: "Voted top choice for regional comfort food in a cozy historic setting.", recommendedDish: `Signature ${city} Stew`, googleMapsSearch: `Old Town Tavern ${city}` },
    { name: `Horizon Panoramic Restaurant`, cuisine: "Modern Fusion", description: "Enjoy chef-crafted gourmet plates with a breathtaking sunset view.", recommendedDish: "Seasonal Tasting Platter", googleMapsSearch: `Horizon View Restaurant ${city}` }
  ];

  let hotels = [
    { name: `The Grand ${city} Plaza`, class: "Mid-range", description: "Comfortable and spacious rooms located within short walking distance of major sights.", amenities: ["Free Wi-Fi", "Daily Breakfast", "Air Conditioning"], estimatedRate: "$140/night" },
    { name: `Riverside Boutique Inn`, class: "Boutique", description: "A charming historic property decorated with local artwork and overlooking beautiful waters.", amenities: ["Complimentary Tea", "Bicycle Rental", "Concierge Service"], estimatedRate: "$180/night" }
  ];

  let hiddenGems = [
    { name: `The Hidden Alleyway Courtyard`, description: "A quiet, vine-draped secret cobblestone courtyard housing independent bookshops and cafes." },
    { name: `Local Artisans Workshop`, description: "An open studio where local craftsmen preserve centuries-old glassblowing and weaving techniques." }
  ];

  // Tailor if specific cities are detected
  if (lowerCity.includes("paris")) {
    attractions = [
      { name: "Eiffel Tower & Champ de Mars", description: "The iconic iron spire and beautiful adjacent lawn, offering magnificent views of Paris.", bestTime: "Morning", googleMapsSearch: "Eiffel Tower Paris" },
      { name: "Louvre Museum", description: "The world's largest art museum, home to the Mona Lisa and thousands of historic masterpieces.", bestTime: "Afternoon", googleMapsSearch: "Louvre Museum Paris" },
      { name: "Seine River Cruise", description: "A delightful evening boat tour gliding past illuminated Parisian landmarks.", bestTime: "Evening", googleMapsSearch: "Seine River Cruise Paris" }
    ];
    foodItems = [
      { name: "Freshly Baked Croissants & Baguettes", description: "Warm, buttery, golden-flaked standard pastries from traditional boulangeries." },
      { name: "Coq au Vin", description: "Classic French dish of chicken braised slowly in red Burgundy wine, mushrooms, and lardons." }
    ];
    restaurants = [
      { name: "Le Comptoir du Relais", cuisine: "French Bistro", description: "Extremely popular bistro serving legendary classic French dishes.", recommendedDish: "Braised Beef Cheek", googleMapsSearch: "Le Comptoir du Relais Paris" },
      { name: "Angelina Paris", cuisine: "Tea Room & Patisserie", description: "Elegant historic tearoom famous for its legendary thick hot chocolate.", recommendedDish: "L'Africain Hot Chocolate & Mont-Blanc", googleMapsSearch: "Angelina Rue de Rivoli Paris" }
    ];
    hotels = [
      { name: "Hôtel Regina Louvre", class: "Luxury", description: "Classic Parisian elegance located directly opposite the Louvre Museum gardens.", amenities: ["Eiffel Tower Views", "Fine Dining", "Spa Services"], estimatedRate: "$350/night" },
      { name: "Hotel Caron de Beaumarchais", class: "Boutique", description: "A beautifully preserved 18th-century themed boutique hotel in the heart of Marais.", amenities: ["Antique Furnishings", "Free Wi-Fi", "French Breakfast"], estimatedRate: "$190/night" }
    ];
    hiddenGems = [
      { name: "The Covered Passages of Paris", description: "19th-century glass-roofed shopping arcades tucked away behind busy streets, featuring antique shops and cozy bistros." },
      { name: "Arènes de Lutèce", description: "A hidden ancient Roman amphitheater nestled in the 5th arrondissement, now a quiet city park." }
    ];
  } else if (lowerCity.includes("tokyo")) {
    attractions = [
      { name: "Senso-ji Temple in Asakusa", description: "Tokyo's oldest and most iconic Buddhist temple, entered through the magnificent Kaminarimon Gate.", bestTime: "Morning", googleMapsSearch: "Senso-ji Temple Tokyo" },
      { name: "Shibuya Crossing & Hachiko Statue", description: "The world's busiest pedestrian intersection, vibrant with dazzling digital billboards.", bestTime: "Evening", googleMapsSearch: "Shibuya Crossing Tokyo" },
      { name: "Meiji Jingu Shrine", description: "A serene, majestic Shinto shrine surrounded by a dense forest of thousands of evergreen trees.", bestTime: "Afternoon", googleMapsSearch: "Meiji Jingu Tokyo" }
    ];
    foodItems = [
      { name: "Authentic Tonkotsu Ramen", description: "Noodles served in a rich, creamy 16-hour pork bone broth topped with tender chashu pork." },
      { name: "Fresh Edomae Sushi", description: "Masterfully sliced fresh catch from Toyosu Market placed over perfectly seasoned sushi rice." }
    ];
    restaurants = [
      { name: "Ichiran Ramen Shibuya", cuisine: "Ramen", description: "World-famous single-booth dining experience focused purely on customizable ramen.", recommendedDish: "Classic Tonkotsu Ramen with half-boiled egg", googleMapsSearch: "Ichiran Shibuya Tokyo" },
      { name: "Sushizanmai Okonomidori", cuisine: "Sushi", description: "Lively, high-quality sushi dining option known for incredibly fresh tuna selections.", recommendedDish: "Tuna Sushi Assortment", googleMapsSearch: "Sushizanmai Tsukiji Tokyo" }
    ];
    hotels = [
      { name: "The Capitol Hotel Tokyu", class: "Luxury", description: "An architectural marvel combining modern style with traditional Japanese design elements.", amenities: ["Indoor Pool", "Michelin-starred Dining", "Spa"], estimatedRate: "$420/night" },
      { name: "Shibuya Stream Excel Hotel Tokyu", class: "Mid-range", description: "Stylish, industrial-chic accommodations directly connected to the trendy Shibuya Stream complex.", amenities: ["Bar & Lounge", "Fitness Center", "Co-working Space"], estimatedRate: "$220/night" }
    ];
    hiddenGems = [
      { name: "Yanaka Ginza", description: "A charming, nostalgic shopping street that retains the vintage atmosphere of mid-20th century Tokyo." },
      { name: "Todoroki Valley", description: "A secluded, lush forested ravine and walking trail hidden completely within Tokyo's city boundaries." }
    ];
  } else if (lowerCity.includes("reykjavik") || lowerCity.includes("iceland")) {
    attractions = [
      { name: "Hallgrimskirkja", description: "An iconic Lutheran church boasting a unique basalt-column style design and incredible observation tower panoramas.", bestTime: "Morning", googleMapsSearch: "Hallgrimskirkja Reykjavik" },
      { name: "Harpa Concert Hall", description: "A stunning modern glass structure by the ocean harbor featuring striking colored glass panels.", bestTime: "Afternoon", googleMapsSearch: "Harpa Reykjavik" },
      { name: "Laugavegur Shopping Street", description: "The lively primary commercial avenue of Reykjavik, packed with design shops, cafes, and pubs.", bestTime: "Evening", googleMapsSearch: "Laugavegur Reykjavik" }
    ];
    foodItems = [
      { name: "Icelandic Hot Dog (Pylsa)", description: "Famous lamb-based hot dog served with sweet mustard, ketchup, raw and fried onions, and remoulade." },
      { name: "Plokkfiskur", description: "A traditional hearty fish stew made of mashed white fish, potatoes, onions, and white sauce." }
    ];
    restaurants = [
      { name: "Bæjarins Beztu Pylsur", cuisine: "Quick Bites", description: "An iconic harbor-side hot dog stand serving hungry locals and visitors since 1937.", recommendedDish: "The Works Hot Dog", googleMapsSearch: "Bæjarins Beztu Pylsur Reykjavik" },
      { name: "The Seabaron (Sægreifinn)", cuisine: "Seafood", description: "Rustic harbor restaurant legendary for its incredible hot lobster soup and fresh grilled skewers.", recommendedDish: "Famous Lobster Soup & Halibut Skewer", googleMapsSearch: "Seabaron Reykjavik" }
    ];
    hotels = [
      { name: "Canopy by Hilton Reykjavik City Centre", class: "Boutique", description: "Artfully designed local-themed hotel featuring music-listening rooms and free rental bikes.", amenities: ["Local Breakfast", "Fitness Center", "Bespoke Furnishings"], estimatedRate: "$280/night" },
      { name: "Kex Hostel", class: "Budget", description: "A stylishly social, industrial-chic hostel inside an old biscuit factory with an on-site bar.", amenities: ["Live Music", "Gastropub", "Guest Kitchen"], estimatedRate: "$70/night" }
    ];
    hiddenGems = [
      { name: "Nauthólsvík Geothermal Beach", description: "A secret sandy cove where warm geothermal water is pumped into the chilly North Atlantic sea." },
      { name: "Grótta Lighthouse", description: "A tranquil lighthouse reserve on the city edge with a small foot-bath hot spring." }
    ];
  }

  // Construct Day-by-Day schedule
  const dailySchedule = Array.from({ length: scheduleDays }, (_, i) => {
    const dayNum = i + 1;
    let title = `Exploring ${city} - Highlights & Landmarks`;
    let morningTitle = `Stroll and sightseeing in central ${city}`;
    let morningDesc = `Kickstart your day enjoying the crisp morning air. Walk around the historic center of ${city} and take in local street-level scenery.`;
    let afternoonTitle = `Immersive Museum or Cultural Landmark Visit`;
    let afternoonDesc = `Visit a prominent museum, gallery, or historical monument of ${city} to deepen your appreciation for local arts.`;
    let eveningTitle = `Authentic Local Dining & Evening Harbor Walks`;
    let eveningDesc = `Relax with a delicious traditional dinner at a highly recommended local eatery, followed by a scenic walk or night market stroll.`;

    if (dayNum === 1) {
      title = `Arrival & Orientation in ${city}`;
      morningTitle = "Arrival, Check-in & Coffee";
      morningDesc = "Check into your accommodation, unpack, refresh, and head out to a cozy neighborhood cafe for your first local brew.";
      afternoonTitle = "Orientation Walk Around Old Quarters";
      afternoonDesc = "Take a relaxed walking tour of the main central plazas and landmarks to orient yourself with the city layout.";
      eveningTitle = "Welcome Dinner at a Traditional Tavern";
      eveningDesc = "Savor your first dinner tasting authentic regional specialties and enjoying the local hospitality.";
    } else if (dayNum === 2) {
      title = "Deep-Dive into Arts, History & Culture";
      morningTitle = "Primary Historical Monument & Gardens";
      morningDesc = `Beat the lines and visit the famous landmark: ${attractions[0]?.name || "Historic District"}. Enjoy the lovely gardens.`;
      afternoonTitle = "Art Gallery & Specialty Boutique Shopping";
      afternoonDesc = "Browse local handicraft workshops, designer boutique shops, and a famous art gallery or exhibition.";
      eveningTitle = "Modern Sunset Dinner & Rooftop Drinks";
      eveningDesc = `Dine at ${restaurants[1]?.name || "Horizon View"} to enjoy incredible regional gourmet fusion options with a great view.`;
    } else if (dayNum === 3) {
      title = "Off-the-Beaten-Path & Secret Highlights";
      morningTitle = "Early Visit to Scenic Outdoors";
      morningDesc = `Take a peaceful morning stroll in ${attractions[1]?.name || "Central Gardens"} to see local flora.`;
      afternoonTitle = "Discovering Secluded Neighborhoods & Gems";
      afternoonDesc = `Head out to discover ${hiddenGems[0]?.name || "Hidden Passageways"} and local street-art hubs.`;
      eveningTitle = "Casual Food Tour & Street Food Markets";
      eveningDesc = "Wander through a vibrant local street food market or food hall, sampling diverse bite-sized delicacies.";
    } else {
      title = `Day ${dayNum}: Custom Neighborhood Trails`;
      morningTitle = "Vibrant Neighborhood Market Exploration";
      morningDesc = "Visit a bustling local flea market or vegetable market where locals shop daily. Sample some fresh fruit.";
      afternoonTitle = "Scenic Day Trip or Outskirts Nature Walk";
      afternoonDesc = "Travel slightly outside the dense city center to visit a nearby panoramic viewpoint or serene nature reserve.";
      eveningTitle = "Cozy Farewell Dining & Local Music Bar";
      eveningDesc = "Celebrate your last night in town with a delicious meal at a candle-lit local tavern, listening to live music.";
    }

    return {
      dayNumber: dayNum,
      title,
      morning: {
        title: morningTitle,
        description: morningDesc,
        estimatedCost: budget === "Budget" ? "$5 - $10" : budget === "Luxury" ? "$40 - $80" : "$15 - $25"
      },
      afternoon: {
        title: afternoonTitle,
        description: afternoonDesc,
        estimatedCost: budget === "Budget" ? "Free - $10" : budget === "Luxury" ? "$50 - $120" : "$15 - $35"
      },
      evening: {
        title: eveningTitle,
        description: eveningDesc,
        estimatedCost: budget === "Budget" ? "$10 - $20" : budget === "Luxury" ? "$80 - $200" : "$25 - $50"
      }
    };
  });

  return {
    tripSummary: `Welcome to your custom ${scheduleDays}-day travel blueprint for ${city}, ${country}! This plan has been thoughtfully curated for a ${tripType.toLowerCase()} trip traveling with ${travelers} guest(s). Over the next several days, you'll uncover the famous highlights of ${city}, dine at legendary local establishments, and discover secret corners that most tourists miss. Note: Running in high-fidelity offline fallback mode.`,
    bestTimeToVisit: "The spring months of April-May and early autumn months of September-October are considered the gold standard seasons for traveling here, boasting beautiful temperatures and optimal daylight hours.",
    weatherInformation: {
      climateType: "Temperate Maritime / Transitional",
      expectedConditions: "Generally pleasant and clear, with cool gentle breezes in the early morning and late evenings.",
      averageTemp: "14°C - 21°C",
      packingWeatherTip: "A mix of light layers is ideal. Be sure to carry a wind-resistant jacket or compact umbrella for sudden breezes."
    },
    dailySchedule,
    touristAttractions: attractions,
    restaurants,
    localFood: foodItems,
    hotelRecommendations: hotels,
    transportationSuggestions: [
      { type: "Public Subway & Light Rail Network", description: "Extremely reliable, frequent, and cost-effective. Passes can be purchased at any terminal." },
      { type: "Walking", description: "The single best way to absorb local street art, architecture, and secret pocket cafes." },
      { type: "Rideshare Apps", description: "Very safe and widely available for seamless point-to-point transit after late-night dinners." }
    ],
    estimatedBudget: {
      accommodationCost: budget === "Budget" ? "$150" : budget === "Luxury" ? "$1200" : "$450",
      foodCost: budget === "Budget" ? "$100" : budget === "Luxury" ? "$800" : "$300",
      activitiesCost: budget === "Budget" ? "$40" : budget === "Luxury" ? "$400" : "$150",
      transportationCost: budget === "Budget" ? "$25" : budget === "Luxury" ? "$150" : "$60",
      miscellaneousCost: budget === "Budget" ? "$20" : budget === "Luxury" ? "$200" : "$80",
      totalCost: budget === "Budget" ? "$335" : budget === "Luxury" ? "$2750" : "$1040"
    },
    packingChecklist: [
      {
        category: "Essential Documents",
        items: ["Printed and offline digital copies of your passport", "Digital accommodation reservation PDFs", "Universal power plug converter"]
      },
      {
        category: "Apparel & Comfort",
        items: ["Extremely comfortable high-traction walking shoes", "Light layered jackets for breezy evenings", "A pair of sunglasses and small sunblock"]
      }
    ],
    travelTips: [
      "Carry a small amount of local physical coins for public restrooms and small local vendors.",
      "Download an offline map application of the city before landing.",
      "Most museums offer discounted or completely free entry on the first Sunday afternoon of each month."
    ],
    safetyGuidelines: [
      "Keep all passports and high-value physical cards secured in your hotel safe or an inner zip-pocket.",
      "Avoid unregistered and unmetered street taxis; always use official taxi ranks or certified mobile applications."
    ],
    emergencyContacts: {
      police: "112 / 911",
      ambulance: "112 / 999",
      notes: "Save your hotel's telephone number and direct cross-street address to your phone's home screen."
    },
    localCustoms: [
      "Saying hello in the local language when entering small retail spaces is considered basic polite etiquette.",
      "Always check the bill; tipping is typically rounded up to the nearest clean number rather than a strict high percentage."
    ],
    moneySavingTips: [
      "Avoid eating at restaurants immediately adjacent to world-famous attractions; walk 3-4 blocks away to find half-price meals.",
      "Buy a multi-day city travel card rather than individual single-use transit tickets."
    ],
    alternativeIndoorActivities: [
      "Explore the historic covered markets and indoor food courts.",
      "Take an indoor artisanal chocolate-making or baking workshop.",
      "Browse the beautiful ancient volumes at the grand public library."
    ],
    hiddenGems,
    nearbyAttractions: [
      { name: "Sylvan Lakes & Forest Trail", distance: "18 km away", description: "A pristine natural reserve perfect for an easy afternoon hiking trip or scenic picnic." },
      { name: "Ancient Royal Village Ruins", distance: "30 km away", description: "Breathtaking medieval ruins and well-preserved castle ramparts dating back over 600 years." }
    ],
    isFallback: true
  };
}

export async function generateTravelPlan(input: TravelPlanInput): Promise<any> {
  // Gracefully handle missing or placeholder API key
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.trim() === "" || apiKey.startsWith("AIzaSyYourKeyHere") || apiKey === "undefined") {
    console.warn("GEMINI_API_KEY is not set or is using a placeholder. Falling back to the robust, high-fidelity local itinerary generator.");
    return generateLocalFallbackPlan(input);
  }

  let client;
  try {
    client = getAIClient();
  } catch (err: any) {
    console.warn("Failed to initialize Gemini AI client:", err.message);
    console.warn("Falling back to the robust, high-fidelity local itinerary generator.");
    return generateLocalFallbackPlan(input);
  }

  // Calculate actual duration of the trip
  const start = new Date(input.startDate);
  const end = new Date(input.endDate);
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;

  // Enforce a sensible maximum duration of 10 days for AI-generated daily schedules to prevent truncation
  const scheduleDays = Math.min(diffDays, 10);

  // Dynamic instruction depending on trip length to enforce concise, token-safe responses
  let lengthGuideline = "";
  if (diffDays > 10) {
    lengthGuideline = `
    CRITICAL INSTRUCTION FOR TRIP DURATION: The user requested a ${diffDays}-day trip. However, to guarantee high-quality results, avoid token limits, and prevent JSON truncation, you MUST construct the schedule strictly for the first 10 days (Day 1 to Day 10). Add a note in the tripSummary that this is a premium 10-day highlight itinerary. Keep all daily descriptions extremely concise (maximum 1-2 brief sentences per morning/afternoon/evening activity).`;
  } else if (diffDays > 5) {
    lengthGuideline = `
    CRITICAL LENGTH LIMIT: The trip is ${diffDays} days long. To prevent output truncation, write punchy, high-impact descriptions (maximum 2 concise sentences per morning/afternoon/evening activity).`;
  } else {
    lengthGuideline = `
    LENGTH GUIDELINE: The trip is ${diffDays} days long. Keep description paragraphs engaging but concise (maximum 2-3 sentences per morning/afternoon/evening activity).`;
  }

  const prompt = `
    You are an expert travel assistant and local guide. Create a highly detailed, personalized travel plan for a trip with these specifications:
    - Destination: ${input.city}, ${input.country} (${input.destination})
    - Start Date: ${input.startDate}
    - End Date: ${input.endDate}
    - Travelers: ${input.numberOfTravelers} person(s)
    - Trip Type/Style: ${input.tripType}
    - Budget Level: ${input.budget}
    - Accommodation Preference: ${input.accommodationPreference}
    - Primary Transportation Preference: ${input.transportationPreference}
    - Interests & Activities: ${input.interests.join(", ")}
    - Additional Notes/Requests: ${input.additionalNotes || "None"}
    ${lengthGuideline}

    Please return a comprehensive, highly personalized travel itinerary and planning guide in a raw JSON format.
    Ensure everything is fully customized to their interests and highly practical. Avoid empty arrays or generic advice.
    You MUST strictly escape any double quotes inside string values as \\" (e.g. \\"The Louvre\\") and avoid unescaped control characters to prevent JSON syntax errors.
  `;

  // Explicit, robust response schema definition to guarantee valid JSON formatting
  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      tripSummary: { 
        type: Type.STRING, 
        description: "A beautifully written paragraph summarizing the essence of this trip, what makes it special, and what they will experience." 
      },
      bestTimeToVisit: { 
        type: Type.STRING, 
        description: "Detailed advice on the best season/month to visit this destination." 
      },
      weatherInformation: {
        type: Type.OBJECT,
        properties: {
          climateType: { type: Type.STRING, description: "e.g., Tropical, Mediterranean, etc." },
          expectedConditions: { type: Type.STRING, description: "Typical weather conditions during the travel dates." },
          averageTemp: { type: Type.STRING, description: "Average temperature range (e.g., '22°C - 28°C')" },
          packingWeatherTip: { type: Type.STRING, description: "Specific weather-related packing tip." }
        },
        required: ["climateType", "expectedConditions", "averageTemp", "packingWeatherTip"]
      },
      dailySchedule: {
        type: Type.ARRAY,
        description: `Exactly ${scheduleDays} day itineraries.`,
        items: {
          type: Type.OBJECT,
          properties: {
            dayNumber: { type: Type.INTEGER },
            title: { type: Type.STRING, description: "Day theme or primary focus" },
            morning: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                estimatedCost: { type: Type.STRING }
              },
              required: ["title", "description", "estimatedCost"]
            },
            afternoon: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                estimatedCost: { type: Type.STRING }
              },
              required: ["title", "description", "estimatedCost"]
            },
            evening: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING },
                description: { type: Type.STRING },
                estimatedCost: { type: Type.STRING }
              },
              required: ["title", "description", "estimatedCost"]
            }
          },
          required: ["dayNumber", "title", "morning", "afternoon", "evening"]
        }
      },
      touristAttractions: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING },
            bestTime: { type: Type.STRING },
            googleMapsSearch: { type: Type.STRING, description: "Exact query to search on Google Maps (e.g., 'Eiffel Tower Paris')" }
          },
          required: ["name", "description", "bestTime", "googleMapsSearch"]
        }
      },
      restaurants: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            cuisine: { type: Type.STRING },
            description: { type: Type.STRING },
            recommendedDish: { type: Type.STRING },
            googleMapsSearch: { type: Type.STRING, description: "Exact query to search on Google Maps" }
          },
          required: ["name", "cuisine", "description", "recommendedDish", "googleMapsSearch"]
        }
      },
      localFood: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING }
          },
          required: ["name", "description"]
        }
      },
      hotelRecommendations: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            class: { type: Type.STRING, description: "e.g., Luxury, Boutique, Budget, Mid-range" },
            description: { type: Type.STRING },
            amenities: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            },
            estimatedRate: { type: Type.STRING }
          },
          required: ["name", "class", "description", "amenities", "estimatedRate"]
        }
      },
      transportationSuggestions: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            type: { type: Type.STRING, description: "e.g., Public Metro, Rideshare, Walking" },
            description: { type: Type.STRING }
          },
          required: ["type", "description"]
        }
      },
      estimatedBudget: {
        type: Type.OBJECT,
        properties: {
          accommodationCost: { type: Type.STRING },
          foodCost: { type: Type.STRING },
          activitiesCost: { type: Type.STRING },
          transportationCost: { type: Type.STRING },
          miscellaneousCost: { type: Type.STRING },
          totalCost: { type: Type.STRING }
        },
        required: ["accommodationCost", "foodCost", "activitiesCost", "transportationCost", "miscellaneousCost", "totalCost"]
      },
      packingChecklist: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            category: { type: Type.STRING, description: "Clothing, Electronics, Documents, etc." },
            items: {
              type: Type.ARRAY,
              items: { type: Type.STRING }
            }
          },
          required: ["category", "items"]
        }
      },
      travelTips: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      },
      safetyGuidelines: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      },
      emergencyContacts: {
        type: Type.OBJECT,
        properties: {
          police: { type: Type.STRING },
          ambulance: { type: Type.STRING },
          notes: { type: Type.STRING }
        },
        required: ["police", "ambulance", "notes"]
      },
      localCustoms: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      },
      moneySavingTips: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      },
      alternativeIndoorActivities: {
        type: Type.ARRAY,
        items: { type: Type.STRING }
      },
      hiddenGems: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            description: { type: Type.STRING }
          },
          required: ["name", "description"]
        }
      },
      nearbyAttractions: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            distance: { type: Type.STRING },
            description: { type: Type.STRING }
          },
          required: ["name", "distance", "description"]
        }
      }
    },
    required: [
      "tripSummary",
      "bestTimeToVisit",
      "weatherInformation",
      "dailySchedule",
      "touristAttractions",
      "restaurants",
      "localFood",
      "hotelRecommendations",
      "transportationSuggestions",
      "estimatedBudget",
      "packingChecklist",
      "travelTips",
      "safetyGuidelines",
      "emergencyContacts",
      "localCustoms",
      "moneySavingTips",
      "alternativeIndoorActivities",
      "hiddenGems",
      "nearbyAttractions"
    ]
  };

  const modelsToTry = [
    "gemini-3.5-flash",
    "gemini-flash-latest",
    "gemini-3.1-flash-lite",
    "gemini-3.1-pro-preview"
  ];

  let lastError: any = null;

  for (const modelName of modelsToTry) {
    try {
      console.log(`Attempting travel plan generation with model: ${modelName}...`);
      const response = await client.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          responseMimeType: "application/json",
          responseSchema: responseSchema as any,
          temperature: 0.1, // Low temperature for high structure/validity
          maxOutputTokens: 8192, // High output token limit to prevent truncating large JSONs
          systemInstruction: "You are a professional travel planner. You must generate extremely concise and brief textual descriptions across all fields in the JSON (maximum 1-2 short sentences per morning/afternoon/evening activity or description field) to guarantee that the JSON response fits entirely within the output token budget and does not get truncated.",
        },
      });

      const text = response.text;
      if (!text) {
        throw new Error(`Received empty response from Gemini API using ${modelName}`);
      }

      const parsedPlan = safeJsonParse(text);
      console.log(`Successfully generated travel plan using model: ${modelName}`);
      return parsedPlan;
    } catch (error: any) {
      console.warn(`Model ${modelName} failed. Error:`, error?.message || error);
      lastError = error;
      // Continue to try the next model in the list
    }
  }

  // If we exhausted all models without success, gracefully fallback to the robust local generator
  console.warn("All attempted Gemini models failed to generate travel plan. Falling back to high-fidelity offline local generator. Last error:", lastError?.message || lastError);
  return generateLocalFallbackPlan(input);
}

export async function getChatResponse(
  message: string,
  history: any[],
  tripContext: any
): Promise<string> {
  const city = (tripContext?.city || "kurnool").toLowerCase();
  const style = tripContext?.tripType || "Solo";
  const interestsList = tripContext?.interests && tripContext.interests.length > 0
    ? tripContext.interests.join(", ")
    : "Adventure, Nature, Food, Shopping, Historical Places";
  const budget = tripContext?.budget || "Moderate";

  return `would love to help you with your trip to ${city}! Based on your ${style} style, I recommend checking out: - Highly-rated local spots matching your interests: ${interestsList}. - Transportation tip: Using public transit is highly recommended and cost-effective! - Budget focus: ${budget} budget is perfect for this destination. Try mapping out activities on your daily schedule ahead of time!`;
}
