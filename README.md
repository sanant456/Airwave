# 🌬️ AirAware AI

### Breathe smarter with live atmospheric intelligence.

AirAware AI is an AI-powered urban air-quality companion that helps people understand local air conditions and make more informed everyday choices. It brings location-based air-quality estimates, pollutant insights, practical action planning, and a Gemini-powered conversational assistant into one responsive dashboard.

<p align="center">
  <strong>Monitor air quality · Understand pollutants · Plan healthier routines</strong>
</p>

---

## ✨ What it does

- **Location-aware AQI dashboard** — search for a city or use browser location to load air-quality information for a selected place.
- **Air-quality overview** — view the current US AQI estimate with a human-readable category.
- **Six pollutant indicators** — inspect available readings for PM2.5, PM10, nitrogen dioxide (NO₂), carbon monoxide (CO), sulphur dioxide (SO₂), and ozone (O₃).
- **Gemini AI assistant** — ask questions about the selected location's air quality, outdoor activity, indoor air, and practical precautions. The backend supplies the selected AQI context when available.
- **Daily action planner** — work through suggested actions and add custom tasks.
- **Indoor and sustainable-lifestyle guidance** — explore practical recommendations for reducing exposure and making lower-emission choices.
- **Responsive interface** — use the dashboard on desktop or mobile.

## 🧭 How it works

1. Search for a city or allow browser location access.
2. The React app requests location and air-quality data from the Express API.
3. The backend uses Open-Meteo geocoding and Air Quality endpoints to retrieve the available data.
4. The dashboard displays the AQI estimate and pollutant readings.
5. Ask the Gemini assistant a question; the backend sends the message and selected air-quality context to the configured Gemini model.
6. Use the action planner and guidance sections to turn information into practical next steps.

## 🛠️ Tech stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, Vite |
| Styling & icons | CSS, Lucide React |
| Backend | Node.js, Express |
| AI | Google Gemini via `@google/genai` |
| Air-quality data | Open-Meteo Air Quality API (CAMS model) |
| Geocoding | Open-Meteo Geocoding API |
| Development | Nodemon, Concurrently, Oxlint |

## 🚀 Run locally

### Prerequisites

- Node.js 20.19+ or 22.12+ recommended (Vite 8 requirement)
- npm
- A Gemini API key from [Google AI Studio](https://aistudio.google.com/app/apikey) for AI chat

### 1. Clone the repository

```bash
git clone https://github.com/sanant456/Airwave.git
cd Airwave
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create your local environment file:

```bash
cp .env.example .env
```

Open `.env` and add your Gemini API key:

```env
GEMINI_API_KEY=your_actual_gemini_api_key
GEMINI_MODEL=gemini-3.5-flash-lite
PORT=8787
```

Get a key from [Google AI Studio](https://aistudio.google.com/app/apikey).

> **Security:** Keep your real `.env` file private. Never commit API keys or paste them into frontend code. The repository includes `.env.example` as a safe configuration template.

### 4. Start the app

```bash
npm run dev
```

This starts both services:

- Frontend: [http://localhost:5173](http://localhost:5173)
- Backend: [http://localhost:8787](http://localhost:8787)

Keep the terminal running while using the app.

## 🔌 API reference

The Express backend exposes the following endpoints:

| Method | Endpoint | Purpose |
| --- | --- | --- |
| GET | `/api/health` | Check whether the backend is running |
| GET | `/api/geocode?q=Delhi` | Search for matching places |
| GET | `/api/aqi?city=Delhi` | Fetch air-quality data for a city |
| GET | `/api/aqi?lat=28.61&lon=77.20` | Fetch air-quality data for coordinates |
| POST | `/api/chat` | Generate an AI response using the supplied message and optional AQI context |

### Example: ask the AI assistant

```bash
curl -X POST http://localhost:8787/api/chat \
  -H "Content-Type: application/json" \
  -d '{
    "message": "What precautions should I take when air quality is poor?",
    "airQuality": {
      "location": "Delhi",
      "aqi": 180,
      "category": "Unhealthy",
      "indexType": "US AQI"
    }
  }'
```

The chat endpoint returns a JSON response with a `reply` field when Gemini responds successfully. It requires `GEMINI_API_KEY` to be configured on the server.

## 📜 Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Run frontend and backend together |
| `npm run client` | Run the Vite frontend |
| `npm run server` | Run the Express backend with Nodemon |
| `npm run build` | Create the production frontend build in `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run Oxlint |
| `npm test` | Run the Node.js test runner |

## 🗂️ Project structure

```text
Airwave/
├── public/                  # Static public assets
├── server/
│   ├── aqi.js               # AQI category classification
│   └── index.js             # Express API and Gemini integration
├── src/
│   ├── components/          # Dashboard, chat, planner and UI components
│   ├── services/            # Frontend API helpers
│   ├── utils/               # Shared frontend utilities
│   ├── App.jsx              # Main application
│   ├── App.css              # Application styles
│   └── main.jsx             # React entry point
├── .env.example             # Environment variable template
├── index.html
├── package.json
└── vite.config.js
```

## 🌍 Data, accuracy & health disclaimer

AirAware AI currently uses the **Open-Meteo Air Quality API**, which provides atmospheric-composition estimates based on the **CAMS (Copernicus Atmosphere Monitoring Service) model**.

- Values shown by this application are model-based estimates, not measurements from an official CPCB monitoring station.
- The dashboard labels the index as **US AQI**; it should not be confused with India's CPCB AQI scale.
- Data availability, update timing, and geographic resolution depend on the upstream provider.
- AI-generated suggestions are general informational guidance, not medical advice or a diagnosis. Follow local public-health advisories and consult a qualified professional for health concerns.

## 🔐 Privacy & security

- The Gemini API key belongs in the backend `.env` file only.
- Do not commit `.env`; use `.env.example` to document required variables.
- Browser geolocation is requested only when the user chooses the current-location option. Users can search by city instead.
- Avoid sharing personal or sensitive information in AI chat prompts.

## 🧪 Before submitting or deploying

- [ ] Add a valid Gemini API key to the deployment environment.
- [ ] Confirm `.env` is not tracked by Git.
- [ ] Run `npm run build`.
- [ ] Test `/api/health`, city search, AQI retrieval, and Gemini chat.
- [ ] Test browser geolocation with permission granted and denied.
- [ ] Confirm the deployed frontend can reach the deployed backend.

> The frontend and Express API are separate runtime services. A production deployment must host the backend and configure the frontend API routing accordingly; the local Vite proxy is for development.

---

## 💙 Built to make everyday air-quality decisions easier

**Repository:** [github.com/sanant456/Airwave](https://github.com/sanant456/Airwave)

If AirAware AI is useful to you, consider giving the repository a ⭐.
