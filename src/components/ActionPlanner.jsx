import { useId, useState } from "react";
import { CheckSquare, Plus, RotateCcw, Check } from "lucide-react";
import { getDailyChecklistItems } from "../utils/aqiMeta";

export default function ActionPlanner({ aqiData }) {
  const customInputId = useId();
  const level = aqiData?.level || "unknown";
  const [doneMap, setDoneMap] = useState({});
  const [customItems, setCustomItems] = useState([]);
  const [customTitle, setCustomTitle] = useState("");

  const items = [...getDailyChecklistItems(level), ...customItems].map(
    (item) => ({
      ...item,
      done: Boolean(doneMap[item.id])
    })
  );

  function toggleItem(id) {
    setDoneMap((prev) => ({ ...prev, [id]: !prev[id] }));
  }

  function handleAddCustom(event) {
    event.preventDefault();
    const trimmed = customTitle.trim();
    if (!trimmed) return;

    setCustomItems((prev) => [
      ...prev,
      {
        id: `custom-${Date.now()}`,
        title: trimmed,
        category: "Custom",
        priority: "Personal"
      }
    ]);
    setCustomTitle("");
  }

  function handleReset() {
    setDoneMap({});
    setCustomItems([]);
  }

  const completedCount = items.filter((item) => item.done).length;
  const totalCount = items.length;
  const progressPct =
    totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <section
      id="planner"
      className="card planner-card"
      aria-labelledby="planner-heading"
    >
      <div className="card-header-row">
        <div className="card-title-group">
          <span className="section-icon" aria-hidden="true">
            <CheckSquare size={18} />
          </span>
          <div>
            <h2 id="planner-heading">Daily Action Planner</h2>
            <p className="section-subtitle">
              {aqiData
                ? `Tailored for ${aqiData.location} (${aqiData.category})`
                : "General daily clean-air checklist"}
            </p>
          </div>
        </div>

        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={handleReset}
          aria-label="Reset checklist"
        >
          <RotateCcw size={14} aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      <div className="planner-progress">
        <div className="planner-progress-meta">
          <span>
            {completedCount} of {totalCount} actions completed
          </span>
          <strong>{progressPct}%</strong>
        </div>
        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={progressPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Daily action checklist completion"
        >
          <div
            className="progress-fill"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      <div className="checklist-items">
        {items.map((item) => (
          <label
            key={item.id}
            className={`checklist-row${item.done ? " checklist-row--done" : ""}`}
          >
            <input
              type="checkbox"
              className="checklist-native-input"
              checked={item.done}
              onChange={() => toggleItem(item.id)}
            />
            <span className="checklist-box" aria-hidden="true">
              {item.done && <Check size={13} strokeWidth={3} />}
            </span>
            <span className="checklist-content">
              <span className="checklist-title">{item.title}</span>
              <span className="checklist-tags">
                <span className="tag-pill">{item.category}</span>
                {item.priority === "High" && (
                  <span className="tag-pill tag-pill--high">Priority</span>
                )}
              </span>
            </span>
          </label>
        ))}
      </div>

      <form className="planner-add-form" onSubmit={handleAddCustom}>
        <label htmlFor={customInputId} className="visually-hidden">
          Add a custom daily action
        </label>
        <input
          id={customInputId}
          type="text"
          className="planner-input"
          placeholder="Add a custom action (e.g., Replace bedroom HEPA filter)…"
          maxLength={120}
          value={customTitle}
          onChange={(e) => setCustomTitle(e.target.value)}
        />
        <button
          type="submit"
          className="btn btn-secondary btn-sm"
          disabled={!customTitle.trim()}
        >
          <Plus size={15} aria-hidden="true" />
          <span>Add</span>
        </button>
      </form>
    </section>
  );
}
