const searchForm = document.getElementById("searchForm");
const cityInput = document.getElementById("cityInput");
const message = document.getElementById("message");
const weatherResult = document.getElementById("weatherResult");

// Convert weather codes into readable descriptions
function getWeatherDescription(code) {
    const weatherTypes = {
        0: "Clear Sky ☀️",
        1: "Mainly Clear 🌤️",
        2: "Partly Cloudy ⛅",
        3: "Overcast ☁️",
        45: "Foggy 🌫️",
        48: "Rime Fog 🌫️",
        51: "Light Drizzle 🌦️",
        53: "Moderate Drizzle 🌦️",
        55: "Heavy Drizzle 🌧️",
        61: "Light Rain 🌧️",
        63: "Moderate Rain 🌧️",
        65: "Heavy Rain 🌧️",
        71: "Light Snow ❄️",
        73: "Moderate Snow ❄️",
        75: "Heavy Snow ❄️",
        80: "Rain Showers 🌧️",
        81: "Moderate Showers 🌧️",
        82: "Heavy Showers ⛈️",
        95: "Thunderstorm ⛈️",
        96: "Thunderstorm with Hail ⛈️",
        99: "Severe Thunderstorm ⛈️"
    };

    return weatherTypes[code] || "Unknown Weather";
}

// Step 1: Search city coordinates
async function getCityCoordinates(city) {
    const url =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to find city. Try again.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please enter a valid city.");
    }

    return data.results[0];
}

// Step 2: Fetch weather information
async function getWeather(latitude, longitude) {
    const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=5&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Weather data is unavailable.");
    }

    return await response.json();
}

// Step 3: Display weather information
function displayWeather(city, data) {
    const current = data.current;
    const daily = data.daily;

    document.getElementById("cityName").textContent =
        `${city.name}, ${city.country}`;

    document.getElementById("weatherDescription").textContent =
        getWeatherDescription(current.weather_code);

    document.getElementById("temperature").textContent =
        Math.round(current.temperature_2m);

    document.getElementById("feelsLike").textContent =
        `Feels like: ${Math.round(current.apparent_temperature)}°C`;

    document.getElementById("humidity").textContent =
        `${current.relative_humidity_2m}%`;

    document.getElementById("windSpeed").textContent =
        `${current.wind_speed_10m} km/h`;

    document.getElementById("precipitation").textContent =
        `${current.precipitation} mm`;

    document.getElementById("maxTemp").textContent =
        `${Math.round(daily.temperature_2m_max[0])}°C`;

    displayForecast(daily);

    weatherResult.hidden = false;
}

// Step 4: Display five-day forecast
function displayForecast(daily) {
    const forecastContainer = document.getElementById("forecast");

    forecastContainer.innerHTML = "";

    daily.time.forEach((date, index) => {
        const day = new Date(date + "T12:00:00")
            .toLocaleDateString("en-US", {
                weekday: "short"
            });

        const description =
            getWeatherDescription(daily.weather_code[index]);

        const maxTemp = Math.round(
            daily.temperature_2m_max[index]
        );

        const minTemp = Math.round(
            daily.temperature_2m_min[index]
        );

        const card = document.createElement("div");

        card.className = "forecast-card";

        card.innerHTML = `
            <h3>${day}</h3>
            <p>${description}</p>
            <p>⬆ ${maxTemp}°C</p>
            <p>⬇ ${minTemp}°C</p>
        `;

        forecastContainer.appendChild(card);
    });
}

// Step 5: Handle search button
searchForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {
        message.textContent = "Please enter a city name.";
        return;
    }

    weatherResult.hidden = true;
    message.textContent = "Loading weather information...";

    try {
        const cityData = await getCityCoordinates(city);

        const weatherData = await getWeather(
            cityData.latitude,
            cityData.longitude
        );

        displayWeather(cityData, weatherData);

        message.textContent = "Weather information updated successfully!";

    } catch (error) {
        message.textContent = error.message;
        weatherResult.hidden = true;

    } finally {
        console.log("Weather search completed.");
    }
});
