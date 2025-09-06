// API key - Replace with your own from https://openweathermap.org/api
const apiKey = "185bfec0c8ae8d0f12e8b723d16f6216";

// Track units (Celsius/Fahrenheit)
let units = "metric"; // default Celsius
let unitSymbol = "C";

// DOM Elements
const defaultCitiesDiv = document.getElementById("default-cities");
const weatherContainer = document.getElementById("weather-container");
const loader = document.getElementById("loader");
const toggleBtn = document.getElementById("toggle-btn");
const cityInput = document.getElementById("city-input");
const searchBtn = document.getElementById("search-btn");

// Important Indian cities
const cities = ["Delhi", "Mumbai", "Kolkata", "Chennai", "Bengaluru", "Hyderabad","Visakhapatnam", "Ahmedabad", "Pune", "Jaipur","Guwahati","Patna","Raipur","Panaji","Gurugram","Shimla","Ranchi","Thiruvananthapuram","Indore","Imphal","Shillong","Aizawl","Kohima","Amritsar","Gangtok","Agartala","Dehradun","Chandigarh","Srinagar","Leh"];

// Initialize the dashboard when page loads
document.addEventListener('DOMContentLoaded', initDashboard);

// Loader functions
function showLoader() {
  loader.classList.remove('hidden');
}

function hideLoader() {
  loader.classList.add('hidden');
}

// Create weather card
function createWeatherCard(data) {
  const iconCode = data.weather[0].icon;
  const iconUrl = `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
  const condition = data.weather[0].main.toLowerCase();

  // Background color based on weather condition
  let bgColor;
  if (condition.includes("clear")) bgColor = "#FFD93D";
  else if (condition.includes("cloud")) bgColor = "#B0BEC5";
  else if (condition.includes("rain") || condition.includes("drizzle")) bgColor = "#4FC3F7";
  else if (condition.includes("thunderstorm")) bgColor = "#9575CD";
  else if (condition.includes("snow")) bgColor = "#E1F5FE";
  else if (condition.includes("mist") || condition.includes("fog") || condition.includes("haze")) bgColor = "#D3D3D3";
  else bgColor = "#A5D6A7";

  // Local time calculation
  const timezoneOffset = data.timezone; // in seconds
  const utcTime = Date.now() + (new Date().getTimezoneOffset() * 60000);
  const localTime = new Date(utcTime + (timezoneOffset * 1000));
  const timeString = localTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const dateString = localTime.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });

  const card = document.createElement("div");
  card.classList.add("weather-card");
  card.style.background = bgColor;

  card.innerHTML = `
    <h3>${data.name}, ${data.sys.country}</h3>
    <p><small><i class="far fa-clock"></i> ${dateString}, ${timeString}</small></p>
    <img src="${iconUrl}" alt="${data.weather[0].description}">
    <p><i class="fas fa-temperature-high"></i> Temp: ${Math.round(data.main.temp)}°${unitSymbol}</p>
    <p><i class="fas fa-cloud"></i> Condition: ${data.weather[0].description}</p>
    <div class="weather-info">
      <p><i class="fas fa-tint"></i> Humidity: ${data.main.humidity}%</p>
      <p><i class="fas fa-wind"></i> Wind: ${data.wind.speed} ${units === "metric" ? "m/s" : "mph"}</p>
      <p><i class="fas fa-temperature-low"></i> Min: ${Math.round(data.main.temp_min)}°${unitSymbol}</p>
      <p><i class="fas fa-temperature-high"></i> Max: ${Math.round(data.main.temp_max)}°${unitSymbol}</p>
    </div>
  `;
  return card;
}

// Fetch forecast
function getForecast(lat, lon, container) {
  const forecastUrl = `https://api.openweathermap.org/data/2.5/onecall?lat=${lat}&lon=${lon}&exclude=current,minutely,hourly,alerts&appid=${apiKey}&units=${units}`;

  fetch(forecastUrl)
    .then(response => {
      if (!response.ok) {
        throw new Error('Forecast not available');
      }
      return response.json();
    })
    // .then(data => {
    //   const forecastDiv = document.createElement("div");
    //   forecastDiv.classList.add("forecast");

    //   data.daily.slice(0, 7).forEach(day => {
    //     const date = new Date(day.dt * 1000);
    //     const dateStr = date.toLocaleDateString([], { weekday: 'short', day: 'numeric', month: 'short' });
    //     const iconUrl = `https://openweathermap.org/img/wn/${day.weather[0].icon}@2x.png`;

    //     const dayCard = document.createElement("div");
    //     dayCard.classList.add("forecast-card");
    //     dayCard.innerHTML = `
    //       <h4>${dateStr}</h4>
    //       <img src="${iconUrl}" alt="${day.weather[0].description}">
    //       <p><i class="fas fa-temperature-high"></i> Max: ${Math.round(day.temp.max)}°${unitSymbol}</p>
    //       <p><i class="fas fa-temperature-low"></i> Min: ${Math.round(day.temp.min)}°${unitSymbol}</p>
    //       <p>${day.weather[0].main}</p>
    //     `;
    //     forecastDiv.appendChild(dayCard);
    //   });

    //   container.appendChild(forecastDiv);
    // })
    // // .catch(err => {
    //   console.error("Error fetching forecast:", err);
    //   const errorMsg = document.createElement("p");
    //   errorMsg.textContent = "7-day forecast not available for this location.";
    //   errorMsg.style.color = "white";
    //   errorMsg.style.textAlign = "center";
    //   errorMsg.style.marginTop = "15px";
    //   container.appendChild(errorMsg);
    // });

    // .catch(error => {
    //   console.error("Error fetching forecast:", error);
    // });
}

// Fetch current weather
function getWeather(city, container, clear = false) {
  const apiUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=${units}`;

  showLoader();

  fetch(apiUrl)
    .then(response => {
      if (!response.ok) {
        throw new Error('City not found');
      }
      return response.json();
    })
    .then(data => {
      if (clear) container.innerHTML = "";

      const card = createWeatherCard(data);
      container.appendChild(card);

      // Fetch forecast
      getForecast(data.coord.lat, data.coord.lon, container);
    })
    .catch(error => {
      console.error("Error fetching weather:", error);
      if (clear) {
        container.innerHTML = `<p class="error-message">City not found. Please check the spelling and try again.</p>`;
      }
    })
    .finally(() => {
      hideLoader();
    });
}

// Load default cities
function loadDefaultCities() {
  defaultCitiesDiv.innerHTML = "";
  cities.forEach(city => getWeather(city, defaultCitiesDiv));
}

// Initialize the dashboard
function initDashboard() {
  loadDefaultCities();
  
  // Search button event
  searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (city) {
      getWeather(city, weatherContainer, true);
    }
  });
  
  // Enter key in search field
  cityInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
      const city = cityInput.value.trim();
      if (city) {
        getWeather(city, weatherContainer, true);
      }
    }
  });
  
  // Toggle Celsius ↔ Fahrenheit
  toggleBtn.addEventListener("click", () => {
    if (units === "metric") {
      units = "imperial";
      unitSymbol = "F";
      toggleBtn.innerHTML = '<i class="fas fa-exchange-alt"></i> Switch to °C';
    } else {
      units = "metric";
      unitSymbol = "C";
      toggleBtn.innerHTML = '<i class="fas fa-exchange-alt"></i> Switch to °F';
    }

    // Refresh data
    loadDefaultCities();
    const city = cityInput.value.trim();
    if (city) {
      getWeather(city, weatherContainer, true);
    }
  });
}