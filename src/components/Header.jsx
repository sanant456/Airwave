import { Wind, Activity, LocateFixed, RefreshCw, AlertCircle } from "lucide-react";

export default function Header({
  healthStatus,
  healthMessage,
  onRetryHealth,
  onUseCurrentLocation,
  locatingUser
}) {
  const isHealthy = healthStatus === "ok";
  const isChecking = healthStatus === "checking";

  return (
    <header className="site-header">
      <div className="container header-inner">
        <a href="#top" className="brand" aria-label="AirAware AI Home">
          <span className="brand-mark" aria-hidden="true">
            <Wind size={20} strokeWidth={2.2} />
          </span>
          <span className="brand-text">
            <strong>AirAware AI</strong>
            <span className="brand-sub">Atmospheric Intelligence</span>
          </span>
        </a>

        <nav className="header-nav" aria-label="Primary">
          <a href="#dashboard">Dashboard</a>
          <a href="#assistant">Gemini AI</a>
          <a href="#planner">Action Plan</a>
          <a href="#guidance">Guidance</a>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className={`health-pill health-pill--${healthStatus}`}
            onClick={onRetryHealth}
            title={healthMessage || "Check backend API status"}
            aria-label={`Backend API status: ${
              isHealthy ? "Connected" : isChecking ? "Checking" : "Offline"
            }. Click to refresh.`}
          >
            {isHealthy ? (
              <Activity size={14} aria-hidden="true" />
            ) : isChecking ? (
              <RefreshCw size={14} className="spin" aria-hidden="true" />
            ) : (
              <AlertCircle size={14} aria-hidden="true" />
            )}
            <span>
              {isHealthy
                ? "API Live"
                : isChecking
                  ? "Checking API"
                  : "API Offline"}
            </span>
          </button>

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={onUseCurrentLocation}
            disabled={locatingUser}
          >
            {locatingUser ? (
              <RefreshCw size={15} className="spin" aria-hidden="true" />
            ) : (
              <LocateFixed size={15} aria-hidden="true" />
            )}
            <span>{locatingUser ? "Locating…" : "My Location"}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
