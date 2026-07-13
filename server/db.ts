import fs from "fs";
import path from "path";
import { MongoClient, Collection, Db } from "mongodb";

const DATA_DIR = path.join(process.cwd(), "data");
const USERS_FILE = path.join(DATA_DIR, "users.json");
const TRIPS_FILE = path.join(DATA_DIR, "trips.json");

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  name: string;
  createdAt: string;
  updatedAt: string;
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
  generatedPlan: any;
  isFavorite: boolean;
  viewedAt: string;
  createdAt: string;
  updatedAt: string;
  sharedWith?: string[]; // emails of collaborators
  customImage?: string;  // base64 or custom URL uploaded by user
}

// Global reference for MongoDB collections
let mongoDb: Db | null = null;
let usersCollection: Collection<any> | null = null;
let tripsCollection: Collection<any> | null = null;
let isMongoConnected = false;

// Load users from file
function loadUsers(): User[] {
  if (!fs.existsSync(USERS_FILE)) {
    return [];
  }
  try {
    const content = fs.readFileSync(USERS_FILE, "utf-8");
    return JSON.parse(content);
  } catch (e) {
    console.error("Error reading users file, resetting:", e);
    return [];
  }
}

// Save users to file
function saveUsers(users: User[]) {
  try {
    fs.writeFileSync(USERS_FILE, JSON.stringify(users, null, 2), "utf-8");
  } catch (e) {
    console.error("Error saving users file:", e);
  }
}

// Load trips from file
function loadTrips(): Trip[] {
  if (!fs.existsSync(TRIPS_FILE)) {
    return [];
  }
  try {
    const content = fs.readFileSync(TRIPS_FILE, "utf-8");
    return JSON.parse(content);
  } catch (e) {
    console.error("Error reading trips file, resetting:", e);
    return [];
  }
}

// Save trips to file
function saveTrips(trips: Trip[]) {
  try {
    fs.writeFileSync(TRIPS_FILE, JSON.stringify(trips, null, 2), "utf-8");
  } catch (e) {
    console.error("Error saving trips file:", e);
  }
}

// Initialize connection and sync data with MongoDB Atlas
async function initializeMongoDB() {
  const uri = process.env.MONGODB_URI;
  if (!uri || 
      (!uri.startsWith("mongodb://") && !uri.startsWith("mongodb+srv://")) ||
      uri.includes("MY_GEMINI_API_KEY") || 
      uri.includes("<username>")) {
    console.log("MongoDB Atlas URI is not set, invalid, or using a placeholder. Falling back to local persistent storage.");
    return;
  }

  try {
    console.log("Connecting to MongoDB Atlas...");
    const client = new MongoClient(uri, {
      connectTimeoutMS: 10000,
      socketTimeoutMS: 45000,
    });
    await client.connect();
    
    // Get DB name from URI or default to travel_planner
    const dbName = uri.split("/").pop()?.split("?")[0] || "travel_planner";
    mongoDb = client.db(dbName);
    usersCollection = mongoDb.collection("users");
    tripsCollection = mongoDb.collection("trips");
    isMongoConnected = true;
    console.log(`Connected to MongoDB Atlas database: "${dbName}"`);

    // --- BIDIRECTIONAL INITIAL SYNC ---
    const atlasUsers = await usersCollection.find({}).toArray();
    const atlasTrips = await tripsCollection.find({}).toArray();

    const localUsers = loadUsers();
    const localTrips = loadTrips();

    console.log(`Initial DB Sync: Atlas Users: ${atlasUsers.length}, Local Users: ${localUsers.length}`);
    console.log(`Initial DB Sync: Atlas Trips: ${atlasTrips.length}, Local Trips: ${localTrips.length}`);

    // If Atlas is empty but local has data, seed Atlas
    if (atlasUsers.length === 0 && localUsers.length > 0) {
      console.log("Seeding local users to MongoDB Atlas...");
      await usersCollection.insertMany(localUsers.map(u => ({ ...u, _id: u.id } as any)));
    }
    if (atlasTrips.length === 0 && localTrips.length > 0) {
      console.log("Seeding local trips to MongoDB Atlas...");
      await tripsCollection.insertMany(localTrips.map(t => ({ ...t, _id: t.id } as any)));
    }

    // If Atlas has data, we overwrite local cache to stay perfectly in sync
    if (atlasUsers.length > 0) {
      const sanitizedUsers = atlasUsers.map(u => {
        const { _id, ...rest } = u;
        return { ...rest, id: u.id || String(_id) } as User;
      });
      saveUsers(sanitizedUsers);
      console.log("Synced local users cache with MongoDB Atlas.");
    }
    if (atlasTrips.length > 0) {
      const sanitizedTrips = atlasTrips.map(t => {
        const { _id, ...rest } = t;
        return { ...rest, id: t.id || String(_id) } as Trip;
      });
      saveTrips(sanitizedTrips);
      console.log("Synced local trips cache with MongoDB Atlas.");
    }
  } catch (err) {
    console.error("Failed to connect to MongoDB Atlas. Error:", err);
    console.log("Operating in robust offline-first local mode.");
  }
}

// Invoke async initialization
initializeMongoDB().catch(err => {
  console.error("Async MongoDB initialization failed:", err);
});

// Helper for saving/updating to MongoDB background queue
async function mongoUpsertUser(user: User) {
  if (!isMongoConnected || !usersCollection) return;
  try {
    await usersCollection.updateOne(
      { id: user.id },
      { $set: user },
      { upsert: true }
    );
    console.log(`Synced user ${user.email} to MongoDB Atlas.`);
  } catch (err) {
    console.error(`MongoDB error upserting user ${user.id}:`, err);
  }
}

async function mongoUpsertTrip(trip: Trip) {
  if (!isMongoConnected || !tripsCollection) return;
  try {
    await tripsCollection.updateOne(
      { id: trip.id },
      { $set: trip },
      { upsert: true }
    );
    console.log(`Synced trip ${trip.city} to MongoDB Atlas.`);
  } catch (err) {
    console.error(`MongoDB error upserting trip ${trip.id}:`, err);
  }
}

async function mongoDeleteTrip(id: string) {
  if (!isMongoConnected || !tripsCollection) return;
  try {
    await tripsCollection.deleteOne({ id });
    console.log(`Deleted trip ${id} from MongoDB Atlas.`);
  } catch (err) {
    console.error(`MongoDB error deleting trip ${id}:`, err);
  }
}

// Database APIs
export const db = {
  // --- USER OPERATIONS ---
  getUsers: () => loadUsers(),
  
  getUserByEmail: (email: string) => {
    const users = loadUsers();
    return users.find((u) => u.email.toLowerCase() === email.toLowerCase());
  },

  getUserById: (id: string) => {
    const users = loadUsers();
    return users.find((u) => u.id === id);
  },

  createUser: (user: Omit<User, "id" | "createdAt" | "updatedAt">) => {
    const users = loadUsers();
    const newUser: User = {
      ...user,
      id: Math.random().toString(36).substring(2, 11),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    users.push(newUser);
    saveUsers(users);
    
    // Asynchronously push to Atlas
    mongoUpsertUser(newUser);

    return newUser;
  },

  updateUserProfile: (id: string, name: string) => {
    const users = loadUsers();
    const userIndex = users.findIndex((u) => u.id === id);
    if (userIndex === -1) return null;
    
    users[userIndex].name = name;
    users[userIndex].updatedAt = new Date().toISOString();
    saveUsers(users);
    
    // Asynchronously push to Atlas
    mongoUpsertUser(users[userIndex]);

    return users[userIndex];
  },

  // --- TRIP OPERATIONS ---
  getTripById: (id: string) => {
    const trips = loadTrips();
    const trip = trips.find((t) => t.id === id);
    if (trip) {
      trip.viewedAt = new Date().toISOString();
      saveTrips(trips);
      // Asynchronously push update to Atlas
      mongoUpsertTrip(trip);
    }
    return trip;
  },

  getTripsByUser: (
    userId: string,
    userEmail?: string,
    filters?: {
      search?: string;
      isFavorite?: boolean;
      sortBy?: "createdAt" | "viewedAt" | "startDate";
      sortOrder?: "asc" | "desc";
    }
  ) => {
    let trips = loadTrips().filter(
      (t) => t.userId === userId || 
      (userEmail && t.sharedWith?.some(email => email.toLowerCase() === userEmail.toLowerCase()))
    );

    // Apply Search
    if (filters?.search) {
      const searchLower = filters.search.toLowerCase();
      trips = trips.filter(
        (t) =>
          t.destination.toLowerCase().includes(searchLower) ||
          t.country.toLowerCase().includes(searchLower) ||
          t.city.toLowerCase().includes(searchLower)
      );
    }

    // Apply Favorites filter
    if (filters?.isFavorite !== undefined) {
      trips = trips.filter((t) => t.isFavorite === filters.isFavorite);
    }

    // Apply Sort
    const sortBy = filters?.sortBy || "createdAt";
    const sortOrder = filters?.sortOrder || "desc";

    trips.sort((a, b) => {
      const valA = a[sortBy] || "";
      const valB = b[sortBy] || "";
      if (sortOrder === "asc") {
        return valA > valB ? 1 : valA < valB ? -1 : 0;
      } else {
        return valA < valB ? 1 : valA > valB ? -1 : 0;
      }
    });

    return trips;
  },

  createTrip: (tripData: Omit<Trip, "id" | "isFavorite" | "viewedAt" | "createdAt" | "updatedAt">) => {
    const trips = loadTrips();
    const newTrip: Trip = {
      ...tripData,
      id: Math.random().toString(36).substring(2, 11),
      isFavorite: false,
      viewedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    trips.push(newTrip);
    saveTrips(trips);
    
    // Asynchronously push to Atlas
    mongoUpsertTrip(newTrip);

    return newTrip;
  },

  updateTrip: (id: string, userId: string, updateData: Partial<Omit<Trip, "id" | "userId" | "createdAt">>) => {
    const trips = loadTrips();
    const tripIndex = trips.findIndex((t) => t.id === id && t.userId === userId);
    if (tripIndex === -1) return null;

    const existingTrip = trips[tripIndex];
    const updatedTrip: Trip = {
      ...existingTrip,
      ...updateData,
      updatedAt: new Date().toISOString(),
    } as Trip;

    trips[tripIndex] = updatedTrip;
    saveTrips(trips);

    // Asynchronously push to Atlas
    mongoUpsertTrip(updatedTrip);

    return updatedTrip;
  },

  deleteTrip: (id: string, userId: string) => {
    const trips = loadTrips();
    const tripIndex = trips.findIndex((t) => t.id === id && t.userId === userId);
    if (tripIndex === -1) return false;

    trips.splice(tripIndex, 1);
    saveTrips(trips);

    // Asynchronously delete from Atlas
    mongoDeleteTrip(id);

    return true;
  },

  toggleFavoriteTrip: (id: string, userId: string) => {
    const trips = loadTrips();
    const tripIndex = trips.findIndex((t) => t.id === id && t.userId === userId);
    if (tripIndex === -1) return null;

    trips[tripIndex].isFavorite = !trips[tripIndex].isFavorite;
    trips[tripIndex].updatedAt = new Date().toISOString();
    saveTrips(trips);

    // Asynchronously push to Atlas
    mongoUpsertTrip(trips[tripIndex]);

    return trips[tripIndex];
  },

  duplicateTrip: (id: string, userId: string) => {
    const trips = loadTrips();
    const tripToDup = trips.find((t) => t.id === id && t.userId === userId);
    if (!tripToDup) return null;

    const duplicatedTrip: Trip = {
      ...tripToDup,
      id: Math.random().toString(36).substring(2, 11),
      destination: `${tripToDup.destination} (Copy)`,
      isFavorite: false,
      viewedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    trips.push(duplicatedTrip);
    saveTrips(trips);

    // Asynchronously push to Atlas
    mongoUpsertTrip(duplicatedTrip);

    return duplicatedTrip;
  },

  getAllTrips: () => {
    return loadTrips();
  },
};
