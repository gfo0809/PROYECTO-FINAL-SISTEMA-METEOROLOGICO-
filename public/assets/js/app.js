// API KEY - Reemplaza con tu API key
const API_KEY = 'a64989dbefcbd0808f360b84369dd4ee';
const API_URL = 'https://api.openweathermap.org/data/2.5';
const api_key = API_KEY; // Alias para compatibilidad con el mapa
window.api_key = API_KEY; // Hacerla global

// Elementos del DOM
const searchField = document.getElementById('search-field');
const searchButton = document.getElementById('search-button');
const searchResult = document.getElementById('search-result');
const searchList = document.getElementById('search-list');
const currentLocationBtn = document.getElementById('current-location-btn');
const weatherContainer = document.getElementById('weather-container');

let searchTimeout;
let tempChart = null;
let rainChart = null;

// Función para buscar ciudades
async function searchCities(query) {
  if (query.length < 3) {
    searchResult.classList.remove('active');
    return;
  }

  try {
    const response = await fetch(
      `https://api.openweathermap.org/geo/1.0/direct?q=${query}&limit=5&appid=${API_KEY}`
    );
    const cities = await response.json();
    displaySearchResults(cities);
  } catch (error) {
    console.error('Error buscando ciudades:', error);
  }
}

// Mostrar resultados de búsqueda
function displaySearchResults(cities) {
  searchList.innerHTML = '';
  
  if (cities.length === 0) {
    searchList.innerHTML = '<li style="padding: 1rem; color: var(--on-surface-variant);">No se encontraron ciudades</li>';
    searchResult.classList.add('active');
    return;
  }

  cities.forEach(city => {
    const li = document.createElement('li');
    li.className = 'view-item';
    li.innerHTML = `
      <span class="m-icon">location_on</span>
      <div>
        <p class="item-title">${city.name}</p>
        <p class="item-subtitle">${city.state || ''} ${city.country}</p>
      </div>
    `;
    li.addEventListener('click', () => {
      getWeatherByCoords(city.lat, city.lon, city.name);
      searchResult.classList.remove('active');
      searchField.value = '';
    });
    searchList.appendChild(li);
  });

  searchResult.classList.add('active');
}

// Event listeners
searchField.addEventListener('input', (e) => {
  clearTimeout(searchTimeout);
  searchTimeout = setTimeout(() => {
    searchCities(e.target.value);
  }, 500);
});

searchButton.addEventListener('click', () => {
  searchField.focus();
});

document.addEventListener('click', (e) => {
  if (!searchResult.contains(e.target) && !searchField.contains(e.target)) {
    searchResult.classList.remove('active');
  }
});

// Obtener clima por coordenadas
async function getWeatherByCoords(lat, lon, cityName) {
  weatherContainer.innerHTML = '<div class="loading">Cargando datos del clima...</div>';

  try {
    const [currentData, forecastData, airQualityData] = await Promise.all([
      fetch(`${API_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=es`).then(r => r.json()),
      fetch(`${API_URL}/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric&lang=es`).then(r => r.json()),
      fetch(`http://api.openweathermap.org/data/2.5/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`).then(r => r.json())
    ]);

    displayDashboard(currentData, forecastData, airQualityData);
  } catch (error) {
    console.error('Error obteniendo datos:', error);
    weatherContainer.innerHTML = `
      <div class="error-content">
        <h2>Error al cargar los datos</h2>
        <p>Por favor, intenta nuevamente más tarde.</p>
      </div>
    `;
  }
}

// Mostrar dashboard completo
function displayDashboard(current, forecast, airQuality) {
  const date = new Date();
  const dateString = date.toLocaleDateString('es-ES', { 
    weekday: 'long', 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric' 
  });

  const aqi = airQuality.list[0].main.aqi;
  const aqiLabels = ['Excelente', 'Bueno', 'Moderado', 'Pobre', 'Muy Pobre'];
  const aqiColors = ['var(--success)', 'var(--info)', 'var(--warning)', 'var(--danger)', '#8B0000'];

  weatherContainer.innerHTML = `
    <div class="dashboard-grid">
      
      <!-- Hero Section -->
      <section class="hero-section">
        <div class="hero-content">
          <h1 class="hero-title">Panel Meteorológico</h1>
          <p class="hero-subtitle">${dateString}</p>
        </div>
      </section>

      <!-- Main Weather Card -->
      <section class="main-weather-card">
        <div class="weather-header">
          <div class="weather-info">
            <h2>${current.name}, ${current.sys.country}</h2>
            <p>Última actualización: ${new Date().toLocaleTimeString('es-ES', {hour: '2-digit', minute: '2-digit'})}</p>
          </div>
          <img 
            src="https://openweathermap.org/img/wn/${current.weather[0].icon}@4x.png" 
            alt="${current.weather[0].description}"
            class="weather-icon-large"
          >
        </div>

        <div class="temperature-display">
          <div class="temperature">${Math.round(current.main.temp)}</div>
          <div class="temp-unit">°C</div>
        </div>
        <div class="weather-description">${current.weather[0].description}</div>

        <div class="stats-grid">
          <div class="stat-card">
            <div class="stat-icon">
              <span class="m-icon">thermostat</span>
            </div>
            <div class="stat-info">
              <h4>Sensación térmica</h4>
              <p>${Math.round(current.main.feels_like)}°C</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon">
              <span class="m-icon">water_drop</span>
            </div>
            <div class="stat-info">
              <h4>Humedad</h4>
              <p>${current.main.humidity}%</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon">
              <span class="m-icon">air</span>
            </div>
            <div class="stat-info">
              <h4>Viento</h4>
              <p>${Math.round(current.wind.speed * 3.6)} km/h</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon">
              <span class="m-icon">compress</span>
            </div>
            <div class="stat-info">
              <h4>Presión</h4>
              <p>${current.main.pressure} hPa</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon">
              <span class="m-icon">visibility</span>
            </div>
            <div class="stat-info">
              <h4>Visibilidad</h4>
              <p>${(current.visibility / 1000).toFixed(1)} km</p>
            </div>
          </div>

          <div class="stat-card">
            <div class="stat-icon">
              <span class="m-icon">cloud</span>
            </div>
            <div class="stat-info">
              <h4>Nubosidad</h4>
              <p>${current.clouds.all}%</p>
            </div>
          </div>
        </div>
      </section>

      <!-- Temperature Chart -->
      <section class="info-card chart-card">
        <div class="info-card-header">
          <span class="m-icon">show_chart</span>
          <h3>Gráfico de Temperatura (48h)</h3>
        </div>
        <div class="chart-container">
          <canvas id="tempChart"></canvas>
        </div>
      </section>

      <!-- Rain Probability Hourly -->
      <section class="info-card rain-hourly-card">
        <div class="info-card-header">
          <span class="m-icon">water_drop</span>
          <h3>Probabilidad de Lluvia (Próximas horas)</h3>
        </div>
        <div class="rain-list">
          ${getRainHourlyHTML(forecast)}
        </div>
      </section>

      <!-- Weekly Rain Probability -->
      <section class="info-card rain-weekly-card">
        <div class="info-card-header">
          <span class="m-icon">rainy</span>
          <h3>Probabilidad de Lluvia Semanal</h3>
        </div>
        <div class="weekly-rain-list">
          ${getWeeklyRainHTML(forecast)}
        </div>
      </section>

      <!-- Air Quality Card -->
      <section class="info-card air-quality-card">
        <div class="info-card-header">
          <span class="m-icon">air</span>
          <h3>Calidad del Aire</h3>
        </div>
        <div class="aqi-display">
          <div class="aqi-number" style="color: ${aqiColors[aqi - 1]}">${aqi}</div>
          <div class="aqi-status">
            <div class="aqi-label" style="color: ${aqiColors[aqi - 1]}">${aqiLabels[aqi - 1]}</div>
            <p class="aqi-description">Índice de calidad del aire</p>
          </div>
        </div>
        <div class="pollutant-list">
          <div class="pollutant-item">
            <span class="pollutant-name">CO (Monóxido de carbono)</span>
            <span class="pollutant-value">${airQuality.list[0].components.co.toFixed(2)} μg/m³</span>
          </div>
          <div class="pollutant-item">
            <span class="pollutant-name">NO₂ (Dióxido de nitrógeno)</span>
            <span class="pollutant-value">${airQuality.list[0].components.no2.toFixed(2)} μg/m³</span>
          </div>
          <div class="pollutant-item">
            <span class="pollutant-name">O₃ (Ozono)</span>
            <span class="pollutant-value">${airQuality.list[0].components.o3.toFixed(2)} μg/m³</span>
          </div>
          <div class="pollutant-item">
            <span class="pollutant-name">PM2.5 (Partículas)</span>
            <span class="pollutant-value">${airQuality.list[0].components.pm2_5.toFixed(2)} μg/m³</span>
          </div>
        </div>
      </section>

      <!-- Sun Times Card -->
      <section class="info-card sun-times-card">
        <div class="info-card-header">
          <span class="m-icon">wb_sunny</span>
          <h3>Horarios Solares</h3>
        </div>
        <div class="sun-times-display">
          <div class="sun-time">
            <span class="m-icon">wb_twilight</span>
            <div class="sun-time-label">Amanecer</div>
            <div class="sun-time-value">${new Date(current.sys.sunrise * 1000).toLocaleTimeString('es-ES', {hour: '2-digit', minute: '2-digit'})}</div>
          </div>
          <div class="sun-time">
            <span class="m-icon">wb_twilight</span>
            <div class="sun-time-label">Atardecer</div>
            <div class="sun-time-value">${new Date(current.sys.sunset * 1000).toLocaleTimeString('es-ES', {hour: '2-digit', minute: '2-digit'})}</div>
          </div>
        </div>
      </section>

      <!-- Hourly Forecast Card -->
      <section class="info-card hourly-forecast-card">
        <div class="info-card-header">
          <span class="m-icon">schedule</span>
          <h3>Pronóstico por Hora</h3>
        </div>
        <div class="hourly-list">
          ${getHourlyForecastHTML(forecast)}
        </div>
      </section>

      <!-- Daily Forecast Card -->
      <section class="daily-forecast-card info-card">
        <div class="info-card-header">
          <span class="m-icon">calendar_month</span>
          <h3>Pronóstico de 5 Días</h3>
        </div>
        <div class="forecast-list">
          ${getDailyForecastHTML(forecast)}
        </div>
      </section>

    </div>
  `;

  // Crear gráficos después de que el HTML esté en el DOM
  setTimeout(() => {
    createTemperatureChart(forecast);
  }, 100);
}

// Crear gráfico de temperatura
function createTemperatureChart(forecast) {
  const canvas = document.getElementById('tempChart');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');

  // Destruir gráfico anterior si existe
  if (tempChart) {
    tempChart.destroy();
  }

  // Preparar datos
  const labels = [];
  const temps = [];
  const feelsLike = [];

  forecast.list.slice(0, 16).forEach(item => {
    const date = new Date(item.dt * 1000);
    labels.push(date.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' }));
    temps.push(Math.round(item.main.temp));
    feelsLike.push(Math.round(item.main.feels_like));
  });

  tempChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: labels,
      datasets: [
        {
          label: 'Temperatura',
          data: temps,
          borderColor: '#B5A1E5',
          backgroundColor: 'rgba(181, 161, 229, 0.1)',
          tension: 0.4,
          fill: true,
          pointRadius: 4,
          pointHoverRadius: 6
        },
        {
          label: 'Sensación térmica',
          data: feelsLike,
          borderColor: '#2196F3',
          backgroundColor: 'rgba(33, 150, 243, 0.1)',
          tension: 0.4,
          fill: true,
          pointRadius: 4,
          pointHoverRadius: 6,
          borderDash: [5, 5]
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: {
            color: '#EAE6F2',
            font: {
              size: 13
            }
          }
        },
        tooltip: {
          backgroundColor: '#1D1C1F',
          titleColor: '#EAE6F2',
          bodyColor: '#DDDAE5',
          borderColor: '#3E3D40',
          borderWidth: 1,
          padding: 12,
          displayColors: true,
          callbacks: {
            label: function(context) {
              return context.dataset.label + ': ' + context.parsed.y + '°C';
            }
          }
        }
      },
      scales: {
        y: {
          beginAtZero: false,
          ticks: {
            color: '#7B7980',
            callback: function(value) {
              return value + '°C';
            }
          },
          grid: {
            color: '#3E3D40'
          }
        },
        x: {
          ticks: {
            color: '#7B7980',
            maxRotation: 45,
            minRotation: 45
          },
          grid: {
            color: '#3E3D40'
          }
        }
      }
    }
  });
}

// Generar HTML de probabilidad de lluvia por hora
function getRainHourlyHTML(forecast) {
  return forecast.list.slice(0, 12).map(hour => {
    const time = new Date(hour.dt * 1000).toLocaleTimeString('es-ES', {hour: '2-digit', minute: '2-digit'});
    const rainProb = hour.pop ? Math.round(hour.pop * 100) : 0;
    
    return `
      <div class="rain-item">
        <div class="rain-time">
          <span class="m-icon">schedule</span>
          <span>${time}</span>
        </div>
        <div class="rain-bar-container">
          <div class="rain-bar-bg">
            <div class="rain-bar-fill" style="width: ${rainProb}%"></div>
          </div>
        </div>
        <div class="rain-percentage">${rainProb}%</div>
      </div>
    `;
  }).join('');
}

// Generar HTML de probabilidad de lluvia semanal
function getWeeklyRainHTML(forecast) {
  const dailyData = {};
  const daysOfWeek = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  
  forecast.list.forEach(item => {
    const date = new Date(item.dt * 1000);
    const dayKey = date.toDateString();
    
    if (!dailyData[dayKey]) {
      dailyData[dayKey] = {
        date: date,
        dayName: daysOfWeek[date.getDay()],
        rainProbs: [],
        rain: 0
      };
    }
    
    if (item.pop) {
      dailyData[dayKey].rainProbs.push(item.pop * 100);
    }
    if (item.rain && item.rain['3h']) {
      dailyData[dayKey].rain += item.rain['3h'];
    }
  });

  return Object.values(dailyData).slice(0, 7).map(day => {
    const avgRainProb = day.rainProbs.length > 0 
      ? Math.round(day.rainProbs.reduce((a, b) => a + b) / day.rainProbs.length) 
      : 0;
    
    return `
      <div class="weekly-rain-item">
        <div class="day-name">${day.dayName}</div>
        <div class="day-date">${day.date.toLocaleDateString('es-ES', {day: 'numeric', month: 'short'})}</div>
        <div class="rain-icon-wrapper">
          <span class="m-icon">water_drop</span>
        </div>
        <div class="rain-prob">${avgRainProb}%</div>
        <div class="rain-amount">${day.rain.toFixed(1)} mm</div>
      </div>
    `;
  }).join('');
}

// Generar HTML del pronóstico por hora
function getHourlyForecastHTML(forecast) {
  return forecast.list.slice(0, 8).map(hour => {
    const time = new Date(hour.dt * 1000).toLocaleTimeString('es-ES', {hour: '2-digit', minute: '2-digit'});
    return `
      <div class="hourly-item">
        <div class="hourly-time">${time}</div>
        <img 
          src="https://openweathermap.org/img/wn/${hour.weather[0].icon}@2x.png" 
          alt="${hour.weather[0].description}"
          class="hourly-icon"
        >
        <div class="hourly-temp">${Math.round(hour.main.temp)}°C</div>
      </div>
    `;
  }).join('');
}

// Generar HTML del pronóstico diario
function getDailyForecastHTML(forecast) {
  const dailyData = {};
  
  forecast.list.forEach(item => {
    const date = new Date(item.dt * 1000);
    const day = date.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' });
    
    if (!dailyData[day]) {
      dailyData[day] = {
        temps: [item.main.temp],
        icon: item.weather[0].icon,
        description: item.weather[0].description
      };
    } else {
      dailyData[day].temps.push(item.main.temp);
    }
  });

  return Object.entries(dailyData).slice(0, 5).map(([day, data]) => {
    const maxTemp = Math.max(...data.temps);
    const minTemp = Math.min(...data.temps);
    const avgTemp = Math.round(data.temps.reduce((a, b) => a + b) / data.temps.length);
    
    return `
      <div class="forecast-card">
        <div class="forecast-date">${day}</div>
        <img 
          src="https://openweathermap.org/img/wn/${data.icon}@2x.png" 
          alt="${data.description}"
          class="forecast-icon"
        >
        <div class="forecast-temp">${avgTemp}°C</div>
        <div class="temp-range">${Math.round(maxTemp)}° / ${Math.round(minTemp)}°</div>
        <div class="forecast-desc">${data.description}</div>
      </div>
    `;
  }).join('');
}

// Obtener ubicación actual
currentLocationBtn.addEventListener('click', () => {
  if (navigator.geolocation) {
    weatherContainer.innerHTML = '<div class="loading">Obteniendo tu ubicación...</div>';
    
    navigator.geolocation.getCurrentPosition(
      (position) => {
        getWeatherByCoords(
          position.coords.latitude, 
          position.coords.longitude,
          'Tu ubicación'
        );
      },
      (error) => {
        console.error('Error obteniendo ubicación:', error);
        weatherContainer.innerHTML = `
          <div class="error-content">
            <h2>No se pudo obtener la ubicación</h2>
            <p>Por favor, permite el acceso a tu ubicación o busca una ciudad manualmente.</p>
          </div>
        `;
      }
    );
  } else {
    alert('Tu navegador no soporta geolocalización');
  }
});

// Cargar clima por defecto
window.addEventListener('load', () => {
  getWeatherByCoords(-34.6037, -58.3816, 'Buenos Aires');
});

// ============================
// MAPA INTERACTIVO
// ============================

let map;
let marker;

// Inicializar el mapa
function initMap() {
  // Verificar que el contenedor existe
  const mapContainer = document.getElementById('map');
  if (!mapContainer) return;

  // Crear el mapa centrado en Argentina
  map = L.map('map', {
    center: [-27.4605, -58.9867], // Leandro N. Alem, Misiones
    zoom: 6,
    zoomControl: true
  });

  // Agregar capa de OpenStreetMap con estilo oscuro
 L.tileLayer('https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png', {
  attribution: '© OpenTopoMap contributors',
  maxZoom: 17
}).addTo(map);

  // Evento de clic en el mapa
  map.on('click', async function(e) {
    const { lat, lng } = e.latlng;
    
    // Agregar o mover marcador
    if (marker) {
      marker.setLatLng([lat, lng]);
    } else {
      marker = L.marker([lat, lng]).addTo(map);
    }

    // Mostrar popup de carga
    marker.bindPopup('<div class="popup-loading">Cargando datos climáticos...</div>').openPopup();

    // Obtener datos del clima
    await fetchWeatherByCoords(lat, lng);
  });
}

// Obtener clima por coordenadas
async function fetchWeatherByCoords(lat, lon) {
  try {
    // Buscar la API key en diferentes lugares
    const apiKey = window.api_key || api_key || window.API_KEY;
    
    if (!apiKey) {
      throw new Error('API key no configurada. Verifica tu archivo app.js');
    }
    
    const response = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&lang=es&appid=${apiKey}`
    );
    
    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message || 'Error al obtener datos');
    }
    
    const data = await response.json();
    
    // Actualizar popup con datos del clima
    const popupContent = `
      <div class="popup-weather">
        <div class="popup-location">${data.name || 'Ubicación'}, ${data.sys.country || ''}</div>
        <div class="popup-temp">${Math.round(data.main.temp)}°C</div>
        <div class="popup-description">${data.weather[0].description}</div>
        <div class="popup-details">
          <div class="popup-detail">
            <span class="m-icon">water_drop</span>
            <span>${data.main.humidity}%</span>
          </div>
          <div class="popup-detail">
            <span class="m-icon">air</span>
            <span>${Math.round(data.wind.speed * 3.6)} km/h</span>
          </div>
          <div class="popup-detail">
            <span class="m-icon">compress</span>
            <span>${data.main.pressure} hPa</span>
          </div>
          <div class="popup-detail">
            <span class="m-icon">visibility</span>
            <span>${(data.visibility / 1000).toFixed(1)} km</span>
          </div>
        </div>
      </div>
    `;
    
    marker.setPopupContent(popupContent);
    
    // También actualizar el dashboard principal con estos datos (si la función existe)
    if (typeof updateWeatherInfo === 'function') {
      updateWeatherInfo(data);
    } else {
      console.log('Datos del clima obtenidos:', data);
    }
    
  } catch (error) {
    console.error('Error completo:', error);
    marker.setPopupContent(`
      <div class="popup-loading" style="color: #ff6b6b; padding: 15px;">
        ❌ ${error.message}
      </div>
    `);
  }
}

// Inicializar mapa cuando cargue todo
window.addEventListener('load', () => {
  setTimeout(() => {
    initMap();
  }, 500);
});