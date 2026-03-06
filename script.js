// 🔐 DOMAIN-RESTRICTED API KEY
const API_KEY = "05936ac227701b1d143404326a7b77ae";
const CITIES = ["Ahmedabad", "Mumbai", "New York"];

// ================= CITY LOGIC =================
let lastCity = localStorage.getItem("lastCity");

function getRandomCity() {
  let city;
  do {
    city = CITIES[Math.floor(Math.random() * CITIES.length)];
  } while (city === lastCity);

  localStorage.setItem("lastCity", city);
  return city;
}

const CITY = getRandomCity();

// ================= ELEMENTS =================
const tempEl = document.getElementById("temp");
const conditionEl = document.getElementById("condition");
const windEl = document.getElementById("wind");
const humidityEl = document.getElementById("humidity");
const locationEl = document.getElementById("location");
const dateEl = document.getElementById("date");
const forecastEl = document.getElementById("forecast");

const canvas = document.getElementById("tempChart");
const ctx = canvas.getContext("2d");

// ================= LOAD WEATHER =================
async function loadWeather() {
  try {
    const res = await fetch(
      `https://api.openweathermap.org/data/2.5/forecast?q=${CITY}&units=metric&appid=${API_KEY}`,
    );

    const data = await res.json();

    updateCurrent(data);
    updateForecast(data);
    drawHourlyChart(data);
  } catch (err) {
    console.error("Weather API Error:", err);
  }
}

// ================= CURRENT WEATHER =================
function updateCurrent(data) {
  const current = data.list[0];

  tempEl.innerHTML = `${Math.round(current.main.temp)}<span>°C</span>`;
  conditionEl.innerText = current.weather[0].description;
  windEl.innerText = `${current.wind.speed} km/h`;
  humidityEl.innerText = `${current.main.humidity}%`;
  locationEl.innerText = `📍 ${data.city.name}, ${data.city.country}`;

  const today = new Date();
  dateEl.innerText = today.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  // 🌙 Day / Night
  const hour = new Date().getHours();
  document.body.classList.toggle("night", hour < 6 || hour > 18);
  document.body.classList.toggle("day", hour >= 6 && hour <= 18);

  // ⚡ Storm
  const weatherMain = current.weather[0].main.toLowerCase();
  document.body.classList.toggle(
    "storm",
    weatherMain.includes("storm") || weatherMain.includes("rain"),
  );

  updateWeatherIcon(weatherMain);
}

// ================= WEATHER ICON =================
function updateWeatherIcon(weatherMain) {
  const icon = document.getElementById("weatherIcon");
  icon.className = "weather-icon";

  if (weatherMain.includes("clear")) icon.classList.add("sunny");
  else if (weatherMain.includes("cloud")) icon.classList.add("cloudy");
  else if (weatherMain.includes("rain")) icon.classList.add("rainy");
  else if (weatherMain.includes("thunder") || weatherMain.includes("storm"))
    icon.classList.add("stormy");
  else if (weatherMain.includes("snow")) icon.classList.add("snowy");
  else icon.classList.add("cloudy");
}

// ================= FORECAST =================
function updateForecast(data) {
  forecastEl.innerHTML = "";

  const days = {};
  data.list.forEach((item) => {
    const day = new Date(item.dt_txt).toDateString();
    if (!days[day]) days[day] = item;
  });

  Object.values(days)
    .slice(0, 6)
    .forEach((item, index) => {
      const dayName = new Date(item.dt_txt).toLocaleDateString("en-US", {
        weekday: "long",
      });

      forecastEl.innerHTML += `
        <li class="${index === 0 ? "active" : ""}">
          ${dayName}
          <span>${Math.round(item.main.temp)}°</span>
        </li>`;
    });
}

// ================= HOURLY CHART =================
function drawHourlyChart(data) {
  const temps = data.list.slice(0, 8).map((i) => i.main.temp);

  canvas.width = canvas.parentElement.offsetWidth;
  canvas.height = 120;
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  ctx.strokeStyle = "#ffb703";
  ctx.lineWidth = 2;
  ctx.beginPath();

  temps.forEach((t, i) => {
    const x = (canvas.width / (temps.length - 1)) * i;
    const y = canvas.height - t * 3;
    i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  });

  ctx.stroke();
}

// ================= START =================
loadWeather();
