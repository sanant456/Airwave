import { Wind } from "lucide-react";
import { POLLUTANT_DEFINITIONS } from "../utils/aqiMeta";

export default function PollutantGrid({ aqiData, loading }) {
  if (loading && !aqiData) {
    return (
      <section className="pollutants-section" aria-label="Pollutant measurements">
        <div className="section-heading">
          <h2>Pollutant Measurements</h2>
        </div>
        <div className="pollutant-grid">
          {POLLUTANT_DEFINITIONS.map((item) => (
            <div key={item.key} className="card pollutant-card">
              <div className="skeleton skeleton-title" />
              <div className="skeleton skeleton-score" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  const pollutants = aqiData?.pollutants || {};

  return (
    <section className="pollutants-section" aria-labelledby="pollutants-heading">
      <div className="section-heading">
        <div>
          <h2 id="pollutants-heading">Pollutant Measurements</h2>
          <p className="section-subtitle">
            Model-estimated surface concentrations in micrograms per cubic meter (µg/m³).
          </p>
        </div>
      </div>

      <div className="pollutant-grid">
        {POLLUTANT_DEFINITIONS.map((def) => {
          const rawValue = pollutants[def.key];
          const hasValue = rawValue != null && Number.isFinite(Number(rawValue));
          const numericVal = hasValue ? Number(rawValue) : 0;
          const ratio = hasValue
            ? Math.min(100, Math.round((numericVal / (def.reference * 2)) * 100))
            : 0;
          const isHigh = hasValue && numericVal > def.reference;

          return (
            <article key={def.key} className="card pollutant-card">
              <div className="pollutant-top">
                <div>
                  <h3 className="pollutant-name">{def.name}</h3>
                  <p className="pollutant-full">{def.fullName}</p>
                </div>
                <span
                  className={`pollutant-tag ${
                    !hasValue
                      ? "pollutant-tag--muted"
                      : isHigh
                        ? "pollutant-tag--elevated"
                        : "pollutant-tag--normal"
                  }`}
                >
                  {!hasValue ? "N/A" : isHigh ? "Elevated" : "Within ref"}
                </span>
              </div>

              <div className="pollutant-value-row">
                <span className="pollutant-value">
                  {hasValue ? numericVal.toFixed(1) : "—"}
                </span>
                <span className="pollutant-unit">{def.unit}</span>
              </div>

              <div className="pollutant-meter" aria-hidden="true">
                <div
                  className={`pollutant-meter-fill ${
                    isHigh ? "pollutant-meter-fill--elevated" : ""
                  }`}
                  style={{ width: `${ratio}%` }}
                />
              </div>

              <p className="pollutant-desc">{def.description}</p>
            </article>
          );
        })}
      </div>

      {!aqiData && (
        <div className="empty-hint">
          <Wind size={16} aria-hidden="true" />
          <span>Select a city to populate live pollutant concentrations.</span>
        </div>
      )}
    </section>
  );
}
