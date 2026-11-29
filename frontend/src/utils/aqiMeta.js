export const US_AQI_SCALE = [
  {
    level: "good",
    label: "Good",
    range: "0–50",
    min: 0,
    max: 50,
    summary: "Air quality is satisfactory and poses little or no risk.",
    advisory: "Ideal conditions for outdoor exercise and natural ventilation."
  },
  {
    level: "moderate",
    label: "Moderate",
    range: "51–100",
    min: 51,
    max: 100,
    summary: "Acceptable air quality; minor concern for unusually sensitive people.",
    advisory: "Most people can stay active outdoors; sensitive groups should pace exertion."
  },
  {
    level: "sensitive",
    label: "Unhealthy for Sensitive Groups",
    range: "101–150",
    min: 101,
    max: 150,
    summary: "Sensitive groups (children, older adults, asthma/heart conditions) may experience effects.",
    advisory: "Reduce prolonged or heavy outdoor exertion for sensitive individuals."
  },
  {
    level: "unhealthy",
    label: "Unhealthy",
    range: "151–200",
    min: 151,
    max: 200,
    summary: "Everyone may begin to experience health effects; sensitive groups face more serious risk.",
    advisory: "Limit outdoor exertion, wear a well-fitted N95/KN95 mask outdoors, and run HEPA filtration."
  },
  {
    level: "very-unhealthy",
    label: "Very Unhealthy",
    range: "201–300",
    min: 201,
    max: 300,
    summary: "Health alert: everyone may experience more serious health effects.",
    advisory: "Avoid outdoor physical activity; keep windows sealed and purify indoor air."
  },
  {
    level: "hazardous",
    label: "Hazardous",
    range: "301+",
    min: 301,
    max: 500,
    summary: "Health warning of emergency conditions; entire population is likely affected.",
    advisory: "Remain indoors with continuous air filtration and follow local public health advisories."
  }
];

export function getAqiMeta(level) {
  return (
    US_AQI_SCALE.find((item) => item.level === level) || {
      level: "unknown",
      label: "Unavailable",
      range: "—",
      min: 0,
      max: 500,
      summary: "Select a city to view live US AQI classification and health guidance.",
      advisory: "Search for any city above to fetch live atmospheric model estimates."
    }
  );
}

export const POLLUTANT_DEFINITIONS = [
  {
    key: "pm25",
    name: "PM2.5",
    fullName: "Fine Particulate Matter",
    unit: "µg/m³",
    reference: 15,
    description: "Inhalable particles ≤2.5 µm that can reach deep into the lungs."
  },
  {
    key: "pm10",
    name: "PM10",
    fullName: "Coarse Particulate Matter",
    unit: "µg/m³",
    reference: 45,
    description: "Dust, pollen, and smoke particles ≤10 µm."
  },
  {
    key: "no2",
    name: "NO₂",
    fullName: "Nitrogen Dioxide",
    unit: "µg/m³",
    reference: 25,
    description: "Traffic and combustion gas that can irritate airways."
  },
  {
    key: "ozone",
    name: "O₃",
    fullName: "Ground-Level Ozone",
    unit: "µg/m³",
    reference: 100,
    description: "Photochemical oxidant that peaks in sunny afternoon conditions."
  },
  {
    key: "so2",
    name: "SO₂",
    fullName: "Sulfur Dioxide",
    unit: "µg/m³",
    reference: 40,
    description: "Industrial and fossil-fuel emission linked to respiratory irritation."
  },
  {
    key: "co",
    name: "CO",
    fullName: "Carbon Monoxide",
    unit: "µg/m³",
    reference: 4000,
    description: "Colorless gas from incomplete combustion and vehicle exhaust."
  }
];

export function getDailyChecklistItems(level) {
  const isElevated = ["sensitive", "unhealthy", "very-unhealthy", "hazardous"].includes(level);
  const isSevere = ["unhealthy", "very-unhealthy", "hazardous"].includes(level);

  const items = [
    {
      id: "check-window",
      title: isElevated
        ? "Keep exterior windows and doors closed during peak traffic hours"
        : "Open cross-ventilating windows for 15–20 minutes of fresh air",
      category: "Indoor",
      priority: isElevated ? "High" : "Standard"
    },
    {
      id: "outdoor-timing",
      title: isSevere
        ? "Move workouts indoors and avoid strenuous outdoor exertion"
        : isElevated
          ? "Shorten outdoor workouts and monitor breathing comfort"
          : "Plan outdoor walks or cycling during low-traffic windows",
      category: "Outdoor",
      priority: isSevere ? "High" : "Standard"
    },
    {
      id: "mask-prep",
      title: isElevated
        ? "Pack a well-fitted N95/FFP2 respirator before commuting"
        : "Keep a spare N95 mask in your bag for dusty or congested corridors",
      category: "Protection",
      priority: isElevated ? "High" : "Low"
    },
    {
      id: "filter-check",
      title: isElevated
        ? "Run HEPA air purifier on medium-high in bedrooms and main living area"
        : "Inspect and dust air purifier pre-filters for optimal airflow",
      category: "Indoor",
      priority: isElevated ? "High" : "Standard"
    },
    {
      id: "hydrate-care",
      title: "Stay hydrated and check in on children, older adults, or asthma-prone family",
      category: "Health",
      priority: isElevated ? "High" : "Standard"
    },
    {
      id: "low-emission-trip",
      title: "Combine errands into one trip or use public transit / carpool",
      category: "Sustainability",
      priority: "Standard"
    }
  ];

  return items;
}

export function getIndoorRecommendations(level) {
  const isElevated = ["sensitive", "unhealthy", "very-unhealthy", "hazardous"].includes(level);
  const isSevere = ["unhealthy", "very-unhealthy", "hazardous"].includes(level);

  return [
    {
      title: "HEPA Filtration & Air Cleaning",
      priority: isSevere ? "Critical" : isElevated ? "Recommended" : "Maintain",
      detail: isElevated
        ? "Run true-HEPA purifiers continuously in occupied rooms, sized to room square footage, and avoid ozone-generating ionizers."
        : "Keep HEPA purifiers on auto or low mode to capture indoor dust, pet dander, and cooking aerosols."
    },
    {
      title: "Smart Ventilation Timing",
      priority: isElevated ? "Seal & Filter" : "Ventilate",
      detail: isElevated
        ? "Keep windows closed when outdoor AQI is elevated; use HVAC recirculation mode with a MERV-13+ filter if available."
        : "Cross-ventilate rooms during cleaner mid-day or early-morning hours to flush indoor CO₂ and VOCs."
    },
    {
      title: "Clean Cooking & Moisture Control",
      priority: "Daily Habit",
      detail: "Always run kitchen range hoods vented outdoors while cooking, avoid burning incense or candles indoors, and keep indoor humidity between 40–55%."
    },
    {
      title: "Entryway Dust Barrier",
      priority: isElevated ? "Recommended" : "Helpful",
      detail: "Leave shoes at the door and damp-mop hard floors rather than dry-sweeping to prevent settled particulates from resuspending."
    }
  ];
}

export function getLifestyleRecommendations(level) {
  const isElevated = ["sensitive", "unhealthy", "very-unhealthy", "hazardous"].includes(level);

  return [
    {
      title: "Zero-Idling & Clean Commuting",
      impact: "Cuts local NO₂ & PM2.5",
      detail: isElevated
        ? "Choose metro, rail, or carpooling over solo driving, and switch off engines at signals or pickup zones."
        : "Walk, cycle, or use electric/public transit for trips under 5 km to keep neighborhood air clean."
    },
    {
      title: "Energy & Peak-Load Conservation",
      impact: "Reduces power-plant emissions",
      detail: "Shift high-draw appliances (laundry, dishwashers) to off-peak hours and set thermostats 1–2°C efficiently."
    },
    {
      title: "Zero Open-Waste Burning",
      impact: "Prevents toxic smoke spikes",
      detail: "Compost garden trimmings and dry leaves instead of burning them, and report illegal waste burning to municipal helplines."
    },
    {
      title: "Support Urban Green Buffers",
      impact: "Long-term particulate sink",
      detail: "Back neighborhood tree-canopy projects and low-emission school zones that shield pedestrians from roadside exhaust."
    }
  ];
}

export const QUICK_CITIES = [
  "Delhi",
  "Bengaluru",
  "London",
  "Tokyo",
  "New York",
  "Singapore"
];
