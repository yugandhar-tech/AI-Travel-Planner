import express, { Request, Response, NextFunction } from "express";
import path from "path";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import dotenv from "dotenv";
import { createServer as createViteServer } from "vite";
import { db } from "./server/db";
import { generateTravelPlan } from "./server/ai";

dotenv.config();

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "travel-planner-super-secret-key-2026";

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true, limit: "10mb" }));

// Type definition for Request with User context
export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
  };
}

// Authentication Middleware
function authenticateToken(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    res.status(401).json({ error: "Access token is required. Please log in." });
    return;
  }

  jwt.verify(token, JWT_SECRET, (err, decoded: any) => {
    if (err) {
      res.status(403).json({ error: "Invalid or expired session. Please log in again." });
      return;
    }
    req.user = {
      id: decoded.id,
      email: decoded.email,
    };
    next();
  });
}

// Middleware to verify GEMINI_API_KEY presence before AI itinerary generation calls
function requireGeminiApiKey(req: Request, res: Response, next: NextFunction) {
  // We only require GEMINI_API_KEY if we are posting a new trip, or if we are updating a trip with regeneratePlan: true
  const isPostTrip = req.method === "POST" && req.path === "/api/trip";
  const isRegenerate = req.method === "PUT" && req.path.startsWith("/api/trip/") && req.body && req.body.regeneratePlan;

  if (isPostTrip || isRegenerate) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey || apiKey.trim() === "" || apiKey.startsWith("AIzaSyYourKeyHere") || apiKey === "undefined") {
      res.status(400).json({
        error: "GEMINI_API_KEY is missing or invalid on the server. Please add a valid Gemini API Key via the Secrets panel in Settings to enable AI travel planning.",
      });
      return;
    }
  }
  next();
}

// --- API ENDPOINTS ---

// Register User
app.post("/api/register", async (req: Request, res: Response) => {
  try {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      res.status(400).json({ error: "All fields are required" });
      return;
    }

    if (password.length < 6) {
      res.status(400).json({ error: "Password must be at least 6 characters long" });
      return;
    }

    // Email validation regex
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      res.status(400).json({ error: "Please enter a valid email address" });
      return;
    }

    const existingUser = db.getUserByEmail(email);
    if (existingUser) {
      res.status(400).json({ error: "Email is already registered" });
      return;
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const passwordHash = await bcrypt.hash(password, salt);

    // Save user
    const newUser = db.createUser({
      name,
      email: email.toLowerCase(),
      passwordHash,
    });

    // Create JWT Token
    const token = jwt.sign({ id: newUser.id, email: newUser.email }, JWT_SECRET, {
      expiresIn: "7d",
    });

    res.status(201).json({
      message: "Registration successful",
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Internal server error occurred" });
  }
});

// Login User
app.post("/api/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      res.status(400).json({ error: "Email and password are required" });
      return;
    }

    const user = db.getUserByEmail(email);
    if (!user) {
      res.status(400).json({ error: "Invalid email or password" });
      return;
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      res.status(400).json({ error: "Invalid email or password" });
      return;
    }

    // Create token
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: "7d",
    });

    res.json({
      message: "Login successful",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ error: "Internal server error occurred" });
  }
});

// System Status Configuration (Public)
app.get("/api/status", (req: Request, res: Response) => {
  const isGeminiConfigured = !!(
    process.env.GEMINI_API_KEY && 
    process.env.GEMINI_API_KEY.trim() !== "" && 
    !process.env.GEMINI_API_KEY.startsWith("AIzaSyYourKeyHere") && 
    process.env.GEMINI_API_KEY !== "undefined"
  );
  
  const isMongoConfigured = !!(
    process.env.MONGODB_URI && 
    process.env.MONGODB_URI.trim() !== "" && 
    !process.env.MONGODB_URI.includes("placeholder")
  );

  res.json({
    geminiKeyConfigured: isGeminiConfigured,
    mongodbConfigured: isMongoConfigured,
  });
});

// Get User Profile (Protected)
app.get("/api/profile", authenticateToken as any, (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: "Not authorized" });
      return;
    }

    const user = db.getUserById(userId);
    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      createdAt: user.createdAt,
    });
  } catch (error) {
    console.error("Get profile error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update User Profile (Protected)
app.put("/api/profile", authenticateToken as any, (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const { name } = req.body;

    if (!userId) {
      res.status(401).json({ error: "Not authorized" });
      return;
    }

    if (!name || name.trim().length === 0) {
      res.status(400).json({ error: "Name is required" });
      return;
    }

    const updatedUser = db.updateUserProfile(userId, name);
    if (!updatedUser) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    res.json({
      message: "Profile updated successfully",
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// --- TRIP ENDPOINTS ---

// Generate and Save Trip (Protected)
app.post("/api/trip", authenticateToken as any, requireGeminiApiKey, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: "Not authorized" });
      return;
    }

    const {
      destination,
      country,
      city,
      startDate,
      endDate,
      numberOfTravelers,
      budget,
      tripType,
      accommodationPreference,
      transportationPreference,
      interests,
      additionalNotes,
    } = req.body;

    // Validate essential inputs
    if (!destination || !country || !city || !startDate || !endDate) {
      res.status(400).json({ error: "Destination, country, city, start date, and end date are required" });
      return;
    }

    const start = new Date(startDate);
    const end = new Date(endDate);
    if (isNaN(start.getTime()) || isNaN(end.getTime())) {
      res.status(400).json({ error: "Invalid travel dates" });
      return;
    }

    if (end < start) {
      res.status(400).json({ error: "End date cannot be before the start date" });
      return;
    }

    const parsedTravelers = parseInt(numberOfTravelers, 10);
    if (isNaN(parsedTravelers) || parsedTravelers <= 0) {
      res.status(400).json({ error: "Number of travelers must be a positive number" });
      return;
    }

    // Safety guard for GEMINI API key - now gracefully falls back offline
    if (!process.env.GEMINI_API_KEY) {
      console.warn("GEMINI_API_KEY is missing on the server. Falling back to robust local offline generation.");
    }

    // Call Gemini API to generate travel plan
    const generatedPlan = await generateTravelPlan({
      destination,
      country,
      city,
      startDate,
      endDate,
      numberOfTravelers: parsedTravelers,
      budget,
      tripType,
      accommodationPreference,
      transportationPreference,
      interests: interests || [],
      additionalNotes,
    });

    // Create trip in database
    const newTrip = db.createTrip({
      userId,
      destination,
      country,
      city,
      startDate,
      endDate,
      numberOfTravelers: parsedTravelers,
      budget,
      tripType,
      accommodationPreference,
      transportationPreference,
      interests: interests || [],
      additionalNotes: additionalNotes || "",
      generatedPlan,
    });

    res.status(201).json({
      message: "Trip planned and saved successfully!",
      trip: newTrip,
    });
  } catch (error: any) {
    console.error("Trip creation error:", error);
    res.status(500).json({
      error: "Failed to generate travel plan. Please check the AI API logs.",
      details: error?.message || "Internal server error",
    });
  }
});

// Get User's Trips (Protected)
app.get("/api/trip", authenticateToken as any, (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: "Not authorized" });
      return;
    }

    const search = req.query.search as string;
    const isFavoriteQuery = req.query.isFavorite as string;
    const isFavorite = isFavoriteQuery === "true" ? true : isFavoriteQuery === "false" ? false : undefined;
    const sortBy = (req.query.sortBy as any) || "createdAt";
    const sortOrder = (req.query.sortOrder as "asc" | "desc") || "desc";

    const trips = db.getTripsByUser(userId, req.user?.email, {
      search,
      isFavorite,
      sortBy,
      sortOrder,
    });

    // Simple manual pagination
    const page = parseInt(req.query.page as string, 10) || 1;
    const limit = parseInt(req.query.limit as string, 10) || 6;
    const totalTrips = trips.length;
    const totalPages = Math.ceil(totalTrips / limit);
    const startIndex = (page - 1) * limit;
    const paginatedTrips = trips.slice(startIndex, startIndex + limit);

    res.json({
      trips: paginatedTrips,
      pagination: {
        page,
        limit,
        totalTrips,
        totalPages,
      },
    });
  } catch (error) {
    console.error("Get trips error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get Single Trip by ID (Protected)
app.get("/api/trip/:id", authenticateToken as any, (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const tripId = req.params.id;

    if (!userId) {
      res.status(401).json({ error: "Not authorized" });
      return;
    }

    const trip = db.getTripById(tripId);
    if (!trip) {
      res.status(404).json({ error: "Trip not found" });
      return;
    }

    const hasAccess = trip.userId === userId || 
      (req.user?.email && trip.sharedWith?.some(e => e.toLowerCase() === req.user?.email.toLowerCase()));
    if (!hasAccess) {
      res.status(403).json({ error: "You are not authorized to view this trip" });
      return;
    }

    res.json(trip);
  } catch (error) {
    console.error("Get single trip error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update Trip Details (Protected)
app.put("/api/trip/:id", authenticateToken as any, requireGeminiApiKey, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const tripId = req.params.id;

    if (!userId) {
      res.status(401).json({ error: "Not authorized" });
      return;
    }

    const {
      destination,
      country,
      city,
      startDate,
      endDate,
      budget,
      numberOfTravelers,
      tripType,
      accommodationPreference,
      transportationPreference,
      interests,
      additionalNotes,
      generatedPlan,
      regeneratePlan,
    } = req.body;

    const existingTrip = db.getTripById(tripId);
    if (!existingTrip) {
      res.status(404).json({ error: "Trip not found" });
      return;
    }

    const hasAccess = existingTrip.userId === userId || 
      (req.user?.email && existingTrip.sharedWith?.some(e => e.toLowerCase() === req.user?.email.toLowerCase()));
    if (!hasAccess) {
      res.status(403).json({ error: "Unauthorized to edit this trip" });
      return;
    }

    let finalPlan = generatedPlan || existingTrip.generatedPlan;

    if (regeneratePlan) {
      if (!process.env.GEMINI_API_KEY) {
        console.warn("GEMINI_API_KEY is missing on the server for regeneration. Falling back to robust local offline generation.");
      }

      finalPlan = await generateTravelPlan({
        destination: destination || existingTrip.destination,
        country: country || existingTrip.country,
        city: city || existingTrip.city,
        startDate: startDate || existingTrip.startDate,
        endDate: endDate || existingTrip.endDate,
        numberOfTravelers: numberOfTravelers ? parseInt(numberOfTravelers, 10) : existingTrip.numberOfTravelers,
        budget: budget || existingTrip.budget,
        tripType: tripType || existingTrip.tripType,
        accommodationPreference: accommodationPreference || existingTrip.accommodationPreference,
        transportationPreference: transportationPreference || existingTrip.transportationPreference,
        interests: interests || existingTrip.interests || [],
        additionalNotes: additionalNotes !== undefined ? additionalNotes : existingTrip.additionalNotes,
      });
    }

    const updatedTrip = db.updateTrip(tripId, existingTrip.userId, {
      destination,
      country,
      city,
      startDate,
      endDate,
      budget,
      numberOfTravelers: numberOfTravelers ? parseInt(numberOfTravelers, 10) : undefined,
      tripType,
      accommodationPreference,
      transportationPreference,
      interests,
      additionalNotes,
      generatedPlan: finalPlan,
    });

    if (!updatedTrip) {
      res.status(404).json({ error: "Trip not found or unauthorized" });
      return;
    }

    res.json({
      message: regeneratePlan ? "Trip itinerary regenerated successfully!" : "Trip parameters updated successfully",
      trip: updatedTrip,
    });
  } catch (error) {
    console.error("Update trip error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete Trip (Protected)
app.delete("/api/trip/:id", authenticateToken as any, (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const tripId = req.params.id;

    if (!userId) {
      res.status(401).json({ error: "Not authorized" });
      return;
    }

    const success = db.deleteTrip(tripId, userId);
    if (!success) {
      res.status(404).json({ error: "Trip not found or unauthorized" });
      return;
    }

    res.json({ message: "Trip deleted successfully" });
  } catch (error) {
    console.error("Delete trip error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Toggle Favorite Trip (Protected)
app.post("/api/trip/:id/favorite", authenticateToken as any, (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const tripId = req.params.id;

    if (!userId) {
      res.status(401).json({ error: "Not authorized" });
      return;
    }

    const updatedTrip = db.toggleFavoriteTrip(tripId, userId);
    if (!updatedTrip) {
      res.status(404).json({ error: "Trip not found or unauthorized" });
      return;
    }

    res.json({
      message: updatedTrip.isFavorite ? "Added to favorites" : "Removed from favorites",
      trip: updatedTrip,
    });
  } catch (error) {
    console.error("Favorite trip error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Duplicate Trip (Protected)
app.post("/api/trip/:id/duplicate", authenticateToken as any, (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user?.id;
    const tripId = req.params.id;

    if (!userId) {
      res.status(401).json({ error: "Not authorized" });
      return;
    }

    const duplicatedTrip = db.duplicateTrip(tripId, userId);
    if (!duplicatedTrip) {
      res.status(404).json({ error: "Trip not found or unauthorized" });
      return;
    }

    res.json({
      message: "Trip duplicated successfully!",
      trip: duplicatedTrip,
    });
  } catch (error) {
    console.error("Duplicate trip error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// --- NEW COLLABORATION, ANALYTICS, CHATBOT & SHARING ENDPOINTS ---

// AI Chatbot for Travel Questions
app.post("/api/chat", authenticateToken as any, async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { message, history, tripId } = req.body;
    if (!message || !tripId) {
      res.status(400).json({ error: "Message and tripId are required" });
      return;
    }

    const trip = db.getTripById(tripId);
    if (!trip) {
      res.status(404).json({ error: "Trip not found" });
      return;
    }

    // Verify collaborator access
    const hasAccess = trip.userId === req.user?.id || 
      (req.user?.email && trip.sharedWith?.some(e => e.toLowerCase() === req.user?.email.toLowerCase()));
    if (!hasAccess) {
      res.status(403).json({ error: "Unauthorized access to this trip" });
      return;
    }

    const { getChatResponse } = await import("./server/ai");
    const reply = await getChatResponse(message, history || [], trip);
    res.json({ reply, response: reply });
  } catch (error: any) {
    console.error("Chat error:", error);
    res.status(500).json({ error: "Failed to process chat query", details: error.message });
  }
});

// Admin/Public App Analytics
app.get("/api/analytics", authenticateToken as any, (req: AuthenticatedRequest, res: Response) => {
  try {
    const trips = db.getAllTrips();
    const users = db.getUsers();

    // Calculations
    const totalTrips = trips.length;
    const totalUsers = users.length;

    // Popular destinations
    const destCounts: Record<string, number> = {};
    const budgetCounts: Record<string, number> = {};
    const styleCounts: Record<string, number> = {};

    trips.forEach(t => {
      const city = t.city || "Unknown";
      destCounts[city] = (destCounts[city] || 0) + 1;
      
      const budget = t.budget || "Moderate";
      budgetCounts[budget] = (budgetCounts[budget] || 0) + 1;

      const style = t.tripType || "Solo";
      styleCounts[style] = (styleCounts[style] || 0) + 1;
    });

    const popularDestinations = Object.entries(destCounts)
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const budgetBreakdown = Object.entries(budgetCounts).map(([name, value]) => ({ name, value }));
    const styleBreakdown = Object.entries(styleCounts).map(([name, value]) => ({ name, value }));

    // Monthly trends (mock monthly distribution of existing entries)
    const monthlyTrend = [
      { name: "Jan", trips: Math.floor(totalTrips * 0.05) || 1 },
      { name: "Feb", trips: Math.floor(totalTrips * 0.08) || 1 },
      { name: "Mar", trips: Math.floor(totalTrips * 0.12) || 2 },
      { name: "Apr", trips: Math.floor(totalTrips * 0.10) || 2 },
      { name: "May", trips: Math.floor(totalTrips * 0.15) || 3 },
      { name: "Jun", trips: Math.floor(totalTrips * 0.20) || 4 },
      { name: "Jul", trips: Math.floor(totalTrips * 0.30) || 5 },
    ];

    res.json({
      totalTrips,
      totalUsers,
      popularDestinations,
      budgetBreakdown,
      styleBreakdown,
      monthlyTrend,
    });
  } catch (error) {
    console.error("Analytics error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Share trip with collaborator by Email
app.post("/api/trip/:id/share", authenticateToken as any, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { email } = req.body;
    const tripId = req.params.id;
    const userId = req.user?.id;

    if (!email) {
      res.status(400).json({ error: "Email is required" });
      return;
    }

    const trip = db.getTripById(tripId);
    if (!trip) {
      res.status(404).json({ error: "Trip not found" });
      return;
    }

    if (trip.userId !== userId && (!trip.sharedWith?.some(e => e.toLowerCase() === req.user?.email.toLowerCase()))) {
      res.status(403).json({ error: "Unauthorized to share this trip" });
      return;
    }

    const currentShares = trip.sharedWith || [];
    if (!currentShares.some(e => e.toLowerCase() === email.toLowerCase())) {
      currentShares.push(email.toLowerCase());
    }

    db.updateTrip(tripId, trip.userId, { sharedWith: currentShares });
    res.json({ message: `Successfully shared trip with ${email}`, sharedWith: currentShares });
  } catch (error) {
    console.error("Share collaborator error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Send itinerary by email (simulation with detailed HTML printout)
app.post("/api/trip/:id/share-email", authenticateToken as any, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { email } = req.body;
    const tripId = req.params.id;
    const userId = req.user?.id;

    if (!email) {
      res.status(400).json({ error: "Recipient email is required" });
      return;
    }

    const trip = db.getTripById(tripId);
    if (!trip) {
      res.status(404).json({ error: "Trip not found" });
      return;
    }

    // Verify access
    const hasAccess = trip.userId === userId || 
      (req.user?.email && trip.sharedWith?.some(e => e.toLowerCase() === req.user?.email.toLowerCase()));
    if (!hasAccess) {
      res.status(403).json({ error: "Unauthorized to share this trip" });
      return;
    }

    // Generate a professional email layout to print to logs (realistic SMTP emulation)
    const emailBody = `
=========================================
EMAIL SEND SIMULATOR (SMTP PROXY LOG)
To: ${email}
Subject: Your Wanderlust Itinerary for ${trip.city}, ${trip.country}! ✈
=========================================
Hello Adventurer,

Here is your customized travel itinerary details!

Destination: ${trip.city}, ${trip.country}
Duration: ${trip.startDate} to ${trip.endDate}
Travelers: ${trip.numberOfTravelers}
Style: ${trip.tripType} | Budget: ${trip.budget}

EXECUTIVE SUMMARY:
${trip.generatedPlan?.tripSummary || "Your upcoming epic vacation details!"}

DAILY ITINERARY PREVIEW:
${(trip.generatedPlan?.dailySchedule || []).map((d: any) => `* Day ${d.day}: Morning - ${d.schedule?.morning?.activity || "Sightseeing"}. Evening - ${d.schedule?.evening?.activity || "Relaxing dinner"}`).join("\n")}

Have a safe trip!
- Wanderlust AI Planner Team
=========================================
    `;
    console.log(emailBody);

    res.json({ message: `Itinerary successfully emailed to ${email}! (SMTP simulation logged in terminal)` });
  } catch (error) {
    console.error("Email share error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Upload destination custom cover photo (base64)
app.post("/api/trip/:id/upload-image", authenticateToken as any, (req: AuthenticatedRequest, res: Response) => {
  try {
    const { image } = req.body; // base64 string
    const tripId = req.params.id;
    const userId = req.user?.id;

    if (!image) {
      res.status(400).json({ error: "Image data is required" });
      return;
    }

    const trip = db.getTripById(tripId);
    if (!trip) {
      res.status(404).json({ error: "Trip not found" });
      return;
    }

    if (trip.userId !== userId && (!trip.sharedWith?.some(e => e.toLowerCase() === req.user?.email.toLowerCase()))) {
      res.status(403).json({ error: "Unauthorized to edit this trip" });
      return;
    }

    db.updateTrip(tripId, trip.userId, { customImage: image });
    res.json({ message: "Custom image uploaded successfully", customImage: image });
  } catch (error) {
    console.error("Upload image error:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Start full-stack server
async function startServer() {
  // Vite Integration for Asset and Page Serving
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    // Use Vite's middlewares (handles HTML asset rewriting, bundles, HMR)
    app.use(vite.middlewares);
  } else {
    // Serve build static files in production
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running at http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
