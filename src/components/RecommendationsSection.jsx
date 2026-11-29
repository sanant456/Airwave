import { Home, Leaf } from "lucide-react";
import {
  getIndoorRecommendations,
  getLifestyleRecommendations
} from "../utils/aqiMeta";

export default function RecommendationsSection({ aqiData }) {
  const level = aqiData?.level || "unknown";
  const indoorItems = getIndoorRecommendations(level);
  const lifestyleItems = getLifestyleRecommendations(level);

  return (
    <section
      id="guidance"
      className="recommendations-grid"
      aria-label="Indoor air quality and sustainable lifestyle recommendations"
    >
      <article className="card rec-card" aria-labelledby="indoor-heading">
        <div className="card-title-group">
          <span className="section-icon section-icon--indoor" aria-hidden="true">
            <Home size={18} />
          </span>
          <div>
            <h2 id="indoor-heading">Indoor Air Quality</h2>
            <p className="section-subtitle">
              Practical steps to keep indoor air clean and safe
            </p>
          </div>
        </div>

        <ul className="rec-list">
          {indoorItems.map((item) => (
            <li key={item.title} className="rec-item">
              <div className="rec-item-header">
                <h3>{item.title}</h3>
                <span className="rec-badge">{item.priority}</span>
              </div>
              <p>{item.detail}</p>
            </li>
          ))}
        </ul>
      </article>

      <article className="card rec-card" aria-labelledby="lifestyle-heading">
        <div className="card-title-group">
          <span className="section-icon section-icon--eco" aria-hidden="true">
            <Leaf size={18} />
          </span>
          <div>
            <h2 id="lifestyle-heading">Sustainable Lifestyle</h2>
            <p className="section-subtitle">
              Everyday choices that reduce local emissions
            </p>
          </div>
        </div>

        <ul className="rec-list">
          {lifestyleItems.map((item) => (
            <li key={item.title} className="rec-item">
              <div className="rec-item-header">
                <h3>{item.title}</h3>
                <span className="rec-badge rec-badge--eco">{item.impact}</span>
              </div>
              <p>{item.detail}</p>
            </li>
          ))}
        </ul>
      </article>
    </section>
  );
}
