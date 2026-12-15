
// Get HTML Elements
const searchform = document.getElementById("searchform");
const cityInput = document.getElementById("cityInput");
const weatherResult = document.getElementById("weatherResult");
const errorMessage = document.getElementById("errorMessage");
const recentSearches = document.getElementById("recentSearches");

// Load Recent Searches from Local Storage
let recentCities = JSON.parse(localStorage.getItem("recentCities")) || [];

// Weather Description
function getWeatherInfo(code) {

   const weatherCodes = {
    0: { description: "سماء صافية", icon: "☀️" },
    1: { description: "غائم جزئياً", icon: "🌤️" },
    2: { description: "غائم جزئياً", icon: "⛅" },
    3: { description: "غائم", icon: "☁️" },
    45: { description: "ضباب", icon: "🌫️" },
    48: { description: "ضباب متجمد", icon: "🌫️" },
    51: { description: "رذاذ خفيف", icon: "🌦️" },
    53: { description: "رذاذ متوسط", icon: "🌦️" },
    55: { description: "رذاذ كثيف", icon: "🌧️" },
    61: { description: "مطر خفيف", icon: "🌧️" },
    63: { description: "مطر متوسط", icon: "🌧️" },
    65: { description: "مطر غزير", icon: "🌧️" },
    71: { description: "ثلوج خفيفة", icon: "🌨️" },
    73: { description: "ثلوج متوسطة", icon: "❄️" },
    75: { description: "ثلوج كثيفة", icon: "❄️" },
    80: { description: "زخات مطر خفيفة", icon: "🌦️" },
    81: { description: "زخات مطر متوسطة", icon: "🌧️" },
    82: { description: "زخات مطر قوية", icon: "⛈️" },
    95: { description: "عاصفة رعدية", icon: "⛈️" }
};

    return weatherCodes[code] || {
        description: "حالة الطقس غير معروفة",
        icon: "🌡️"
    };
}

// Fetch Weather Data
async function getWeather(city) {

    try {

        errorMessage.textContent = "";
        weatherResult.innerHTML = "<p>جاري تحميل بيانات الطقس...</p>";

        // Get City Coordinates
        const geoResponse = await fetch(
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=ar&format=json`
        );

        if (!geoResponse.ok) {
            throw new Error("حدث خطأ أثناء البحث عن المدينة");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("لم يتم العثور على المدينة");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        // Get Weather Information
        const weatherResponse = await fetch(
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m`
        );

        if (!weatherResponse.ok) {
            throw new Error("تعذر الحصول على بيانات الطقس");
        }

        const weatherData = await weatherResponse.json();

        // Display Weather
        displayWeather(location, weatherData);

        // Save City in Recent Searches
        saveRecentCity(location.name);

    } catch (error) {

        weatherResult.innerHTML = "";
        errorMessage.textContent = error.message;
    }
}

// Display Weather Data
function displayWeather(location, data) {

    const current = data.current;

    const weatherInfo = getWeatherInfo(current.weather_code);

    weatherResult.innerHTML = `
        <div class="weather-card">

            <h2>${location.name}</h2>

            <div class="weather-icon">
                ${weatherInfo.icon}
            </div>

            <p class="temperature">
                ${current.temperature_2m}°C
            </p>

            <p class="weather-description">
                ${weatherInfo.description}
            </p>

            <div class="weather-details">

                <div>
                    <p>الإحساس بالحرارة</p>
                    <strong>${current.apparent_temperature}°C</strong>
                </div>

                <div>
                    <p>الرطوبة</p>
                    <strong>${current.relative_humidity_2m}%</strong>
                </div>

                <div>
                    <p>سرعة الرياح</p>
                    <strong>${current.wind_speed_10m} كم/ساعة</strong>
                </div>

            </div>

        </div>
    `;
}

// Save Recent Searches
function saveRecentCity(city) {

    recentCities = recentCities.filter(
        (item) => item !== city
    );

    recentCities.unshift(city);

    recentCities = recentCities.slice(0, 5);

    localStorage.setItem(
        "recentCities",
        JSON.stringify(recentCities)
    );

    displayRecentSearches();
}

// Display Recent Searches
function displayRecentSearches() {

    recentSearches.innerHTML = "";

    recentCities.forEach((city) => {

        const button = document.createElement("button");

        button.textContent = city;

        button.addEventListener("click", () => {
            getWeather(city);
        });

        recentSearches.appendChild(button);
    });
}

// Search Form Event
searchform.addEventListener("submit", (event) => {

    event.preventDefault();

    const city = cityInput.value.trim();

    if (city === "") {
        errorMessage.textContent = "يرجى كتابة اسم المدينة";
        return;
    }

    getWeather(city);

    cityInput.value = "";
});

// Display Saved Searches on Page Load
displayRecentSearches();
