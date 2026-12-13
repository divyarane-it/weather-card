const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");

const cityName = document.getElementById("city-name");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const humidity = document.getElementById("humidity");
const wind = document.getElementById("wind");
const errorMessage = document.getElementById("error-message");
const weatherIcon = document.getElementById("weather-icon");

async function getWeather() {

    const city = cityInput.value.trim();

    if (!city) {
        errorMessage.textContent = "Please enter a city name.";
        return;
    }

    errorMessage.textContent = "Loading...";
    searchBtn.disabled = true;

    try {

        // Get city coordinates

        const geoURL = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to find location.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Try another city.");
        }

        const location = geoData.results[0];

        // Fetch weather information

        const weatherURL = `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&wind_speed_unit=kmh&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather.");
        }

        const weatherData = await weatherResponse.json();

        const current = weatherData.current;

        // Weather descriptions and icons

        const weatherConditions = {
            0: ["Clear Sky", "☀"],
            1: ["Mainly Clear", "🌤"],
            2: ["Partly Cloudy", "⛅"],
            3: ["Overcast", "☁"],
            45: ["Foggy", "🌫"],
            48: ["Foggy", "🌫"],
            51: ["Light Drizzle", "🌦"],
            53: ["Drizzle", "🌦"],
            55: ["Heavy Drizzle", "🌧"],
            61: ["Light Rain", "🌧"],
            63: ["Rain", "🌧"],
            65: ["Heavy Rain", "🌧"],
            71: ["Light Snow", "❄"],
            73: ["Snow", "❄"],
            75: ["Heavy Snow", "❄"],
            80: ["Rain Showers", "🌦"],
            81: ["Rain Showers", "🌧"],
            82: ["Heavy Rain Showers", "⛈"],
            95: ["Thunderstorm", "⛈"],
            96: ["Thunderstorm with Hail", "⛈"],
            99: ["Heavy Thunderstorm", "⛈"]
        };

        const condition = weatherConditions[current.weather_code] || ["Unknown", "🌡"];

        // Display information

        cityName.textContent = `${location.name}, ${location.country}`;

        temperature.textContent = `${Math.round(current.temperature_2m)}°C`;

        description.textContent = condition[0];

        weatherIcon.textContent = condition[1];

        humidity.textContent = `${current.relative_humidity_2m}%`;

        wind.textContent = `${current.wind_speed_10m} km/h`;

        errorMessage.textContent = "";

    } catch (error) {

        errorMessage.textContent = error.message;

    } finally {

        searchBtn.disabled = false;

    }
}

searchBtn.addEventListener("click", getWeather);

cityInput.addEventListener("keypress", function(event) {

    if (event.key === "Enter") {
        getWeather();
    }

});