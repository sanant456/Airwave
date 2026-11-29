import {
  MapPin,
  RefreshCw,
  ShieldCheck,
  AlertTriangle,
  AlertOctagon,
  Info,
  Clock,
  Globe
} from "lucide-react";
import { getAqiMeta, US_AQI_SCALE } from "../utils/aqiMeta";

function CategoryIcon({ level }) {
  if (level === "good") return <ShieldCheck size={16} aria-hidden="true" />;
  if (level === "moderate") return <Info size={16} aria-hidden="true" />;
  if (level === "sensitive" || level === "unhealthy") {
    return <AlertTriangle size={16} aria-hidden="true" />;
  }
  return <AlertOctagon size={16} aria-hidden="true" />;
}

export default function AqiOverviewCard({
  aqiData,
  loading,
  error,
  onRetry
}) {
  if (loading && !aqiData) {
    return (
      <section className="card aqi-hero-card aqi-hero-card--loading" aria-busy="true">
        <div className="skeleton skeleton-title" />
        <div className="skeleton skeleton-score" />
        <div className="skeleton skeleton-bar" />
        <div className="skeleton skeleton-text" />
      </section>
    );
  }

  if (error && !aqiData) {
    return (
      <section className="card state-card state-card--error" role="alert">
        <AlertTriangle size={28} className="state-icon" aria-hidden="true" />
        <h2>Unable to load air quality data</h2>
        <p>{error}</p>
        <button type="button" className="btn btn-primary" onClick={onRetry}>
          <RefreshCw size={16} aria-hidden="true" />
          <span>Retry Request</span>
        </button>
      </section>
    );
  }

  if (!aqiData) {
    return (
      <section className="card state-card">
        <MapPin size={28} className="state-icon" aria-hidden="true" />
        <h2>Select a location to begin</h2>
        <p>
          Search for a city above or use your current location to inspect live
          Open-Meteo US AQI model estimates and pollutant concentrations.
        </p>
      </section>
    );
  }

  const meta = getAqiMeta(aqiData.level);
  const clampedPercent = Math.min(100, Math.max(0, (Number(aqiData.aqi) / 350) * 100));
  const formattedTime = aqiData.timestamp
    ? new Date(aqiData.timestamp).toLocaleString([], {
        dateStyle: "medium",
        timeStyle: "short"
      })
    : "Recent";

  return (
    <section
      className={`card aqi-hero-card aqi-level--${aqiData.level}`}
      aria-labelledby="aqi-location-heading"
    >
      {error && (
        <div className="inline-banner inline-banner--error" role="alert">
          <AlertTriangle size={15} aria-hidden="true" />
          <span>{error}</span>
          <button type="button" className="inline-retry" onClick={onRetry}>
            Retry
          </button>
        </div>
      )}

      <div className="aqi-card-top">
        <div>
          <div className="location-eyebrow">
            <MapPin size={15} aria-hidden="true" />
            <span>
              {aqiData.country
                ? `${aqiData.location}, ${aqiData.country}`
                : aqiData.location}
            </span>
          </div>
          <h2 id="aqi-location-heading" className="aqi-card-title">
            Live Air Quality Index
          </h2>
          <p className="aqi-coords">
            <Globe size={13} aria-hidden="true" />
            <span>
              {Number(aqiData.latitude).toFixed(3)}°,{" "}
              {Number(aqiData.longitude).toFixed(3)}°
            </span>
            <span aria-hidden="true">•</span>
            <Clock size={13} aria-hidden="true" />
            <span>Model time: {formattedTime}</span>
          </p>
        </div>

        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={onRetry}
          disabled={loading}
          aria-label="Refresh air quality reading"
        >
          <RefreshCw
            size={15}
            className={loading ? "spin" : ""}
            aria-hidden="true"
          />
          <span>{loading ? "Updating…" : "Refresh"}</span>
        </button>
      </div>

      <div className="aqi-score-row">
        <div className="aqi-score-block">
          <div className="aqi-number-wrap">
            <span className="aqi-number">{aqiData.aqi}</span>
            <span className="aqi-unit">{aqiData.indexType || "US AQI"}</span>
          </div>

          <div className={`aqi-badge aqi-badge--${aqiData.level}`}>
            <CategoryIcon level={aqiData.level} />
            <span>{aqiData.category || meta.label}</span>
          </div>
        </div>

        <div className="aqi-meta-pills">
          {aqiData.europeanAQI != null && (
            <div className="mini-stat">
              <span className="mini-stat-label">European AQI</span>
              <strong className="mini-stat-value">{aqiData.europeanAQI}</strong>
            </div>
          )}
          <div className="mini-stat">
            <span className="mini-stat-label">Methodology</span>
            <strong className="mini-stat-value">
              {aqiData.methodology || "CAMS atmospheric model"}
            </strong>
          </div>
        </div>
      </div>

      <div className="aqi-scale" aria-label="US AQI Severity Scale">
        <div className="aqi-scale-bar">
          {US_AQI_SCALE.map((band) => (
            <span
              key={band.level}
              className={`scale-segment scale-segment--${band.level}`}
              title={`${band.label} (${band.range})`}
            />
          ))}
          <span
            className="scale-marker"
            style={{ left: `${clampedPercent}%` }}
            aria-hidden="true"
          />
        </div>
        <div className="aqi-scale-labels">
          <span>0 Good</span>
          <span>100 Moderate</span>
          <span>150 Sensitive</span>
          <span>200 Unhealthy</span>
          <span>300+ Hazardous</span>
        </div>
      </div>

      <p className="aqi-summary">
        <strong>Health Impact:</strong> {meta.summary} {meta.advisory}
      </p>

      <div className="disclaimer-box" role="note">
        <Info size={16} className="disclaimer-icon" aria-hidden="true" />
        <div>
          <strong>Model Estimate Disclaimer:</strong>{" "}
          {aqiData.disclaimer ||
            "This is not an official CPCB monitoring-station reading."}{" "}
          Data provided via {aqiData.source || "Open-Meteo Air Quality API"} (
          {aqiData.methodology || "CAMS atmospheric model estimate"}).
        </div>
      </div>
    </section>
  );
}
