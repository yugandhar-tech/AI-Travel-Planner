# 🌌 Vagabond: Full-Stack AI Travel Itinerary Planner & Guide

A beautiful, high-fidelity, production-grade full-stack travel planner powered by the **Google GenAI SDK (Gemini 3.5 Flash)** and styled with a clean, high-contrast **Indigo & Slate Cosmic aesthetic**. This platform lets users instantly generate customized travel itineraries, chat with a smart travel assistant, map out interactive daily routing, compare simulated flight & hotel room inventories, collaborate with co-planners, and export professional multi-page travel plans as PDFs.

---

## 📋 Project Overview

**Vagabond** is a full-stack web application designed for modern explorers seeking automated, elegant, and frictionless trip planning. Leveraging the official Google GenAI SDK, Vagabond crafts detailed day-by-day travel schedules tailored to specific dates, budgets, traveler types, and interests. 

The application is built with a dual-mode persistence architecture—utilizing robust local file caching that instantly upgrades to cloud-synchronized **MongoDB Atlas** when configured. With active alert centers, currency estimators, offline support, and interactive map widgets, Vagabond is the ultimate travel dashboard for desktop and mobile devices.

---

## ✨ Features

### 1. 🤖 Gemini-Powered Travel Chatbot
- **Interactive Assistant**: A persistent, beautifully animated floating chatbot widget that answers travel questions about local transit, dining picks, weather clothing, and cultural etiquette.
- **Context-Aware Suggestions**: Remembers your active itinerary, country, and traveler style to provide highly relevant suggestions.
- **Quick Action Chips**: One-tap query shortcuts for rapid navigation and advice on local hidden gems.

### 2. 🗺️ Interactive Maps & Route Planning
- **Visual Location Maps**: Real-time geolocation widget rendering custom markers for hotels and tourist attractions.
- **Direction Routing**: Instant deep-links to directions via Google Maps API for smooth navigation while on the go.

### 3. 🛫 Flight & Hotel Booking Hub
- **Simulated Real-time Inventory**: Compares active airline carriers and hotel lodging specs tailored to your trip's dates.
- **Seamless Secure Checkout**: Booking reference generator (`VGB-XXXXXX`) that locks in flight and room selections, instantly synchronizing them with traveler itinerary logs.

### 4. 🔔 Smart Alerts & Notification Center
- **Active Trip Reminders**: Staggered banner warnings alert travelers to forecasted weather changes, group booking status updates, and co-planner sync events.
- **Interactive Controls**: Read and dismiss notifications with real-time state persistence.

### 5. 👥 Collaborative Planning & Email Sharing
- **Invite Co-Planners**: Share itinerary control via email with co-travelers to collaboratively edit, manage, and detail checklists.
- **Direct HTML Email Sharing**: Deliver beautifully rendered trip summaries directly to your co-travelers' email inboxes.

### 6. 📸 Custom Cover Photo Uploads
- **Interactive Drag & Drop / Selection**: Personalize your travel documents by uploading high-resolution custom images, replacing standard stock banners instantly.

### 7. 🗃️ Dual-Mode DB Sync & Local Caching
- Operates out of the box using a local JSON database and upgrades seamlessly to real-time **MongoDB Atlas** database sync when a connection string is provided in the environment variables.

### 8. 📄 Professional PDF & Text Exports
- Formats complete travel plans into beautiful, clean multi-page PDF documents with tailored page breaks, metadata headers, and visual checklists.

---

## 🛠️ Tech Stack

### Frontend (Single Page Application)
- **React 18** — Interactive functional components & custom hooks.
- **Vite** — Optimized bundle compiling and fast asset streaming.
- **Tailwind CSS** — Custom styling utility variables.
- **Motion (motion/react)** — High-performance frame-rate rendering and staggered animations.
- **Lucide React** — Standardized modern SVG iconography.
- **jsPDF** — Dynamic client-side multi-page document formatting.

### Backend (Full-Stack API)
- **Node.js (TypeScript)** — Fast runtime execution environment.
- **Express v4** — High-performance RESTful router and static asset handler.
- **@google/genai** — Official Google Gemini API Client.
- **MongoDB Node Driver** — Distributed Atlas cloud database driver.
- **JWT & bcryptjs** — Secure password hashing and token-based stateful authentication.

---

## ⚙️ Environment Variables

Configure and run your application by copying `.env.example` into a local `.env` file:

```env
# ==============================================================================
# Vagabond Environment Configurations
# ==============================================================================

# Google Gemini AI Client Key (Required for trip generation)
GEMINI_API_KEY="AIzaSyYourGeminiApiKeyHere..."

# Self-Referencing App Base URL (Required for routing)
APP_URL="http://localhost:3000"

# MongoDB Atlas Cloud Database String (Optional - defaults to local json files)
MONGODB_URI="mongodb+srv://<user>:<pwd>@cluster0.abcde.mongodb.net/vagabond"
```

---

## 🚀 Installation & Local Setup

### 1. Extract or Clone the Workspace
Ensure the source repository directory is mounted inside your workspace folder.

### 2. Install Package Dependencies
Run `npm` to install all declared node packages:
```bash
npm install
```

### 3. Initialize Environment Keys
Create a local `.env` configuration file:
```bash
cp .env.example .env
```
Fill in your `GEMINI_API_KEY` to enable AI itinerary drafting and travel chat logic.

### 4. Boot the Development Environment
Run the full-stack development server on port `3000`:
```bash
npm run dev
```

### 5. Build for Production Deployment
Bundles the frontend static assets and compiles the TypeScript Express backend into a single, self-contained `dist/server.cjs` module:
```bash
npm run build
```

### 6. Launch Production Server
Launches the built server in optimized environment mode:
```bash
npm run start
```

---

## 📂 Project Directory Structure

```text
├── .env.example             # Documented template for system configurations
├── package.json             # Core dependencies, start scripts, and metadata
├── vite.config.ts           # React and asset pipeline compilation specs
├── server.ts                # Express full-stack entrance and asset server
├── server/                  # Backend API Services
│   ├── ai.ts                # Google Gemini GenAI SDK setup & chatbot models
│   └── db.ts                # Local filesystem fallback & MongoDB Atlas connection
└── src/                     # React Client Source
    ├── App.tsx              # Main page router and theme controllers
    ├── main.tsx             # DOM mounting and rendering setup
    ├── types.ts             # Shared database schema interfaces and static types
    ├── index.css            # Tailwind configuration imports & global themes
    ├── context/             # Global Application Context Engines
    │   ├── AuthContext.tsx  # User sessions, token handles, and logins
    │   ├── LanguageContext.tsx # Localization and translation states
    │   ├── ThemeContext.tsx # Light vs Dark theme controllers
    │   └── ToastContext.tsx # Pop-up user status alert managers
    ├── components/          # Reusable UI Blocks
    │   ├── BudgetCard.tsx   # Budget graphs & currency converter
    │   ├── WeatherWidget.tsx # Live simulated forecast blocks
    │   ├── MapRouteWidget.tsx # Interactive route maps and maps links
    │   ├── Navbar.tsx       # Desktop & mobile navigation bar
    │   └── Footer.tsx       # Visual site footer
    └── pages/               # Application View Screens
        ├── LandingPage.tsx  # Interactive welcoming hero slider
        ├── Dashboard.tsx    # Personal space, trip cards, & bento indicators
        ├── CreateTrip.tsx   # High-fidelity multi-step questionnaire
        ├── EditTrip.tsx     # Questionnaire modifier panel
        ├── TripDetails.tsx  # Tabbed itinerary details, AI assistant, and flight booker
        ├── Login.tsx        # Secure credential login panel
        ├── Register.tsx     # Secure user registration page
        └── Profile.tsx      # Account credentials and avatar customizations
```

---

## 🖼️ Application Screenshots (Conceptual Previews)

### 🗺️ The Dashboard Home
> A dark cosmic-themed, high-contrast, double-pane layout displaying current travel count metrics, active trip summaries, a live currency converter, and quick-access cards.

### ✈️ The Interactive Planning Terminal
> An elegant tabbed terminal presenting structured morning/afternoon/evening travel guides, custom checkboxes, dynamic maps, simulated flight bookings, and a floating AI chatbot launcher.

---

## 🔮 Future Enhancements

- **Real-Time Weather Sync**: Connect to global weather forecasting APIs to feed live forecasts directly into day-by-day itinerary plans.
- **Cooperative WebSocket Sync**: Integrate live collaborative drawing and calendar changes for shared group itineraries.
- **Expense Splitter**: Implement built-in cost-splitting calculators with digital bill attachment support.
- **Flight Departure Alerts**: Connect with global aviation databases for push notifications regarding flight delays or cancellations.

---

## 📝 Author & Licensing

Crafted with love and engineering excellence by **AI Coding Assistant** in collaboration with **Google AI Studio**.
Distributed under the MIT License. See `LICENSE` for details.
#   A I - T r a v e l - P l a n n e r  
 