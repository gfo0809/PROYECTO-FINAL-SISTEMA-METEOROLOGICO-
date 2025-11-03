<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Sistema Meteorológico - Dashboard</title>
  <meta name="description" content="Panel de control meteorológico en tiempo real">

  <!-- Google Fonts -->
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Nunito+Sans:wght@400;600;700&display=swap" rel="stylesheet">

  <!-- Material Symbols -->
  <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Rounded" rel="stylesheet" />

  <!-- Leaflet CSS -->
  <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />

  <!-- Chart.js -->
  <script src="https://cdnjs.cloudflare.com/ajax/libs/Chart.js/4.4.0/chart.umd.min.js"></script>

  <!-- Custom CSS -->
  <link rel="stylesheet" href="{{ asset('assets/css/style.css') }}">
</head>

<body>

  <!-- HEADER -->
  <header class="header"> 
    <div class="container">

      <!-- Logo -->
      <a href="#" class="logo">
        <span class="logo-text">Sistema Meteorologico ⛅ </span>
      </a>

      <!-- Sección de búsqueda -->
      <div class="search-section">
        <div class="search-wrapper">
          <input 
            type="search" 
            name="search" 
            placeholder="Buscar ciudad..." 
            autocomplete="off" 
            class="search-field" 
            id="search-field"
          >
          <button class="search-btn" aria-label="Buscar" id="search-button">
            <span class="m-icon">search</span>
          </button>
        </div>

        <div class="search-result" id="search-result">
          <ul class="view-list" id="search-list"></ul>
        </div>
      </div>

      <div class="header-actions">
        <button class="btn-primary" id="current-location-btn">
          <span class="m-icon">my_location</span>
          <span class="span">Mi Ubicación</span>
        </button>
      </div>

    </div>
  </header>

  <body>
  <!-- HEADER -->
  <header class="header"> 
    <!-- ... tu header existente ... -->
  </header>


<!-- CONTENEDOR PRINCIPAL CON MAPA Y DASHBOARD -->
<div class="main-content">
  <div class="container">
    <div class="content-grid">
      
      <!-- DASHBOARD (IZQUIERDA) -->
      <main class="dashboard">
        <div id="weather-container">
          <div class="loading">Cargando panel de control meteorológico...</div>
        </div>
      </main>

      <!-- MAPA INTERACTIVO (DERECHA) -->
      <aside class="map-section">
        <div class="map-header">
          <h2 class="map-title">
            <span class="m-icon">map</span>
            Mapa Interactivo
          </h2>
          <p class="map-subtitle">Haz clic en cualquier punto del mapa para ver el clima</p>
        </div>
        <div id="map" class="weather-map"></div>
      </aside>

    </div>
  </div>
</div>

<!-- Leaflet JS -->
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>

<!-- JavaScript -->
<script src="{{ asset('assets/js/app.js') }}"></script>
</body>

  <!-- DASHBOARD -->
  <main class="dashboard">
    <div id="weather-container">
      <div class="loading">Cargando panel de control meteorológico...</div>
    </div>
  </main>

  <!-- JavaScript -->
  <script src="{{ asset('assets/js/app.js') }}"></script>

</body>
</html>