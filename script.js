const searchForm = document.querySelector("#search-form");
const locationInput = document.querySelector("#location-input");
const unitToggle = document.querySelector("#unit-toggle");
const statusEl = document.querySelector("#status");
const weatherCard = document.querySelector("#weather-card");

const cityNameEl = document.querySelector("#city-name");
const conditionsEl = document.querySelector("#conditions");
const tempEl = document.querySelector("#temp");
const feelsLikeEl = document.querySelector("#feels-like");
const humidityEl = document.querySelector("#humidity");
const windEl = document.querySelector("#wind");
const descriptionEl = document.querySelector("#description");

let currentWeather = null;
let currentUnit = "C";

async function fetchWeather(location) {
    const url = `https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${encodeURIComponent(location)}?unitGroup=metric`;
    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(`Could not find weather for "${location}" (HTTP ${response.status}).`);
    }

    return response.json();
}

function processWeatherData(raw) {
    const current = raw.currentConditions;
    return {
        city: raw.resolvedAddress,
        description: raw.description || "",
        conditions: current.conditions,
        tempC: current.temp,
        feelsLikeC: current.feelslike,
        humidity: current.humidity,
        windKph: current.windspeed,
        icon: current.icon || "",
    };
}

function formatTemp(tempC, unit) {
    if (unit === "F") {
        return `${Math.round((tempC * 9) / 5 + 32)}°F`;
    }
    return `${Math.round(tempC)}°C`;
}

function getThemeClass(icon) {
    if (icon.includes("rain") || icon.includes("thunder")) return "theme-rain";
    if (icon.includes("snow") || icon.includes("sleet") || icon.includes("hail")) return "theme-snow";
    if (icon.includes("clear")) return "theme-clear";
    if (icon.includes("cloud") || icon.includes("fog") || icon.includes("wind")) return "theme-cloudy";
    return "theme-default";
}

function renderWeather(data) {
    cityNameEl.textContent = data.city;
    conditionsEl.textContent = data.conditions;
    tempEl.textContent = formatTemp(data.tempC, currentUnit);
    feelsLikeEl.textContent = formatTemp(data.feelsLikeC, currentUnit);
    humidityEl.textContent = `${Math.round(data.humidity)}%`;
    windEl.textContent = `${Math.round(data.windKph)} km/h`;
    descriptionEl.textContent = data.description;

    document.body.className = getThemeClass(data.icon);
    weatherCard.classList.remove("hidden");
}

function setStatus(message, isError = false) {
    statusEl.textContent = message;
    statusEl.classList.toggle("error", isError);
}

searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    const location = locationInput.value.trim();
    if (!location) return;

    setStatus("Loading weather...");
    weatherCard.classList.add("hidden");

    try {
        const rawData = await fetchWeather(location);
        console.log("Raw API response:", rawData);

        currentWeather = processWeatherData(rawData);
        console.log("Processed weather:", currentWeather);

        renderWeather(currentWeather);
        setStatus("");
    } catch (error) {
        console.error(error);
        setStatus(error.message || "Something went wrong. Please try again.", true);
    }
});

unitToggle.addEventListener("click", () => {
    currentUnit = currentUnit === "C" ? "F" : "C";
    unitToggle.textContent = currentUnit === "C" ? "Switch to °F" : "Switch to °C";

    if (currentWeather) {
        renderWeather(currentWeather);
    }
});