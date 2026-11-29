
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";
import { classifyAQI } from "./aqi.js";

dotenv.config();
if (!process.env.GEMINI_API_KEY) {
  dotenv.config({ path: new URL("../.env", import.meta.url) });
}

const app = express();
const PORT = process.env.PORT || 8787;

// Middleware
app.use(cors());
app.use(express.json({ limit: "1mb" }));

// Health check
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    application: "AirAware AI",
    timestamp: new Date().toISOString()
  });
});

// Location search
app.get("/api/geocode", async (req, res) => {
  try {
    const city = String(req.query.q || "").trim();

    if (city.length < 2 || city.length > 100) {
      return res.status(400).json({
        error: "Enter a valid city name."
      });
    }

    const url = new URL(
      "https://geocoding-api.open-meteo.com/v1/search"
    );

    url.search = new URLSearchParams({
      name: city,
      count: "5",
      language: "en",
      format: "json"
    });

    const response = await fetch(url, {
      signal: AbortSignal.timeout(10000)
    });

    if (!response.ok) {
      throw new Error("Geocoding provider unavailable");
    }

    const data = await response.json();

    res.json({
      results: (data.results || []).map(place => ({
        name: place.name,
        country: place.country,
        admin1: place.admin1 || "",
        latitude: place.latitude,
        longitude: place.longitude
      }))
    });

  } catch (error) {
    console.error("Geocoding error:", error.message);

    res.status(502).json({
      error: "Unable to find this location."
    });
  }
});

// Air quality data
app.get("/api/aqi", async (req, res) => {
  try {
    let latitude = Number(req.query.lat);
    let longitude = Number(req.query.lon);

    let location = req.query.city || "Selected location";
    let country = "";

    // Resolve city coordinates
    if (req.query.city) {
      const geoURL = new URL(
        "https://geocoding-api.open-meteo.com/v1/search"
      );

      geoURL.search = new URLSearchParams({
        name: String(req.query.city),
        count: "1",
        language: "en",
        format: "json"
      });

      const geoResponse = await fetch(geoURL, {
        signal: AbortSignal.timeout(10000)
      });

      if (!geoResponse.ok) {
        throw new Error("Geocoding unavailable");
      }

      const geoData = await geoResponse.json();
      const place = geoData.results?.[0];

      if (!place) {
        return res.status(404).json({
          error: "Location not found."
        });
      }

      latitude = place.latitude;
      longitude = place.longitude;
      location = place.name;
      country = place.country || "";
    }

    // Validate coordinates
    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      Math.abs(latitude) > 90 ||
      Math.abs(longitude) > 180
    ) {
      return res.status(400).json({
        error: "Provide a valid city or geographic coordinates."
      });
    }

    // Open-Meteo AQI API
    const aqiURL = new URL(
      "https://air-quality-api.open-meteo.com/v1/air-quality"
    );

    aqiURL.search = new URLSearchParams({
      latitude: String(latitude),
      longitude: String(longitude),
      current: [
        "us_aqi",
        "european_aqi",
        "pm2_5",
        "pm10",
        "nitrogen_dioxide",
        "carbon_monoxide",
        "sulphur_dioxide",
        "ozone"
      ].join(","),
      timezone: "auto"
    });

    const response = await fetch(aqiURL, {
      signal: AbortSignal.timeout(15000)
    });

    if (!response.ok) {
      throw new Error("AQI provider unavailable");
    }

    const data = await response.json();
    const current = data.current || {};
    const aqi = current.us_aqi;

    if (aqi == null) {
      throw new Error("AQI data currently unavailable");
    }

    res.json({
      location,
      country,
      latitude: data.latitude,
      longitude: data.longitude,
      aqi,
      ...classifyAQI(aqi),

      europeanAQI: current.european_aqi ?? null,

      pollutants: {
        pm25: current.pm2_5 ?? null,
        pm10: current.pm10 ?? null,
        no2: current.nitrogen_dioxide ?? null,
        co: current.carbon_monoxide ?? null,
        so2: current.sulphur_dioxide ?? null,
        ozone: current.ozone ?? null
      },

      timestamp: current.time || null,
      fetchedAt: new Date().toISOString(),
      indexType: "US AQI",
      source: "Open-Meteo Air Quality API",
      methodology: "CAMS atmospheric model estimate",

      disclaimer:
        "This is not an official CPCB monitoring-station reading."
    });

  } catch (error) {
    console.error("AQI error:", error.message);

    res.status(502).json({
      error: "Unable to retrieve air-quality data. Please retry."
    });
  }
});

// Gemini AI chat
app.post("/api/chat", async (req, res) => {
  try {
    const message = String(req.body?.message || "").trim();
    const air = req.body?.airQuality || null;

    if (!message || message.length > 1500) {
      return res.status(400).json({
        error: "Message must contain 1–1500 characters."
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(503).json({
        error: "Gemini API key is not configured."
      });
    }

    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY
    });

    const context = air
      ? JSON.stringify(air)
      : "No verified AQI data is currently available.";

    const prompt = `
You are AirAware AI, a friendly urban air-quality assistant.

Current air-quality context:
${context}

User question:
${message}

Instructions:
- Use provided measurements when available.
- Never invent AQI values or pollutant readings.
- Explain model estimates versus official measurements.
- Give practical indoor, outdoor and sustainable-lifestyle suggestions.
- Be careful when discussing children, older adults and respiratory conditions.
- Do not diagnose illnesses or replace medical professionals.
- Clearly state when data is unavailable.
- Keep responses useful, clear and structured.
`;

    const result = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
      contents: prompt
    });

    res.json({
      reply: result.text || "I could not generate a response.",
      poweredBy: "Gemini"
    });

  } catch (error) {
    console.error("Gemini error:", error.message);

    res.status(502).json({
      error: "AI assistant is temporarily unavailable."
    });
  }
});

// Local development only
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(
      `AirAware AI backend running at http://localhost:${PORT}`
    );
  });
}

// Export Express application for Vercel
export default app;
