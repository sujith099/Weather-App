# Weather App

A responsive web application that displays real-time, location-based weather data using the OpenWeather API.

## Features

- **Real-time Weather Data**: Get current weather conditions for any location
- **Location-based**: Automatically detects your current location or search for any city
- **5-Day Forecast**: View upcoming weather predictions
- **Responsive Design**: Works seamlessly on mobile, tablet, and desktop devices
- **Temperature Units**: Switch between Celsius and Fahrenheit
- **Detailed Weather Info**: Humidity, wind speed, pressure, visibility, and more
- **Error Handling**: Comprehensive error messages for various scenarios
- **Loading States**: Visual feedback during data fetching
- **Modern UI**: Clean, intuitive interface with smooth animations

## Setup Instructions

### 1. Get OpenWeather API Key

1. Visit [OpenWeatherMap](https://openweathermap.org/api)
2. Sign up for a free account
3. Navigate to the API keys section
4. Generate a new API key (free tier allows 1,000 calls per day)

### 2. Configure the Application

1. Open `script.js` file
2. Find the line: `this.API_KEY = 'YOUR_API_KEY_HERE';`
3. Replace `'YOUR_API_KEY_HERE'` with your actual OpenWeather API key
4. Save the file

### 3. Run the Application

#### Option 1: Simple File Opening
- Simply open `index.html` in your web browser
- Note: Some browsers may block geolocation on file:// protocol

#### Option 2: Local Server (Recommended)
- Use a local server to avoid CORS issues and enable all features
- Python: `python -m http.server 8000`
- Node.js: `npx serve .`
- PHP: `php -S localhost:8000`
- Then open `http://localhost:8000` in your browser

## Usage

### Getting Weather Data

1. **Current Location**: Click the location button (📍) to get weather for your current location
2. **Search by City**: Type a city name in the search box and press Enter or click the search button
3. **Temperature Units**: Click °C or °F buttons to switch between temperature units

### Features Overview

- **Current Weather**: Temperature, weather condition, "feels like" temperature
- **Weather Details**: Humidity, wind speed, pressure, visibility, wind direction
- **5-Day Forecast**: Daily weather predictions with high/low temperatures
- **Responsive Design**: Automatically adapts to your device screen size

## Browser Compatibility

- Chrome 60+
- Firefox 55+
- Safari 12+
- Edge 79+

## API Limitations

- Free OpenWeather API tier: 1,000 calls per day
- Rate limit: 60 calls per minute
- UV Index requires a paid plan (currently shows "N/A")

## Troubleshooting

### Common Issues

1. **"Please set your OpenWeather API key"**
   - Make sure you've replaced `YOUR_API_KEY_HERE` with your actual API key

2. **"City not found"**
   - Check the spelling of the city name
   - Try using the format "City, Country" (e.g., "London, UK")

3. **"Location access denied"**
   - Enable location permissions in your browser
   - Use HTTPS or localhost for geolocation to work properly

4. **"No internet connection"**
   - Check your internet connection
   - Ensure the OpenWeather API is accessible

5. **CORS Errors**
   - Use a local server instead of opening the file directly
   - The OpenWeather API supports CORS, but some browsers are restrictive with file:// protocol

## File Structure

```
Weather App/
├── index.html          # Main HTML structure
├── styles.css          # Responsive CSS styling
├── script.js           # JavaScript functionality
└── README.md           # This file
```

## Technologies Used

- **HTML5**: Semantic markup and structure
- **CSS3**: Responsive design with Flexbox and Grid
- **JavaScript ES6+**: Modern JavaScript with classes and async/await
- **Fetch API**: For making HTTP requests
- **Geolocation API**: For getting user's current location
- **OpenWeather API**: For weather data
- **Font Awesome**: For icons
- **Google Fonts**: For typography

## Responsive Breakpoints

- **Mobile**: < 480px
- **Tablet**: 480px - 768px
- **Desktop**: > 768px
- **Large Desktop**: > 1024px

## License

This project is open source and available under the [MIT License](https://opensource.org/licenses/MIT).

## Contributing

Feel free to fork this project and submit pull requests for any improvements.

## Support

If you encounter any issues or have questions, please check the troubleshooting section above or create an issue in the project repository.