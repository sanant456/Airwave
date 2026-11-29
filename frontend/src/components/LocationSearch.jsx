import { useEffect, useId, useRef, useState } from "react";
import { Search, MapPin, Loader2, X, AlertTriangle } from "lucide-react";
import { searchLocations } from "../services/api";
import { QUICK_CITIES } from "../utils/aqiMeta";

export default function LocationSearch({
  activeCity,
  loadingAqi,
  onSelectCity,
  onSelectPlace
}) {
  const inputId = useId();
  const listboxId = useId();
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const containerRef = useRef(null);
  const suppressNextSearchRef = useRef(false);

  useEffect(() => {
    function handleOutsideClick(event) {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutsideClick);
    return () => document.removeEventListener("mousedown", handleOutsideClick);
  }, []);

  useEffect(() => {
    if (suppressNextSearchRef.current) {
      suppressNextSearchRef.current = false;
      return;
    }
    const trimmed = query.trim();
    if (trimmed.length < 2) {
      return;
    }

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setIsSearching(true);
      setSearchError("");
      try {
        const data = await searchLocations(trimmed, controller.signal);
        setSuggestions(data.results || []);
        setHighlightedIndex(-1);
        setIsOpen(true);
      } catch (error) {
        if (error.name !== "AbortError") {
          setSuggestions([]);
          setSearchError(error.message || "Unable to search locations.");
          setIsOpen(true);
        }
      } finally {
        setIsSearching(false);
      }
    }, 280);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  function handleChoosePlace(place) {
    suppressNextSearchRef.current = true;
    setQuery(`${place.name}${place.country ? `, ${place.country}` : ""}`);
    setIsOpen(false);
    setHighlightedIndex(-1);
    onSelectPlace(place);
  }

  function handleSubmit(event) {
    event.preventDefault();
    if (highlightedIndex >= 0 && suggestions[highlightedIndex]) {
      handleChoosePlace(suggestions[highlightedIndex]);
      return;
    }
    const trimmed = query.trim();
    if (trimmed.length >= 2) {
      setIsOpen(false);
      onSelectCity(trimmed);
    }
  }

  function handleKeyDown(event) {
    if (!isOpen || suggestions.length === 0) {
      if (event.key === "Escape") setIsOpen(false);
      return;
    }

    if (event.key === "ArrowDown") {
      event.preventDefault();
      setHighlightedIndex((prev) =>
        prev < suggestions.length - 1 ? prev + 1 : 0
      );
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setHighlightedIndex((prev) =>
        prev > 0 ? prev - 1 : suggestions.length - 1
      );
    } else if (event.key === "Escape") {
      setIsOpen(false);
      setHighlightedIndex(-1);
    }
  }

  return (
    <div className="search-panel" ref={containerRef}>
      <search>
        <form className="search-form" onSubmit={handleSubmit}>
          <label htmlFor={inputId} className="visually-hidden">
            Search city or region for live air quality
          </label>
          <div className="search-input-wrap">
            <Search size={18} className="search-icon" aria-hidden="true" />
            <input
              id={inputId}
              type="search"
              className="search-input"
              placeholder="Search any city (e.g., Delhi, London, Tokyo)…"
              value={query}
              onChange={(e) => {
                const next = e.target.value;
                setQuery(next);
                if (next.trim().length < 2) {
                  setSuggestions([]);
                  setSearchError("");
                  setIsSearching(false);
                  setIsOpen(false);
                } else {
                  setIsOpen(true);
                }
              }}
              onFocus={() => {
                if (suggestions.length > 0 || searchError) {
                  setIsOpen(true);
                }
              }}
              onKeyDown={handleKeyDown}
              role="combobox"
              aria-autocomplete="list"
              aria-expanded={isOpen}
              aria-controls={listboxId}
              aria-activedescendant={
                highlightedIndex >= 0
                  ? `${listboxId}-opt-${highlightedIndex}`
                  : undefined
              }
            />
            {query && (
              <button
                type="button"
                className="search-clear"
                onClick={() => {
                  setQuery("");
                  setSuggestions([]);
                  setSearchError("");
                  setIsOpen(false);
                }}
                aria-label="Clear search"
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>
          <button
            type="submit"
            className="btn btn-primary"
            disabled={loadingAqi || query.trim().length < 2}
          >
            {loadingAqi ? (
              <>
                <Loader2 size={16} className="spin" aria-hidden="true" />
                <span>Loading…</span>
              </>
            ) : (
              <span>Check Air Quality</span>
            )}
          </button>
        </form>
      </search>

      {isOpen && query.trim().length >= 2 && (
        <div className="suggestions-dropdown" id={listboxId} role="listbox">
          {isSearching && (
            <div className="suggestion-status">
              <Loader2 size={15} className="spin" aria-hidden="true" />
              <span>Searching geocoding directory…</span>
            </div>
          )}

          {!isSearching && searchError && (
            <div className="suggestion-status suggestion-status--error">
              <AlertTriangle size={15} aria-hidden="true" />
              <span>{searchError}</span>
            </div>
          )}

          {!isSearching && !searchError && suggestions.length === 0 && (
            <div className="suggestion-status">
              <span>No matching locations found. Try another city name.</span>
            </div>
          )}

          {!isSearching &&
            !searchError &&
            suggestions.map((place, index) => {
              const isHighlighted = index === highlightedIndex;
              return (
                <button
                  key={`${place.name}-${place.latitude}-${place.longitude}`}
                  id={`${listboxId}-opt-${index}`}
                  type="button"
                  role="option"
                  aria-selected={isHighlighted}
                  className={`suggestion-item${
                    isHighlighted ? " suggestion-item--active" : ""
                  }`}
                  onClick={() => handleChoosePlace(place)}
                >
                  <MapPin size={16} className="suggestion-pin" aria-hidden="true" />
                  <span className="suggestion-main">
                    <strong>{place.name}</strong>
                    <span className="suggestion-sub">
                      {[place.admin1, place.country].filter(Boolean).join(", ")}
                    </span>
                  </span>
                  <span className="suggestion-coords">
                    {place.latitude.toFixed(2)}°, {place.longitude.toFixed(2)}°
                  </span>
                </button>
              );
            })}
        </div>
      )}

      <div className="quick-cities" aria-label="Quick city presets">
        <span className="quick-cities-label">Popular cities:</span>
        <div className="quick-cities-list">
          {QUICK_CITIES.map((city) => {
            const isActive =
              activeCity?.toLowerCase() === city.toLowerCase();
            return (
              <button
                key={city}
                type="button"
                className={`city-chip${isActive ? " city-chip--active" : ""}`}
                onClick={() => {
                  suppressNextSearchRef.current = true;
                  setQuery(city);
                  setIsOpen(false);
                  onSelectCity(city);
                }}
                disabled={loadingAqi}
              >
                {city}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
