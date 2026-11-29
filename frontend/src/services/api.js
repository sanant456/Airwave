
const rawBase = import.meta.env.VITE_API_BASE_URL?.trim().replace(/\/+$/, "");
const API_BASE = rawBase
  ? rawBase.endsWith("/api")
    ? rawBase
    : `${rawBase}/api`
  : "/api";

async function parseJsonResponse(response) {
  let data = null;

  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const message =
      data?.error || `Request failed with status ${response.status}`;

    throw new Error(message);
  }

  return data;
}

export async function checkHealth(signal) {
  const response = await fetch(`${API_BASE}/health`, { signal });
  return parseJsonResponse(response);
}

export async function searchLocations(query, signal) {
  const params = new URLSearchParams({
    q: query.trim()
  });

  const response = await fetch(
    `${API_BASE}/geocode?${params.toString()}`,
    { signal }
  );

  return parseJsonResponse(response);
}

export async function fetchAqiByCity(city, signal) {
  const params = new URLSearchParams({
    city: city.trim()
  });

  const response = await fetch(
    `${API_BASE}/aqi?${params.toString()}`,
    { signal }
  );

  return parseJsonResponse(response);
}

export async function fetchAqiByCoords(
  latitude,
  longitude,
  label,
  signal
) {
  const params = new URLSearchParams({
    lat: String(latitude),
    lon: String(longitude)
  });

  if (label) {
    params.set("city", label);
  }

  const response = await fetch(
    `${API_BASE}/aqi?${params.toString()}`,
    { signal }
  );

  return parseJsonResponse(response);
}

export async function sendChatMessage(
  message,
  airQuality,
  signal
) {
  const response = await fetch(`${API_BASE}/chat`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      message,
      airQuality: airQuality || null
    }),
    signal
  });

  return parseJsonResponse(response);
}
