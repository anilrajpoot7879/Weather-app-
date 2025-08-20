// Replace 'YOUR_API_KEY' with your actual OpenWeatherMap API key
const API_KEY = 'YOUR_API_KEY';
const API_URL = 'https://api.openweathermap.org/data/2.5/weather';

// DOM elements
const weatherForm = document.getElementById('weatherForm');
const cityInput = document.getElementById('cityInput');
const loadingSpinner = document.getElementById('loadingSpinner');
const errorMessage = document.getElementById('errorMessage');
const weatherCard = document.getElementById('weatherCard');
const recentCitiesContainer = document.getElementById('recentCities');

// Store recent cities in memory (localStorage alternative for this demo)
let recentCities = [];

// Event listeners
weatherForm.addEventListener('submit', handleFormSubmit);
window.addEventListener('load', loadRecentCities);

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();
    const city = cityInput.value.trim();
    
    if (city === '') {
        alert('Please enter a city name');
        return;
    }
    
    getWeatherData(city);
}

// Fetch weather data for a city
async function getWeatherData(city) {
    // Check if API key is set
    if (API_KEY === 'YOUR_API_KEY') {
        showApiKeyError();
        return;
    }

    showLoading();
    hideError();
    hideWeatherCard();
    
    try {
        const response = await fetch(`${API_URL}?q=${city}&appid=${API_KEY}&units=metric`);
        
        if (!response.ok) {
            if (response.status === 401) {
                throw new Error('Invalid API key');
            } else if (response.status === 404) {
                throw new Error('City not found');
            } else {
                throw new Error('Weather data unavailable');
            }
        }
        
        const data = await response.json();
        displayWeatherData(data);
        addToRecentCities(city);
        
    } catch (error) {
        showError(error.message);
        console.error('Error fetching weather data:', error);
    } finally {
        hideLoading();
    }
}

// Fetch weather data by coordinates
async function getWeatherByCoords(lat, lon) {
    if (API_KEY === 'YOUR_API_KEY') {
        showApiKeyError();
        return;
    }

    showLoading();
    hideError();
    hideWeatherCard();
    
    try {
        const response = await fetch(`${API_URL}?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`);
        
        if (!response.ok) {
            throw new Error('Weather data unavailable');
        }
        
        const data = await response.json();
        displayWeatherData(data);
        addToRecentCities(data.name);
        
    } catch (error) {
        showError(error.message);
        console.error('Error fetching weather data:', error);
    } finally {
        hideLoading();
    }
}

// Display weather data on the UI
function displayWeatherData(data) {
    const {
        name,
        main: { temp, feels_like, humidity, pressure },
        weather: [{ description, main }],
        wind: { speed },
        visibility
    } = data;
    
    document.getElementById('cityName').textContent = name;
    document.getElementById('currentDate').textContent = getCurrentDate();
    document.getElementById('temp').textContent = Math.round(temp);
    document.getElementById('weatherIcon').textContent = getWeatherIcon(main);
    document.getElementById('description').textContent = description;
    document.getElementById('feelsLike').textContent = `Feels like ${Math.round(feels_like)}°C`;
    document.getElementById('humidity').textContent = `${humidity}%`;
    document.getElementById('windSpeed').textContent = `${Math.round(speed * 3.6)} km/h`;
    document.getElementById('pressure').textContent = `${pressure} hPa`;
    document.getElementById('visibility').textContent = `${(visibility / 1000).toFixed(1)} km`;
    
    showWeatherCard();
    cityInput.value = '';
}

// Get weather icon based on weather condition
function getWeatherIcon(weatherMain) {
    const icons = {
        'Clear': '☀️',
        'Clouds': '☁️',
        'Rain': '🌧️',
        'Drizzle': '🌦️',
        'Thunderstorm': '⛈️',
        'Snow': '❄️',
        'Mist': '🌫️',
        'Smoke': '🌫️',
        'Haze': '🌫️',
        'Dust': '🌫️',
        'Fog': '🌫️',
        'Sand': '🌫️',
        'Ash': '🌫️',
        'Squall': '💨',
        'Tornado': '🌪️'
    };
    
    return icons[weatherMain] || '🌤️';
}

// Get current date formatted
function getCurrentDate() {
    const options = { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    };
    return new Date().toLocaleDateString('en-US', options);
}

// Add city to recent searches
function addToRecentCities(city) {
    const cityName = city.toLowerCase();
    
    // Remove if already exists
    const index = recentCities.indexOf(cityName);
    if (index > -1) {
        recentCities.splice(index, 1);
    }
    
    // Add to beginning
    recentCities.unshift(cityName);
    
    // Keep only last 5
    if (recentCities.length > 5) {
        recentCities.pop();
    }
    
    saveRecentCities();
    displayRecentCities();
}

// Save recent cities (using memory for demo - replace with localStorage in production)
function saveRecentCities() {
    try {
        // In a real app, use: localStorage.setItem('recentCities', JSON.stringify(recentCities));
        console.log('Recent cities saved:', recentCities);
    } catch (error) {
        console.log('Could not save recent cities');
    }
}

// Load recent cities (using memory for demo - replace with localStorage in production)
function loadRecentCities() {
    try {
        // In a real app, use: const saved = localStorage.getItem('recentCities');
        // For demo purposes, start with empty array
        recentCities = [];
        displayRecentCities();
    } catch (error) {
        console.log('Could not load recent cities');
        recentCities = [];
    }
}

// Display recent cities
function displayRecentCities() {
    if (recentCities.length === 0) {
        recentCitiesContainer.innerHTML = '<p class="no-recent">No recent searches</p>';
        return;
    }
    
    const citiesHTML = recentCities.map(city => 
        `<span class="recent-city" onclick="getWeatherData('${city}')">${capitalizeFirst(city)}</span>`
    ).join('');
    
    recentCitiesContainer.innerHTML = citiesHTML;
}

// Capitalize first letter
function capitalizeFirst(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
}

// Get user's location weather
function getLocationWeather() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            position => {
                const { latitude, longitude } = position.coords;
                getWeatherByCoords(latitude, longitude);
            },
            error => {
                showError('Location access denied. Please enter a city manually.');
                console.log('Location access denied');
            }
        );
    } else {
        showError('Geolocation is not supported by this browser.');
    }
}

// UI helper functions
function showLoading() {
    loadingSpinner.classList.remove('hidden');
}

function hideLoading() {
    loadingSpinner.classList.add('hidden');
}

function showError(message = 'City not found. Please check the spelling and try again.') {
    errorMessage.querySelector('p').textContent = `⚠️ ${message}`;
    errorMessage.classList.remove('hidden');
}

function hideError() {
    errorMessage.classList.add('hidden');
}

function showWeatherCard() {
    weatherCard.classList.remove('hidden');
}

function hideWeatherCard() {
    weatherCard.classList.add('hidden');
}

function showApiKeyError() {
    showError('API key not configured. Please follow the setup instructions below.');
}

// Demo function - you can remove this in production
function loadDemoData() {
    // This function shows demo data when API key is not set
    const demoData = {
        name: "London",
        main: { temp: 22, feels_like: 25, humidity: 65, pressure: 1013 },
        weather: [{ description: "partly cloudy", main: "Clouds" }],
        wind: { speed: 3.5 },
        visibility: 10000
    };
    
    displayWeatherData(demoData);
}