import { useCallback, useEffect, useRef, useState } from "react";
import { ShieldAlert, Sparkles, Wind } from "lucide-react";
import {
  checkHealth,
  fetchAqiByCity,
  fetchAqiByCoords
} from "./services/api";
import Header from "./components/Header";
import LocationSearch from "./components/LocationSearch";
import AqiOverviewCard from "./components/AqiOverviewCard";
import PollutantGrid from "./components/PollutantGrid";
import GeminiAssistant from "./components/GeminiAssistant";
import ActionPlanner from "./components/ActionPlanner";
import RecommendationsSection from "./components/RecommendationsSection";
import "./App.css";

export default function App() {
  const [healthStatus, setHealthStatus] = useState("checking");
  const [healthMessage, setHealthMessage] = useState("");
  const [aqiData, setAqiData] = useState(null);
  const [loadingAqi, setLoadingAqi] = useState(true);
  const [aqiError, setAqiError] = useState("");
  const [locatingUser, setLocatingUser] = useState(false);
  const [geoNotice, setGeoNotice] = useState("");

  const lastRequestRef = useRef({ type: "city", value: "Delhi" });
  const aqiAbortRef = useRef(null);

  const verifyHealth = useCallback(async () => {
    setHealthStatus("checking");
    try {
      const data = await checkHealth();
      setHealthStatus(data.status === "ok" ? "ok" : "error");
      setHealthMessage(
        data.application
          ? `${data.application} connected (${new Date(
              data.timestamp
            ).toLocaleTimeString()})`
          : "API connected"
      );
    } catch (err) {
      setHealthStatus("error");
      setHealthMessage(err.message || "Backend API unreachable");
    }
  }, []);

  const loadByCity = useCallback(async (city) => {
    if (aqiAbortRef.current) aqiAbortRef.current.abort();
    const controller = new AbortController();
    aqiAbortRef.current = controller;

    lastRequestRef.current = { type: "city", value: city };
    setLoadingAqi(true);
    setAqiError("");
    setGeoNotice("");

    try {
      const data = await fetchAqiByCity(city, controller.signal);
      setAqiData(data);
    } catch (err) {
      if (err.name !== "AbortError") {
        setAqiError(err.message || "Unable to retrieve air-quality data.");
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoadingAqi(false);
      }
    }
  }, []);

  const loadByCoords = useCallback(async (latitude, longitude, label) => {
    if (aqiAbortRef.current) aqiAbortRef.current.abort();
    const controller = new AbortController();
    aqiAbortRef.current = controller;

    lastRequestRef.current = {
      type: "coords",
      latitude,
      longitude,
      label
    };
    setLoadingAqi(true);
    setAqiError("");
    setGeoNotice("");

    try {
      const data = await fetchAqiByCoords(
        latitude,
        longitude,
        label,
        controller.signal
      );
      setAqiData(data);
    } catch (err) {
      if (err.name !== "AbortError") {
        setAqiError(err.message || "Unable to retrieve air-quality data.");
      }
    } finally {
      if (!controller.signal.aborted) {
        setLoadingAqi(false);
      }
    }
  }, []);

  useEffect(() => {
    verifyHealth();
    loadByCity("Delhi");
    return () => {
      if (aqiAbortRef.current) aqiAbortRef.current.abort();
    };
  }, [verifyHealth, loadByCity]);

  function handleRetry() {
    const last = lastRequestRef.current;
    if (last.type === "coords") {
      loadByCoords(last.latitude, last.longitude, last.label);
    } else {
      loadByCity(last.value || "Delhi");
    }
  }

  function handleUseCurrentLocation() {
    if (!navigator.geolocation) {
      setGeoNotice("Geolocation is not supported by your browser.");
      return;
    }

    setLocatingUser(true);
    setGeoNotice("");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocatingUser(false);
        loadByCoords(
          position.coords.latitude,
          position.coords.longitude,
          "Current Location"
        );
      },
      (geoError) => {
        setLocatingUser(false);
        setGeoNotice(
          geoError.message ||
            "Location access was denied. Please search for a city instead."
        );
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  }

  return (
    <div id="top" className={`app-shell app-shell--${aqiData?.level || "unknown"}`}>
      <a href="#main-content" className="skip-link visually-hidden">
        Skip to main content
      </a>

      <Header
        healthStatus={healthStatus}
        healthMessage={healthMessage}
        onRetryHealth={verifyHealth}
        onUseCurrentLocation={handleUseCurrentLocation}
        locatingUser={locatingUser}
      />

      <section className="hero-section" aria-labelledby="hero-title">
        <div className="container hero-inner">
          <div className="hero-badge">
            <Sparkles size={14} aria-hidden="true" />
            <span>Open-Meteo CAMS + Gemini AI</span>
          </div>

          <h1 id="hero-title" className="hero-title">
            Breathe smarter with live atmospheric intelligence.
          </h1>
          <p className="hero-subtitle">
            Monitor real-time US AQI estimates, inspect 6 key pollutants, plan
            your day safely, and ask Gemini for personalized indoor and outdoor
            guidance.
          </p>

          <LocationSearch
            activeCity={aqiData?.location}
            loadingAqi={loadingAqi}
            onSelectCity={loadByCity}
            onSelectPlace={(place) =>
              loadByCoords(
                place.latitude,
                place.longitude,
                place.country
                  ? `${place.name}`
                  : place.name
              )
            }
          />

          {geoNotice && (
            <div className="inline-banner inline-banner--warn" role="status">
              <ShieldAlert size={15} aria-hidden="true" />
              <span>{geoNotice}</span>
            </div>
          )}
        </div>
      </section>

      <main id="main-content" className="container main-content" tabIndex={-1}>
        <section id="dashboard" className="dashboard-top">
          <AqiOverviewCard
            aqiData={aqiData}
            loading={loadingAqi}
            error={aqiError}
            onRetry={handleRetry}
          />
          <PollutantGrid aqiData={aqiData} loading={loadingAqi} />
        </section>

        <section className="workspace-grid" aria-label="AI Assistant and Daily Planner">
          <GeminiAssistant aqiData={aqiData} />
          <ActionPlanner aqiData={aqiData} />
        </section>

        <RecommendationsSection aqiData={aqiData} />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <Wind size={16} aria-hidden="true" />
            <span>
              <strong>AirAware AI</strong> — Urban Air Quality &amp; Sustainability
              Companion
            </span>
          </div>
          <p className="footer-note">
            Air quality estimates are sourced from the Open-Meteo Air Quality API
            (CAMS atmospheric model) and are not official CPCB monitoring-station
            readings.
          </p>
        </div>
      </footer>
    </div>
  );
}
