import React, { useState, useEffect } from 'react';
import { Sun, CloudRain, Wind, Droplets, AlertTriangle, Search, Info, Thermometer, ShieldAlert } from 'lucide-react';
import './Weather.css';

export default function Weather() {
  const [weatherQuery, setWeatherQuery] = useState('Yosemite Wilderness');
  const [weatherForecast, setWeatherForecast] = useState(null);

  const handleWeatherSearch = (e) => {
    if (e) e.preventDefault();

    // Fluctuating randomized forecast data
    const elevation = Math.floor(600 + Math.random() * 2400);
    const temp = Math.floor(8 + Math.random() * 16);
    const wind = Math.floor(8 + Math.random() * 45);
    const uvi = Math.floor(3 + Math.random() * 7);

    // Dynamic warning alert conditions
    let warning = null;
    let safetyStatus = "Safe";
    let safetyMessage = "Weather conditions are stable. Trails are clear for trekking.";

    if (wind > 35) {
      warning = `Alpine Gale Warning: High gusts of up to ${wind} km/h forecasted at ridgeline exposures above 1500m. Hold alpine treks.`;
      safetyStatus = "Hazardous";
      safetyMessage = "High winds and exposure hazards at altitude. Stay off exposed summits.";
    } else if (temp < 10) {
      warning = "Altitude Chill Warning: Temperatures dropping below freezing overnight at higher peaks. Pack thermal shells.";
      safetyStatus = "Caution";
      safetyMessage = "Hypothermia risk at high elevations. Bring adequate thermal layers and waterproof outer shells.";
    } else if (uvi > 7) {
      warning = "Extreme Solar Intensity: UV Index is high. Ensure sunblock coverage and carry abundant hydration fluids.";
      safetyStatus = "Caution";
      safetyMessage = "Extreme UV index. Take shade intervals and stay hydrated.";
    }

    setWeatherForecast({
      region: weatherQuery,
      elevation,
      currentTemp: temp,
      currentWind: wind,
      uvi,
      warning,
      safetyStatus,
      safetyMessage,
      days: [
        { day: "Today", temp: temp, text: temp > 15 ? "Sunny Peaks" : "Partly Cloudy", icon: Sun, uvi },
        { day: "Wed", temp: Math.floor(temp * 0.9), text: "Passing Showers", icon: CloudRain, uvi: Math.max(1, uvi - 2) },
        { day: "Thu", temp: Math.floor(temp * 0.8), text: "Gale Winds", icon: Wind, uvi: Math.max(1, uvi - 3) },
        { day: "Fri", temp: Math.floor(temp * 0.95), text: "Clear Ridgelines", icon: Sun, uvi: Math.min(10, uvi + 1) },
        { day: "Sat", temp: temp + 2, text: "Sunny & Mild", icon: Sun, uvi: Math.min(10, uvi + 2) }
      ]
    });
  };

  // Initial load
  useEffect(() => {
    if (!weatherForecast) {
      handleWeatherSearch();
    }
  }, []);

  return (
    <div className="container weather-page animate-fade-in">
      
      <div className="weather-header">
        <h1>Mountain Weather Center</h1>
        <p className="subtitle">Retrieve real-time mountain forecasts, alpine hazard advisories, and trek safety checkmarks.</p>
      </div>

      <div className="weather-grid-layout">
        
        {/* Left Column: Search & Current Status */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Query Card */}
          <div className="hykr-card weather-search-card">
            <h3 className="widget-title">
              <Search size={18} style={{ color: 'var(--primary-green)' }} />
              Trailhead Search
            </h3>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '16px' }}>
              Search wind, temps, and safety parameters for high alpine trailheads.
            </p>

            <form onSubmit={handleWeatherSearch} className="weather-search-form">
              <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
                <Search size={16} className="search-icon-inside" />
                <input 
                  type="text" 
                  className="form-control input-with-icon" 
                  value={weatherQuery} 
                  onChange={(e) => setWeatherQuery(e.target.value)}
                  placeholder="e.g. Mt. Baker, Snoqualmie, Yosemite..."
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary search-submit-btn">Search Forecast</button>
            </form>
          </div>

          {/* Safety Alert Widget */}
          {weatherForecast && (
            <div className={`hykr-card safety-status-card status-${weatherForecast.safetyStatus.toLowerCase()}`}>
              <div className="safety-title-row">
                <ShieldAlert size={22} />
                <h3>Trek Safety Status: {weatherForecast.safetyStatus.toUpperCase()}</h3>
              </div>
              <p className="safety-desc">{weatherForecast.safetyMessage}</p>
              
              <div className="weather-detail-specs">
                <div className="spec-row">
                  <span>Region Elevation:</span>
                  <strong>{weatherForecast.elevation} meters ASL</strong>
                </div>
                <div className="spec-row">
                  <span>Advisory Risk:</span>
                  <strong style={{ color: weatherForecast.safetyStatus === 'Safe' ? 'var(--primary-green)' : 'var(--warning-orange)' }}>
                    {weatherForecast.warning ? "Active Hazard Alert" : "No Alpine Warnings"}
                  </strong>
                </div>
              </div>
            </div>
          )}

        </div>

        {/* Right Column: Active forecasts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {weatherForecast && (
            <>
              {/* Warnings alert banner */}
              {weatherForecast.warning && (
                <div className="weather-alert-banner">
                  <AlertTriangle size={24} style={{ flexShrink: 0 }} />
                  <div>
                    <strong>Hazard Advisory</strong>
                    <p>{weatherForecast.warning}</p>
                  </div>
                </div>
              )}

              {/* Weather Stats Row */}
              <div className="weather-metrics-grid">
                <div className="weather-metric-pane">
                  <Thermometer size={24} className="icon-orange" />
                  <div>
                    <span>Current Temp</span>
                    <strong>{weatherForecast.currentTemp}°C</strong>
                  </div>
                </div>

                <div className="weather-metric-pane">
                  <Wind size={24} className="icon-blue" />
                  <div>
                    <span>Wind Pacing</span>
                    <strong>{weatherForecast.currentWind} km/h</strong>
                  </div>
                </div>

                <div className="weather-metric-pane">
                  <Droplets size={24} className="icon-green" />
                  <div>
                    <span>Solar Intensity</span>
                    <strong>UV Index {weatherForecast.uvi}</strong>
                  </div>
                </div>
              </div>

              {/* Forecast cards grid */}
              <div className="weather-forecast-grid">
                {weatherForecast.days.map((d, idx) => {
                  const DayIcon = d.icon;
                  return (
                    <div className="weather-day-card hykr-card" key={idx}>
                      <span className="day-name">{d.day}</span>
                      <div className="day-icon-box">
                        <DayIcon size={32} />
                      </div>
                      <span className="day-temp">{d.temp}°C</span>
                      <span className="day-text">{d.text}</span>
                      
                      <div className="day-card-divider"></div>
                      
                      <div className="day-details-tiny">
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}>
                          <Wind size={10} /> {weatherForecast.currentWind + idx * 2} km/h
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: '4px', justifyContent: 'center' }}>
                          <Droplets size={10} /> UV Index {d.uvi}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

        </div>

      </div>

    </div>
  );
}
