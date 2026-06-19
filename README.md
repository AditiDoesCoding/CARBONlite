# CarbonLite: Understand, Track, Reduce 🌍

CarbonLite is a premium, modern SaaS application designed to help individuals **Understand** their carbon footprint, seamlessly **Track** their daily activities, and actively **Reduce** their emissions through AI-powered insights and gamification.

![Dashboard Preview](https://via.placeholder.com/1200x600?text=Dashboard+Preview)

## Core Philosophy: The 3 Pillars

1. **Understand**: We calculate a highly accurate baseline utilizing a deep-dive onboarding questionnaire analyzing your diet, transport, home energy, flights, and shopping habits.
2. **Track**: A frictionless daily logging interface allows users to quickly tap to log activities (e.g., driving, eating meat, using AC). A continuous timeline maps your 7-day trailing footprint against your baseline.
3. **Reduce**: Utilizing the Gemini AI API, the platform provides tailored, actionable insights based exactly on what you're logging, alongside 30-day customized challenges to structurally lower your emissions.

---

## Google Cloud Services Integration

CarbonLite heavily leverages the Google ecosystem for unparalleled scale, intelligence, and reliability:

- **Firebase Authentication**: Enables secure, frictionless 1-click Google Sign-In.
- **Firebase Firestore**: Acts as our real-time NoSQL database, storing user baselines, daily logs, and streak metrics with millisecond latency.
- **Leaflet.js**: Powers our "Map Explorer" feature, visualizing global carbon intensity without needing an API key.
- **Google Charts**: Renders our complex daily and categorized footprint metrics into beautiful, interactive Donut, Bar, and Line charts.
- **Google Gemini API**: Our secret weapon. Gemini Vision API scans user utility bills and receipts to automatically extract usage and calculate CO2. Furthermore, Gemini text models generate ultra-personalized reduction tips and custom 30-day challenges based on user data.

---

## Features

- **Onboarding Baseline Quiz**  
  ![Onboarding](https://via.placeholder.com/800x400?text=Onboarding+Quiz)
- **Live Daily Tracker**  
  ![Tracker](https://via.placeholder.com/800x400?text=Daily+Tracker)
- **AI Receipt Scanner & Insights**  
  ![Insights](https://via.placeholder.com/800x400?text=AI+Receipt+Scanner)
- **What-If Simulator**  
  ![Simulator](https://via.placeholder.com/800x400?text=What-If+Simulator)
- **Gamified Badges & Streaks**  
  ![Progress](https://via.placeholder.com/800x400?text=Progress+and+Badges)
- **Carbon Offset Marketplace**  
  ![Offsets](https://via.placeholder.com/800x400?text=Carbon+Offsets)

---

## Carbon Calculation Methodology

Our pure calculation engine relies on scientifically backed emission factors (specifically tailored for Indian/Urban grids where applicable):
- **Transport**: Car (0.21 kg/km), Motorbike (0.11 kg/km), Bus (0.089 kg/km), Train (0.041 kg/km). *Source: DEFRA GHG Conversion Factors.*
- **Diet**: Meat-heavy (2.5 tonnes/year), Vegetarian (1.4 tonnes/year), Vegan (1.0 tonnes/year). *Source: Oxford Martin School.*
- **Electricity**: Standard Grid (2.4 tonnes/year based on 0.82 kg/kWh Indian average). *Source: Central Electricity Authority, India.*
- **Flights**: Short-haul domestic (0.255 kg/km).

---

## Local Setup

### Prerequisites
- Node.js (v20+)
- Firebase Project with Auth and Firestore enabled
- Gemini API Key

### Installation

1. Clone the repository
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env.local` file in the root with your keys:
   ```env
   VITE_FIREBASE_API_KEY=your_key
   VITE_FIREBASE_AUTH_DOMAIN=your_domain
   VITE_FIREBASE_PROJECT_ID=your_id
   VITE_FIREBASE_STORAGE_BUCKET=your_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender
   VITE_FIREBASE_APP_ID=your_app_id
   VITE_GEMINI_API_KEY=your_gemini_key
   ```
4. Start the dev server:
   ```bash
   npm run dev
   ```

## Deployment (Firebase Hosting)

CarbonLite is fully configured for Firebase Hosting as a Single Page Application (SPA).

1. Build the production application:
   ```bash
   npm run build
   ```
2. Initialize Firebase (if not already done):
   ```bash
   firebase login
   ```
3. Deploy to production:
   ```bash
   npm run deploy
   ```
*(This triggers `firebase deploy` utilizing the `firebase.json` and `.firebaserc` files provided in the root).*
