# TripSync

**Smart Travel Planning Powered by AI**

TripSync is a full-stack web application that helps you plan, manage, and track your dream travel plans. It leverages the Anthropic Claude API to generate detailed itineraries, accommodation suggestions, food guides, vehicle rentals, and shopping recommendations — all from a single, beautiful interface.

---

## Features

- **AI-Powered Itineraries** — Generate day-by-day travel plans with top attractions, restaurants, and local experiences using Claude.
- **Accommodation Finder** — Get curated hotel, hostel, Airbnb, and resort suggestions with direct booking links.
- **Vehicle Rentals** — Compare cars, SUVs, scooters, and local transport options with pricing and platform links.
- **Food & Dining Guide** — Discover restaurants, street food, cafes, and fine dining with must-try dishes and review links.
- **Shopping Recommendations** — Find markets, malls, bazaars, and souvenir shops with bargaining tips.
- **Expense Tracker** — Log trip expenses by category, split costs between travelers, and view settlement summaries.
- **Multi-Destination Support** — Plan trips with multiple destinations in a single itinerary.
- **Local Storage Persistence** — All trip data is stored in the browser's localStorage (no account required).

---

## Tech Stack

| Layer        | Technology                                                                 |
| ------------ | -------------------------------------------------------------------------- |
| Framework    | [Next.js 15](https://nextjs.org/) (App Router)                            |
| Language     | TypeScript                                                                 |
| Styling      | [Tailwind CSS 3](https://tailwindcss.com/)                                |
| Animations   | [Framer Motion](https://www.framer.com/motion/)                           |
| Icons        | [Lucide React](https://lucide.dev/)                                       |
| Charts       | [Recharts](https://recharts.org/)                                         |
| AI           | [Anthropic Claude SDK](https://docs.anthropic.com/en/docs/client-sdks)    |
| Utilities    | clsx, tailwind-merge, uuid                                                |

---

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── itinerary/route.ts      # AI itinerary generation endpoint
│   │   └── recommendations/route.ts # AI recommendations endpoint (stays, food, vehicles, shopping)
│   ├── create/page.tsx              # Multi-step trip creation wizard
│   ├── trips/page.tsx               # List all saved trips
│   ├── trip/[id]/
│   │   ├── layout.tsx               # Trip detail layout with sidebar navigation
│   │   ├── page.tsx                 # Trip overview dashboard
│   │   ├── itinerary/page.tsx       # Day-by-day itinerary view
│   │   ├── stay/page.tsx            # Accommodation recommendations
│   │   ├── wheels/page.tsx          # Vehicle rental recommendations
│   │   ├── food/page.tsx            # Food & dining recommendations
│   │   ├── shop/page.tsx            # Shopping recommendations
│   │   └── expenses/page.tsx        # Expense tracker & settlements
│   ├── layout.tsx                   # Root layout
│   ├── page.tsx                     # Landing / home page
│   └── globals.css                  # Global styles & Tailwind utilities
├── components/
│   └── RecommendationPage.tsx       # Reusable recommendation page component
└── lib/
    ├── storage.ts                   # localStorage CRUD helpers
    ├── types.ts                     # TypeScript interfaces & types
    └── utils.ts                     # Formatting, settlement calc, constants
```

---

## Getting Started

### Prerequisites

- **Node.js** >= 18
- **npm** (or yarn / pnpm)
- An **Anthropic API key** ([get one here](https://console.anthropic.com/))

### Installation

```bash
# Clone the repository
git clone https://github.com/<your-username>/tripsync.git
cd tripsync

# Install dependencies
npm install
```

### Environment Variables

Create a `.env.local` file in the project root (see `.env.local.example`):

```
ANTHROPIC_API_KEY=your_anthropic_api_key_here
```

### Run Development Server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

---

## Usage

1. **Create a Trip** — Click "New Trip" and follow the 3-step wizard: pick destinations, set dates, and add travelers.
2. **Generate Itinerary** — Navigate to the Itinerary tab and click "Generate with AI" to create a day-by-day plan.
3. **Explore Recommendations** — Visit Stay, Vehicles, Food, or Shopping tabs to get AI-powered suggestions with booking/review links.
4. **Track Expenses** — Add expenses, assign payers, split costs, and view who owes whom in the Expenses tab.

---

## Scripts

| Command          | Description                  |
| ---------------- | ---------------------------- |
| `npm run dev`    | Start development server     |
| `npm run build`  | Create production build      |
| `npm start`      | Serve production build       |
| `npm run lint`   | Run ESLint                   |

---

## License

This project is private and not currently published under an open-source license.


## Screenshots

### Landing Page — Hero
![Landing Page Hero](screenshots/home.png)

### Landing Page — Features & Popular Destinations
![Features & Destinations](screenshots/home-features.png)

### Create Trip — Multi-Step Wizard
![Create Trip Wizard](screenshots/create-trip.png)
