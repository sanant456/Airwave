export function classifyAQI(value) {
  if (value == null || !Number.isFinite(Number(value))) {
    return { category: "Unavailable", level: "unknown" };
  }

  const aqi = Number(value);

  if (aqi <= 50) return { category: "Good", level: "good" };
  if (aqi <= 100) return { category: "Moderate", level: "moderate" };
  if (aqi <= 150) return {
    category: "Unhealthy for Sensitive Groups",
    level: "sensitive"
  };
  if (aqi <= 200) return { category: "Unhealthy", level: "unhealthy" };
  if (aqi <= 300) return { category: "Very Unhealthy", level: "very-unhealthy" };

  return { category: "Hazardous", level: "hazardous" };
}
