import React, { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [city, setCity] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Fetch weather data for a city
  const fetchWeather = async (cityName) => {
    if (!cityName.trim()) return;
    
    setLoading(true);
    setError('');
    
    try {
      // First, get coordinates for the city
      const geocodingResponse = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(cityName)}&count=1`
      );
      const geocodingData = await geocodingResponse.json();
      
      if (!geocodingData.results || geocodingData.results.length === 0) {
        throw new Error('City not found');
      }
      
      const { latitude, longitude, name, country } = geocodingData.results[0];
      
      // Then, get weather data for those coordinates
      const weatherResponse = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m,wind_direction_10m&timezone=auto`
      );
      const weatherData = await weatherResponse.json();
      
      setWeatherData({
        ...weatherData.current,
        cityName: name,
        country: country
      });
      
    } catch (err) {
      setError(err.message || 'Failed to fetch weather data');
      setWeatherData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchWeather(city);
  };

  const handleSearch = (cityName) => {
    setCity(cityName);
    fetchWeather(cityName);
  };

  // Weather code to description mapping
  const getWeatherDescription = (code) => {
    const weatherCodes = {
      0: 'Clear sky',
      1: 'Mainly clear',
      2: 'Partly cloudy',
      3: 'Overcast',
      45: 'Fog',
      48: 'Depositing rime fog',
      51: 'Light drizzle',
      53: 'Moderate drizzle',
      55: 'Dense drizzle',
      56: 'Light freezing drizzle',
      57: 'Dense freezing drizzle',
      61: 'Slight rain',
      63: 'Moderate rain',
      65: 'Heavy rain',
      66: 'Light freezing rain',
      67: 'Heavy freezing rain',
      71: 'Slight snow fall',
      73: 'Moderate snow fall',
      75: 'Heavy snow fall',
      77: 'Snow grains',
      80: 'Slight rain showers',
      81: 'Moderate rain showers',
      82: 'Violent rain showers',
      85: 'Slight snow showers',
      86: 'Heavy snow showers',
      95: 'Thunderstorm',
      96: 'Thunderstorm with slight hail',
      99: 'Thunderstorm with heavy hail'
    };
    return weatherCodes[code] || 'Unknown';
  };

  // Get weather icon based on code
  const getWeatherIcon = (code) => {
    if (code === 0) return '☀️';
    if (code <= 3) return '⛅';
    if (code <= 57) return '🌧️';
    if (code <= 67) return '🌧️';
    if (code <= 77) return '❄️';
    if (code <= 82) return '🌦️';
    if (code <= 86) return '🌨️';
    return '⛈️';
  };

  // Get wind direction from degrees
  const getWindDirection = (degrees) => {
    const directions = ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'];
    return directions[Math.round(degrees / 22.5) % 16];
  };

  return (
    <div className="App">
      <div className="weather-container">
        <header className="weather-header">
          <h1>🌤️ Weather Now</h1>
          <p>Quick weather checks for outdoor adventures</p>
        </header>

        {/* Quick Search Buttons */}
        <div className="quick-search">
          <p>Quick search:</p>
          <div className="quick-buttons">
            {['London', 'New York', 'Tokyo', 'Sydney', 'Paris'].map(cityName => (
              <button
                key={cityName}
                className="quick-btn"
                onClick={() => handleSearch(cityName)}
                disabled={loading}
              >
                {cityName}
              </button>
            ))}
          </div>
        </div>

        {/* Search Form */}
        <form onSubmit={handleSubmit} className="search-form">
          <div className="search-group">
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Enter city name..."
              className="search-input"
              disabled={loading}
            />
            <button 
              type="submit" 
              className="search-btn"
              disabled={loading || !city.trim()}
            >
              {loading ? 'Searching...' : 'Get Weather'}
            </button>
          </div>
        </form>

        {/* Error Message */}
        {error && (
          <div className="error-message">
            ⚠️ {error}
          </div>
        )}

        {/* Weather Display */}
        {weatherData && !loading && (
          <div className="weather-card">
            <div className="weather-header-info">
              <h2>{weatherData.cityName}, {weatherData.country}</h2>
              <div className="weather-main">
                <div className="temperature-section">
                  <span className="temperature">
                    {Math.round(weatherData.temperature_2m)}{weatherData.temperature_2m > 0 ? '°' : ''}
                  </span>
                  <div className="weather-icon">
                    {getWeatherIcon(weatherData.weather_code)}
                  </div>
                </div>
                <div className="weather-description">
                  {getWeatherDescription(weatherData.weather_code)}
                </div>
              </div>
            </div>

            <div className="weather-details">
              <div className="detail-grid">
                <div className="detail-item">
                  <span className="detail-label">Feels like</span>
                  <span className="detail-value">
                    {Math.round(weatherData.apparent_temperature)}°
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Humidity</span>
                  <span className="detail-value">
                    {weatherData.relative_humidity_2m}%
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Precipitation</span>
                  <span className="detail-value">
                    {weatherData.precipitation} mm
                  </span>
                </div>
                <div className="detail-item">
                  <span className="detail-label">Wind</span>
                  <span className="detail-value">
                    {weatherData.wind_speed_10m} km/h {getWindDirection(weatherData.wind_direction_10m)}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="loading">
            <div className="spinner"></div>
            <p>Fetching weather data...</p>
          </div>
        )}

        {/* Empty State */}
        {!weatherData && !loading && !error && (
          <div className="empty-state">
            <div className="empty-icon">🌍</div>
            <h3>Ready for Adventure?</h3>
            <p>Search for a city to check current weather conditions</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;