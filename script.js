// Weather App Configuration
const API_KEY = 'demo'; // Replace with your OpenWeatherMap API key
const API_BASE_URL = 'https://api.open-meteo.com/v1/forecast';
const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';

// DOM Elements
const searchInput = document.getElementById('searchInput');
const addBtn = document.getElementById('addBtn');
const clearBtn = document.getElementById('clearBtn');
const weatherGrid = document.getElementById('weatherGrid');
const emptyState = document.getElementById('emptyState');
const tempUnitSelect = document.getElementById('tempUnit');
const suggestionsDiv = document.getElementById('suggestions');

// State
let locations = [];
let tempUnit = 'C';
let debounceTimer;

// Initialize
function init() {
    addBtn.addEventListener('click', addLocation);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addLocation();
        }
    });
    searchInput.addEventListener('input', handleSearch);
    clearBtn.addEventListener('click', clearAllLocations);
    tempUnitSelect.addEventListener('change', (e) => {
        tempUnit = e.target.value;
        updateAllCards();
    });

    // Close suggestions when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.search-section')) {
            suggestionsDiv.classList.remove('active');
        }
    });

    // Load saved locations from localStorage
    loadSavedLocations();
}

// Search for city suggestions
function handleSearch() {
    clearTimeout(debounceTimer);
    const query = searchInput.value.trim();

    if (query.length < 2) {
        suggestionsDiv.classList.remove('active');
        return;
    }

    debounceTimer = setTimeout(async () => {
        try {
            const response = await fetch(`${GEOCODING_URL}?name=${encodeURIComponent(query)}&count=5&language=en`);
            const data = await response.json();

            if (data.results && data.results.length > 0) {
                displaySuggestions(data.results);
            } else {
                suggestionsDiv.innerHTML = '<div class="suggestion-item">No results found</div>';
                suggestionsDiv.classList.add('active');
            }
        } catch (error) {
            console.error('Search error:', error);
            suggestionsDiv.classList.remove('active');
        }
    }, 300);
}

// Display search suggestions
function displaySuggestions(results) {
    suggestionsDiv.innerHTML = results
        .map((result) => {
            const name = result.name;
            const admin = result.admin1 || '';
            const country = result.country || '';
            const displayText = `${name}${admin ? ', ' + admin : ''}${country ? ', ' + country : ''}`;

            return `
                <div class="suggestion-item" data-lat="${result.latitude}" data-lon="${result.longitude}" data-name="${name}" data-country="${country}">
                    📍 ${displayText}
                </div>
            `;
        })
        .join('');

    suggestionsDiv.classList.add('active');

    // Add click handlers to suggestions
    document.querySelectorAll('.suggestion-item').forEach((item) => {
        item.addEventListener('click', () => {
            const lat = parseFloat(item.dataset.lat);
            const lon = parseFloat(item.dataset.lon);
            const name = item.dataset.name;
            const country = item.dataset.country;
            addLocationWithCoords(lat, lon, name, country);
            searchInput.value = '';
            suggestionsDiv.classList.remove('active');
        });
    });
}

// Add location with coordinates
function addLocationWithCoords(lat, lon, name, country) {
    const locationId = `${lat}_${lon}`;

    // Check if location already exists
    if (locations.some((loc) => loc.id === locationId)) {
        showNotification('This location is already added!');
        return;
    }

    const location = {
        id: locationId,
        lat,
        lon,
        name,
        country,
    };

    locations.push(location);
    saveLocations();
    updateWeatherCards();
}

// Add location from input
async function addLocation() {
    const query = searchInput.value.trim();

    if (!query) {
        showNotification('Please enter a location');
        return;
    }

    try {
        const response = await fetch(`${GEOCODING_URL}?name=${encodeURIComponent(query)}&count=1&language=en`);
        const data = await response.json();

        if (data.results && data.results.length > 0) {
            const result = data.results[0];
            addLocationWithCoords(result.latitude, result.longitude, result.name, result.country);
            searchInput.value = '';
            suggestionsDiv.classList.remove('active');
        } else {
            showNotification('Location not found');
        }
    } catch (error) {
        console.error('Error adding location:', error);
        showNotification('Error adding location');
    }
}

// Remove location
function removeLocation(locationId) {
    locations = locations.filter((loc) => loc.id !== locationId);
    saveLocations();
    updateWeatherCards();
}

// Clear all locations
function clearAllLocations() {
    if (locations.length === 0) return;
    if (confirm('Are you sure you want to clear all locations?')) {
        locations = [];
        saveLocations();
        updateWeatherCards();
    }
}

// Update all weather cards
async function updateWeatherCards() {
    if (locations.length === 0) {
        weatherGrid.innerHTML = '';
        emptyState.style.display = 'block';
        clearBtn.disabled = true;
        return;
    }

    emptyState.style.display = 'none';
    clearBtn.disabled = false;

    // Show loading state
    weatherGrid.innerHTML = locations
        .map((loc) => `<div class="weather-card"><div class="loading" style="font-size: 3em;">⏳</div></div>`)
        .join('');

    // Fetch weather for all locations
    const weatherPromises = locations.map((loc) => fetchWeather(loc));
    const results = await Promise.all(weatherPromises);

    // Render cards
    weatherGrid.innerHTML = results.map((result) => renderWeatherCard(result)).join('');

    // Add remove button event listeners
    document.querySelectorAll('.remove-btn').forEach((btn) => {
        btn.addEventListener('click', (e) => {
            const locationId = e.target.closest('.weather-card').dataset.locationId;
            removeLocation(locationId);
        });
    });
}

// Fetch weather data
async function fetchWeather(location) {
    try {
        const response = await fetch(
            `${API_BASE_URL}?latitude=${location.lat}&longitude=${location.lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&temperature_unit=${tempUnit === 'F' ? 'fahrenheit' : 'celsius'}`
        );
        const data = await response.json();

        const current = data.current;
        const weatherCode = current.weather_code;

        return {
            id: location.id,
            name: location.name,
            country: location.country,
            temperature: Math.round(current.temperature_2m),
            humidity: current.relative_humidity_2m,
            windSpeed: Math.round(current.wind_speed_10m * 10) / 10,
            weatherDescription: getWeatherDescription(weatherCode),
            weatherIcon: getWeatherIcon(weatherCode),
        };
    } catch (error) {
        console.error('Error fetching weather:', error);
        return {
            id: location.id,
            name: location.name,
            country: location.country,
            error: true,
        };
    }
}

// Render weather card
function renderWeatherCard(weather) {
    if (weather.error) {
        return `
            <div class="weather-card" data-location-id="${weather.id}">
                <div class="card-header">
                    <div>
                        <div class="location-name">${weather.name}</div>
                        <div class="location-country">${weather.country}</div>
                    </div>
                    <button class="remove-btn">×</button>
                </div>
                <div class="error-message">Failed to load weather data</div>
            </div>
        `;
    }

    const tempUnit_symbol = tempUnit === 'C' ? '°C' : '°F';
    const windUnit = tempUnit === 'C' ? 'km/h' : 'mph';

    return `
        <div class="weather-card" data-location-id="${weather.id}">
            <div class="card-header">
                <div>
                    <div class="location-name">${weather.name}</div>
                    <div class="location-country">${weather.country}</div>
                </div>
                <button class="remove-btn">×</button>
            </div>
            <div class="weather-main">
                <div class="weather-icon">${weather.weatherIcon}</div>
                <div>
                    <div class="temperature">${weather.temperature}${tempUnit_symbol}</div>
                    <div class="weather-description">${weather.weatherDescription}</div>
                </div>
            </div>
            <div class="weather-details">
                <div class="detail-item">
                    <span class="detail-label">💧 Humidity</span>
                    <span class="detail-value"><span class="green">${weather.humidity}</span>%</span>
                </div>
                <div class="detail-item">
                    <span class="detail-label">💨 Wind Speed</span>
                    <span class="detail-value"><span class="green">${weather.windSpeed}</span> ${windUnit}</span>
                </div>
            </div>
        </div>
    `;
}

// Update all cards (for temperature unit change)
function updateAllCards() {
    updateWeatherCards();
}

// Get weather description from WMO code
function getWeatherDescription(code) {
    const weatherCodes = {
        0: 'Clear sky',
        1: 'Mainly clear',
        2: 'Partly cloudy',
        3: 'Overcast',
        45: 'Foggy',
        48: 'Depositing rime fog',
        51: 'Light drizzle',
        53: 'Moderate drizzle',
        55: 'Dense drizzle',
        61: 'Slight rain',
        63: 'Moderate rain',
        65: 'Heavy rain',
        71: 'Slight snow',
        73: 'Moderate snow',
        75: 'Heavy snow',
        80: 'Slight rain showers',
        81: 'Moderate rain showers',
        82: 'Violent rain showers',
        85: 'Slight snow showers',
        86: 'Heavy snow showers',
        95: 'Thunderstorm',
        96: 'Thunderstorm with slight hail',
        99: 'Thunderstorm with heavy hail',
    };
    return weatherCodes[code] || 'Unknown';
}

// Get weather emoji icon
function getWeatherIcon(code) {
    if (code === 0) return '☀️';
    if (code === 1 || code === 2) return '🌤️';
    if (code === 3) return '☁️';
    if (code === 45 || code === 48) return '🌫️';
    if (code >= 51 && code <= 67) return '🌧️';
    if (code >= 71 && code <= 77 || code === 85 || code === 86) return '❄️';
    if (code === 80 || code === 81 || code === 82) return '⛈️';
    if (code >= 95 && code <= 99) return '⛈️';
    return '🌡️';
}

// Save locations to localStorage
function saveLocations() {
    localStorage.setItem('weatherAppLocations', JSON.stringify(locations));
}

// Load locations from localStorage
function loadSavedLocations() {
    const saved = localStorage.getItem('weatherAppLocations');
    if (saved) {
        locations = JSON.parse(saved);
        updateWeatherCards();
    }
}

// Show notification
function showNotification(message) {
    alert(message); // Replace with a better notification system if desired
}

// Start the app
init();