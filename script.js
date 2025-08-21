// Weather App JavaScript
class WeatherApp {
    constructor() {
        // OpenWeather API configuration
        this.API_KEY = 'a43d9a016b595d8b7ddd4a4751152783'; // OpenWeather API key
        this.BASE_URL = 'https://api.openweathermap.org/data/2.5';
        this.FORECAST_URL = 'https://api.openweathermap.org/data/2.5/forecast';
        this.ICON_URL = 'https://openweathermap.org/img/wn';
        
        // Temperature unit (celsius or fahrenheit)
        this.currentUnit = 'celsius';
        this.currentWeatherData = null;
        this.currentTheme = null;
        
        // Weather effects container
        this.weatherEffectsContainer = null;
        this.themeToggle = document.getElementById('themeToggle');
        this.currentUserTheme = this.getStoredTheme() || 'light';
        
        // Search history properties
        this.searchHistory = this.getStoredSearchHistory() || [];
        this.searchHistoryDropdown = document.getElementById('searchHistory');
        this.searchHistoryList = document.getElementById('searchHistoryList');
        this.clearHistoryBtn = document.getElementById('clearHistory');
        this.isHistoryVisible = false;
        
        // Initialize the app
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.updateDateTime();
        this.initWeatherEffects();
        this.initThemeSystem();
        this.initSearchHistory();
        
        // Check if API key is set
        if (this.API_KEY === 'YOUR_API_KEY_HERE') {
            this.showError('Please set your OpenWeather API key in the script.js file. Get your free API key at openweathermap.org');
            return;
        }
        
        // Try to get user's location on load with fallback
        this.getCurrentLocationWithFallback();
    }
    
    bindEvents() {
        // Search functionality
        const searchBtn = document.getElementById('searchBtn');
        const cityInput = document.getElementById('cityInput');
        const locationBtn = document.getElementById('locationBtn');
        const retryBtn = document.getElementById('retryBtn');
        
        // Temperature unit buttons
        const celsiusBtn = document.getElementById('celsiusBtn');
        const fahrenheitBtn = document.getElementById('fahrenheitBtn');
        
        searchBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            if (this.isHistoryVisible) {
                this.hideSearchHistory();
            } else {
                this.searchWeather();
            }
        });
        
        cityInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') {
                this.searchWeather();
            }
        });
        
        cityInput.addEventListener('focus', () => {
            if (this.searchHistory.length > 0) {
                this.showSearchHistory();
            }
        });
        
        locationBtn.addEventListener('click', () => this.getCurrentLocation());
        retryBtn.addEventListener('click', () => this.retryLastRequest());
        
        celsiusBtn.addEventListener('click', () => this.switchUnit('celsius'));
        fahrenheitBtn.addEventListener('click', () => this.switchUnit('fahrenheit'));
        
        // Close search history when clicking outside
        document.addEventListener('click', (e) => {
            if (!e.target.closest('.search-container')) {
                this.hideSearchHistory();
            }
        });
    }
    
    // Show loading state
    showLoading() {
        document.getElementById('loadingState').classList.remove('hidden');
        document.getElementById('errorState').classList.add('hidden');
        document.getElementById('weatherDisplay').classList.add('hidden');
    }
    
    // Hide loading state
    hideLoading() {
        document.getElementById('loadingState').classList.add('hidden');
    }
    
    // Show error state
    showError(message) {
        this.hideLoading();
        document.getElementById('errorMessage').textContent = message;
        document.getElementById('errorState').classList.remove('hidden');
        document.getElementById('weatherDisplay').classList.add('hidden');
    }
    
    // Show weather display
    showWeatherDisplay() {
        this.hideLoading();
        document.getElementById('errorState').classList.add('hidden');
        document.getElementById('weatherDisplay').classList.remove('hidden');
    }
    
    // Get current location using Geolocation API
    getCurrentLocation() {
        if (!navigator.geolocation) {
            this.showError('Geolocation is not supported by this browser.');
            return;
        }
        
        this.showLoading();
        
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                this.getWeatherByCoords(latitude, longitude);
            },
            (error) => {
                let errorMessage = 'Unable to get your location. ';
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        errorMessage += 'Location access denied by user. Please enable location permissions or search for a city manually.';
                        break;
                    case error.POSITION_UNAVAILABLE:
                        errorMessage += 'Location information unavailable. Please try searching for a city instead.';
                        break;
                    case error.TIMEOUT:
                        errorMessage += 'Location request timed out. Please try again or search for a city manually.';
                        break;
                    default:
                        errorMessage += 'An unknown error occurred. Please try searching for a city instead.';
                        break;
                }
                this.showError(errorMessage);
            },
            {
                enableHighAccuracy: false, // Changed to false for faster response
                timeout: 20000, // Increased timeout to 20 seconds
                maximumAge: 600000 // Increased to 10 minutes
            }
        );
    }
    
    // Search weather by city name
    searchWeather() {
        const cityInput = document.getElementById('cityInput');
        const cityName = cityInput.value.trim();
        
        if (!cityName) {
            this.showError('Please enter a city name.');
            return;
        }
        
        this.addToSearchHistory(cityName);
        this.hideSearchHistory();
        this.showLoading();
        this.getWeatherByCity(cityName);
    }
    
    // Get weather data by coordinates
    async getWeatherByCoords(lat, lon) {
        try {
            const [currentWeather, forecast] = await Promise.all([
                this.fetchCurrentWeather(`lat=${lat}&lon=${lon}`),
                this.fetchForecast(`lat=${lat}&lon=${lon}`)
            ]);
            
            this.currentWeatherData = currentWeather;
            this.displayWeather(currentWeather, forecast);
        } catch (error) {
            this.handleApiError(error);
        }
    }
    
    // Get weather data by city name
    async getWeatherByCity(cityName) {
        try {
            const [currentWeather, forecast] = await Promise.all([
                this.fetchCurrentWeather(`q=${encodeURIComponent(cityName)}`),
                this.fetchForecast(`q=${encodeURIComponent(cityName)}`)
            ]);
            
            this.currentWeatherData = currentWeather;
            this.displayWeather(currentWeather, forecast);
        } catch (error) {
            this.handleApiError(error);
        }
    }
    
    // Fetch current weather data
    async fetchCurrentWeather(params) {
        const url = `${this.BASE_URL}/weather?${params}&appid=${this.API_KEY}&units=metric`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        return await response.json();
    }
    
    // Fetch forecast data
    async fetchForecast(params) {
        const url = `${this.FORECAST_URL}?${params}&appid=${this.API_KEY}&units=metric`;
        const response = await fetch(url);
        
        if (!response.ok) {
            throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }
        
        return await response.json();
    }
    
    // Handle API errors
    handleApiError(error) {
        console.error('API Error:', error);
        
        if (error.message.includes('404')) {
            this.showError('City not found. Please check the spelling and try again.');
        } else if (error.message.includes('401')) {
            this.showError('Invalid API key. Please check your OpenWeather API key.');
        } else if (error.message.includes('429')) {
            this.showError('Too many requests. Please try again later.');
        } else if (!navigator.onLine) {
            this.showError('No internet connection. Please check your network and try again.');
        } else {
            this.showError('Failed to fetch weather data. Please try again later.');
        }
    }
    
    // Display weather data
    displayWeather(currentWeather, forecast) {
        this.displayCurrentWeather(currentWeather);
        this.displayForecast(forecast);
        this.applyWeatherTheme(currentWeather);
        this.showWeatherDisplay();
    }
    
    // Display current weather
    displayCurrentWeather(data) {
        const cityName = document.getElementById('cityName');
        const countryName = document.getElementById('countryName');
        const currentTemp = document.getElementById('currentTemp');
        const feelsLike = document.getElementById('feelsLike');
        const weatherIcon = document.getElementById('weatherIcon');
        const weatherDescription = document.getElementById('weatherDescription');
        const humidity = document.getElementById('humidity');
        const windSpeed = document.getElementById('windSpeed');
        const pressure = document.getElementById('pressure');
        const visibility = document.getElementById('visibility');
        const windDirection = document.getElementById('windDirection');
        
        // Basic info
        cityName.textContent = data.name;
        countryName.textContent = data.sys.country;
        
        // Temperature
        const temp = this.currentUnit === 'celsius' ? data.main.temp : this.celsiusToFahrenheit(data.main.temp);
        const feels = this.currentUnit === 'celsius' ? data.main.feels_like : this.celsiusToFahrenheit(data.main.feels_like);
        const unit = this.currentUnit === 'celsius' ? '°C' : '°F';
        
        currentTemp.textContent = `${Math.round(temp)}${unit}`;
        feelsLike.textContent = `${Math.round(feels)}${unit}`;
        
        // Weather icon and description
        weatherIcon.src = `${this.ICON_URL}/${data.weather[0].icon}@2x.png`;
        weatherIcon.alt = data.weather[0].description;
        weatherDescription.textContent = data.weather[0].description;
        
        // Weather details
        humidity.textContent = `${data.main.humidity}%`;
        windSpeed.textContent = `${data.wind.speed} m/s`;
        pressure.textContent = `${data.main.pressure} hPa`;
        visibility.textContent = `${(data.visibility / 1000).toFixed(1)} km`;
        windDirection.textContent = this.getWindDirection(data.wind.deg);
        
        // UV Index (not available in current weather API, so we'll show N/A)
        document.getElementById('uvIndex').textContent = 'N/A';
    }
    
    // Display 5-day forecast
    displayForecast(data) {
        const forecastContainer = document.getElementById('forecastContainer');
        forecastContainer.innerHTML = '';
        
        // Group forecast data by day (take one forecast per day at noon)
        const dailyForecasts = this.groupForecastByDay(data.list);
        
        dailyForecasts.slice(0, 5).forEach(forecast => {
            const forecastItem = this.createForecastItem(forecast);
            forecastContainer.appendChild(forecastItem);
        });
    }
    
    // Group forecast data by day
    groupForecastByDay(forecastList) {
        const dailyData = {};
        
        forecastList.forEach(item => {
            const date = new Date(item.dt * 1000);
            const dateKey = date.toDateString();
            
            if (!dailyData[dateKey]) {
                dailyData[dateKey] = item;
            }
        });
        
        return Object.values(dailyData);
    }
    
    // Create forecast item element
    createForecastItem(forecast) {
        const item = document.createElement('div');
        item.className = 'forecast-item';
        
        const date = new Date(forecast.dt * 1000);
        const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
        const monthDay = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        
        const temp = this.currentUnit === 'celsius' ? forecast.main.temp : this.celsiusToFahrenheit(forecast.main.temp);
        const tempMin = this.currentUnit === 'celsius' ? forecast.main.temp_min : this.celsiusToFahrenheit(forecast.main.temp_min);
        const tempMax = this.currentUnit === 'celsius' ? forecast.main.temp_max : this.celsiusToFahrenheit(forecast.main.temp_max);
        const unit = this.currentUnit === 'celsius' ? '°C' : '°F';
        
        item.innerHTML = `
            <div class="forecast-date">${dayName}</div>
            <div class="forecast-date">${monthDay}</div>
            <img class="forecast-icon" src="${this.ICON_URL}/${forecast.weather[0].icon}.png" alt="${forecast.weather[0].description}">
            <div class="forecast-temps">
                <span class="forecast-high">${Math.round(tempMax)}${unit}</span>
                <span class="forecast-low">${Math.round(tempMin)}${unit}</span>
            </div>
            <div class="forecast-desc">${forecast.weather[0].description}</div>
        `;
        
        return item;
    }
    
    // Switch temperature unit
    switchUnit(unit) {
        this.currentUnit = unit;
        
        // Update button states
        const celsiusBtn = document.getElementById('celsiusBtn');
        const fahrenheitBtn = document.getElementById('fahrenheitBtn');
        
        celsiusBtn.classList.toggle('active', unit === 'celsius');
        fahrenheitBtn.classList.toggle('active', unit === 'fahrenheit');
        
        // Refresh display if we have weather data
        if (this.currentWeatherData) {
            this.displayCurrentWeather(this.currentWeatherData);
            // Note: We'd need to store forecast data to update it too
        }
    }
    
    // Convert Celsius to Fahrenheit
    celsiusToFahrenheit(celsius) {
        return (celsius * 9/5) + 32;
    }
    
    // Get wind direction from degrees
    getWindDirection(degrees) {
        const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
        const index = Math.round(degrees / 22.5) % 16;
        return `${directions[index]} (${degrees}°)`;
    }
    
    // Update current date and time
    updateDateTime() {
        const now = new Date();
        const options = {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        };
        
        const currentDate = document.getElementById('currentDate');
        if (currentDate) {
            currentDate.textContent = now.toLocaleDateString('en-US', options);
        }
        
        // Update every minute
        setTimeout(() => this.updateDateTime(), 60000);
    }
    
    // Retry last request
    retryLastRequest() {
        const cityInput = document.getElementById('cityInput');
        if (cityInput.value.trim()) {
            this.searchWeather();
        } else {
            // Try geolocation again, but with fallback to default city
            this.getCurrentLocationWithFallback();
        }
    }
    
    // Get current location with fallback to default city
    getCurrentLocationWithFallback() {
        if (!navigator.geolocation) {
            this.getWeatherByCity('London'); // Fallback to London
            return;
        }
        
        this.showLoading();
        
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                this.getWeatherByCoords(latitude, longitude);
            },
            (error) => {
                // If geolocation fails, automatically try London as fallback
                console.log('Geolocation failed, using London as fallback:', error);
                this.getWeatherByCity('London');
            },
            {
                enableHighAccuracy: false,
                timeout: 15000, // Shorter timeout for retry
                maximumAge: 600000
            }
        );
    }

    // Initialize weather effects system
    initWeatherEffects() {
        this.weatherEffectsContainer = document.getElementById('weatherEffects');
    }

    // Apply weather theme based on current conditions
    applyWeatherTheme(weatherData) {
        const condition = weatherData.weather[0].main.toLowerCase();
        const icon = weatherData.weather[0].icon;
        const isNight = icon.includes('n');
        
        // Remove existing theme classes
        document.body.className = document.body.className.replace(/\b(clear-day|clear-night|cloudy|rainy|snowy|thunderstorm|foggy|arctic|tropical|european|temperate|coastal|mountain|urban|desert)\b/g, '');
        
        // Clear existing effects
        this.clearWeatherEffects();
        
        // Determine theme based on weather condition
        let theme = this.getWeatherTheme(condition, isNight);
        
        // Apply weather theme
        document.body.classList.add(theme);
        
        // Apply location-based scenery if coordinates are available
        if (weatherData.coord) {
            const scenery = this.getLocationScenery(weatherData.coord.lat, weatherData.coord.lon);
            document.body.classList.add(scenery);
        }
        
        this.currentTheme = theme;
        
        // Add weather effects
        this.addWeatherEffects(condition, isNight);
        
        // Store weather data for location-based theming
        this.currentWeatherData = weatherData;
    }

    // Get weather theme based on condition
    getWeatherTheme(condition, isNight) {
        switch (condition) {
            case 'clear':
                return isNight ? 'clear-night' : 'clear-day';
            case 'clouds':
                return 'cloudy';
            case 'rain':
            case 'drizzle':
                return 'rainy';
            case 'snow':
                return 'snowy';
            case 'thunderstorm':
                return 'thunderstorm';
            case 'mist':
            case 'fog':
            case 'haze':
                return 'foggy';
            default:
                return isNight ? 'clear-night' : 'clear-day';
        }
    }

    // Add weather effects based on condition
    addWeatherEffects(condition, isNight) {
        switch (condition) {
            case 'rain':
            case 'drizzle':
                this.createRainEffect();
                break;
            case 'snow':
                this.createSnowEffect();
                break;
            case 'clouds':
                this.createCloudEffect();
                break;
            case 'thunderstorm':
                this.createRainEffect();
                this.createLightningEffect();
                break;
            case 'clear':
                if (isNight) {
                    this.createStarsEffect();
                }
                break;
        }
    }

    // Create rain effect
    createRainEffect() {
        const rainDiv = document.createElement('div');
        rainDiv.className = 'rain-effect';
        this.weatherEffectsContainer.appendChild(rainDiv);
    }

    // Create snow effect
    createSnowEffect() {
        const snowDiv = document.createElement('div');
        snowDiv.className = 'snow-effect';
        
        // Create snowflakes
        for (let i = 0; i < 50; i++) {
            const snowflake = document.createElement('div');
            snowflake.className = 'snowflake';
            snowflake.innerHTML = '❄';
            snowflake.style.left = Math.random() * 100 + '%';
            snowflake.style.animationDuration = (Math.random() * 3 + 2) + 's';
            snowflake.style.animationDelay = Math.random() * 2 + 's';
            snowDiv.appendChild(snowflake);
        }
        
        this.weatherEffectsContainer.appendChild(snowDiv);
    }

    // Create cloud effect
    createCloudEffect() {
        const cloudDiv = document.createElement('div');
        cloudDiv.className = 'cloud-effect';
        this.weatherEffectsContainer.appendChild(cloudDiv);
    }

    // Create lightning effect
    createLightningEffect() {
        const lightningDiv = document.createElement('div');
        lightningDiv.className = 'lightning-effect';
        this.weatherEffectsContainer.appendChild(lightningDiv);
    }

    // Create stars effect
    createStarsEffect() {
        const starsDiv = document.createElement('div');
        starsDiv.className = 'stars-effect';
        this.weatherEffectsContainer.appendChild(starsDiv);
    }

    // Clear all weather effects
    clearWeatherEffects() {
        if (this.weatherEffectsContainer) {
            this.weatherEffectsContainer.innerHTML = '';
        }
    }

    // Get location-based scenery based on geographic coordinates
    getLocationScenery(lat, lon) {
        // Arctic regions (above 60° latitude)
        if (Math.abs(lat) > 60) {
            return 'arctic';
        }
        
        // Tropical regions (between 23.5°N and 23.5°S)
        if (Math.abs(lat) < 23.5) {
            return 'tropical';
        }
        
        // Desert regions (specific longitude/latitude combinations)
        if ((lat > 15 && lat < 35 && lon > -15 && lon < 50) || // Sahara/Middle East
            (lat > 20 && lat < 40 && lon > -125 && lon < -100) || // Southwest US
            (lat > -35 && lat < -15 && lon > 110 && lon < 155)) { // Australian Outback
            return 'desert';
        }
        
        // Mountain regions (Himalayas, Rockies, Andes, Alps)
        if ((lat > 25 && lat < 40 && lon > 70 && lon < 105) || // Himalayas
            (lat > 30 && lat < 55 && lon > -125 && lon < -100) || // Rockies
            (lat > -55 && lat < 15 && lon > -80 && lon < -65) || // Andes
            (lat > 43 && lat < 49 && lon > 5 && lon < 17)) { // Alps
            return 'mountain';
        }
        
        // Coastal regions (within 100km of major coastlines - simplified)
        if (this.isCoastalRegion(lat, lon)) {
            return 'coastal';
        }
        
        // Urban regions (major metropolitan areas)
        if (this.isUrbanRegion(lat, lon)) {
            return 'urban';
        }
        
        // European regions
        if (lat > 35 && lat < 70 && lon > -10 && lon < 40) {
            return 'european';
        }
        
        // Default to temperate
        return 'temperate';
    }
    
    // Check if location is in a coastal region
    isCoastalRegion(lat, lon) {
        // Simplified coastal detection - major coastal areas
        const coastalRegions = [
            {latMin: 32, latMax: 42, lonMin: -125, lonMax: -117}, // California Coast
            {latMin: 25, latMax: 35, lonMin: -85, lonMax: -75},   // Florida Coast
            {latMin: 40, latMax: 45, lonMin: -75, lonMax: -65},   // Northeast US Coast
            {latMin: 50, latMax: 60, lonMin: -10, lonMax: 2},     // UK Coast
            {latMin: 35, latMax: 45, lonMin: 10, lonMax: 20},     // Mediterranean
            {latMin: -35, latMax: -30, lonMin: 150, lonMax: 155}, // Sydney Coast
        ];
        
        return coastalRegions.some(region => 
            lat >= region.latMin && lat <= region.latMax && 
            lon >= region.lonMin && lon <= region.lonMax
        );
    }
    
    // Check if location is in an urban region
    isUrbanRegion(lat, lon) {
        // Major metropolitan areas
        const urbanCenters = [
            {lat: 40.7128, lon: -74.0060, name: 'New York'},
            {lat: 34.0522, lon: -118.2437, name: 'Los Angeles'},
            {lat: 51.5074, lon: -0.1278, name: 'London'},
            {lat: 48.8566, lon: 2.3522, name: 'Paris'},
            {lat: 35.6762, lon: 139.6503, name: 'Tokyo'},
            {lat: -33.8688, lon: 151.2093, name: 'Sydney'},
            {lat: 55.7558, lon: 37.6176, name: 'Moscow'},
            {lat: 39.9042, lon: 116.4074, name: 'Beijing'},
        ];
        
        // Check if within ~50km of major urban center
        return urbanCenters.some(city => {
            const distance = this.calculateDistance(lat, lon, city.lat, city.lon);
            return distance < 50; // 50km radius
        });
    }
    
    // Calculate distance between two coordinates (Haversine formula)
    calculateDistance(lat1, lon1, lat2, lon2) {
        const R = 6371; // Earth's radius in km
        const dLat = (lat2 - lat1) * Math.PI / 180;
        const dLon = (lon2 - lon1) * Math.PI / 180;
        const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
                  Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
                  Math.sin(dLon/2) * Math.sin(dLon/2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
        return R * c;
    }

    // Theme System Methods
    initThemeSystem() {
        // Ensure theme toggle element exists
        if (!this.themeToggle) {
            this.themeToggle = document.getElementById('themeToggle');
        }
        
        // Apply stored theme on load
        this.applyTheme(this.currentUserTheme);
        
        // Add theme toggle event listener if element exists
        if (this.themeToggle) {
            this.themeToggle.addEventListener('click', () => {
                this.toggleTheme();
            });
            
            // Update toggle button appearance
            this.updateThemeToggleIcon();
        } else {
            console.warn('Theme toggle button not found');
        }
    }

    getStoredTheme() {
        try {
            return localStorage.getItem('weatherAppTheme');
        } catch (error) {
            console.warn('localStorage not available:', error);
            return null;
        }
    }

    setStoredTheme(theme) {
        try {
            localStorage.setItem('weatherAppTheme', theme);
        } catch (error) {
            console.warn('Could not save theme to localStorage:', error);
        }
    }

    toggleTheme() {
        this.currentUserTheme = this.currentUserTheme === 'light' ? 'dark' : 'light';
        this.applyTheme(this.currentUserTheme);
        this.setStoredTheme(this.currentUserTheme);
        this.updateThemeToggleIcon();
    }

    applyTheme(theme) {
        const body = document.body;
        
        // Remove existing theme classes
        body.classList.remove('light-theme', 'dark-theme');
        
        // Add new theme class
        body.classList.add(`${theme}-theme`);
        
        // Update current theme
        this.currentUserTheme = theme;
        
        // Debug logging
        console.log(`Applied theme: ${theme}`);
        console.log('Body classes:', body.className);
    }

    updateThemeToggleIcon() {
        if (!this.themeToggle) return;
        
        const sunIcon = this.themeToggle.querySelector('.sun-icon');
        const moonIcon = this.themeToggle.querySelector('.moon-icon');
        
        if (!sunIcon || !moonIcon) {
            console.warn('Theme toggle icons not found');
            return;
        }
        
        if (this.currentUserTheme === 'light') {
            sunIcon.style.opacity = '1';
            moonIcon.style.opacity = '0';
            this.themeToggle.setAttribute('aria-label', 'Switch to dark theme');
        } else {
            sunIcon.style.opacity = '0';
            moonIcon.style.opacity = '1';
            this.themeToggle.setAttribute('aria-label', 'Switch to light theme');
        }
    }

    // Search History Methods
    initSearchHistory() {
        if (this.clearHistoryBtn) {
            this.clearHistoryBtn.addEventListener('click', () => {
                this.clearSearchHistory();
            });
        }
    }

    getStoredSearchHistory() {
        try {
            const history = localStorage.getItem('weatherAppSearchHistory');
            return history ? JSON.parse(history) : [];
        } catch (error) {
            console.warn('Could not load search history:', error);
            return [];
        }
    }

    setStoredSearchHistory(history) {
        try {
            localStorage.setItem('weatherAppSearchHistory', JSON.stringify(history));
        } catch (error) {
            console.warn('Could not save search history:', error);
        }
    }

    addToSearchHistory(cityName) {
        // Remove if already exists
        this.searchHistory = this.searchHistory.filter(item => 
            item.toLowerCase() !== cityName.toLowerCase()
        );
        
        // Add to beginning
        this.searchHistory.unshift(cityName);
        
        // Keep only last 10 searches
        this.searchHistory = this.searchHistory.slice(0, 10);
        
        // Save to localStorage
        this.setStoredSearchHistory(this.searchHistory);
    }

    showSearchHistory() {
         if (!this.searchHistoryDropdown || this.searchHistory.length === 0) {
             return;
         }
         
         this.renderSearchHistory();
         this.searchHistoryDropdown.style.display = 'block';
         setTimeout(() => {
             this.searchHistoryDropdown.classList.add('show');
         }, 10);
         this.isHistoryVisible = true;
     }
 
     hideSearchHistory() {
         if (this.searchHistoryDropdown) {
             this.searchHistoryDropdown.classList.remove('show');
             setTimeout(() => {
                 this.searchHistoryDropdown.style.display = 'none';
             }, 300);
             this.isHistoryVisible = false;
         }
     }

    renderSearchHistory() {
         if (!this.searchHistoryList) return;
         
         this.searchHistoryList.innerHTML = '';
         
         // Show only the last 5 searches
         const recentSearches = this.searchHistory.slice(0, 5);
         
         recentSearches.forEach((city, index) => {
             const item = document.createElement('li');
             item.className = 'search-history-item';
             item.innerHTML = `
                 <i class="fas fa-history history-icon"></i>
                 <span class="history-text">${city}</span>
                 <span class="history-time">Recent</span>
             `;
             item.addEventListener('click', () => {
                 this.cityInput.value = city;
                 this.searchWeather();
             });
             this.searchHistoryList.appendChild(item);
         });
     }

    clearSearchHistory() {
        this.searchHistory = [];
        this.setStoredSearchHistory([]);
        this.hideSearchHistory();
    }
}

// Initialize the weather app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    console.log('DOM loaded, initializing WeatherApp...');
    const app = new WeatherApp();
    
    // Test theme functionality after a short delay
    setTimeout(() => {
        console.log('Testing theme functionality...');
        console.log('Current theme:', app.currentUserTheme);
        console.log('Theme toggle element:', app.themeToggle);
        console.log('Body classes:', document.body.className);
    }, 1000);
});

// Service Worker registration for offline functionality (optional)
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}