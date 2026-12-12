(function () {
  'use strict';

  var initialBengaluruView = [12.9716, 77.5946];
  var map = L.map('map', { zoomControl: true }).setView(initialBengaluruView, 12);
  var destinationMarkers = L.layerGroup().addTo(map);
  var mapVisible = false;

  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>',
  }).addTo(map);

  function postMessage(message) {
    if (window.ReactNativeWebView && typeof window.ReactNativeWebView.postMessage === 'function') {
      window.ReactNativeWebView.postMessage(JSON.stringify(message));
    }
  }

  function isValidDestination(value) {
    return value !== null
      && typeof value === 'object'
      && typeof value.id === 'string'
      && value.id.length > 0
      && typeof value.name === 'string'
      && typeof value.latitude === 'number'
      && Number.isFinite(value.latitude)
      && value.latitude >= -90
      && value.latitude <= 90
      && typeof value.longitude === 'number'
      && Number.isFinite(value.longitude)
      && value.longitude >= -180
      && value.longitude <= 180;
  }

  function popupContent(name) {
    var label = document.createElement('span');
    label.textContent = name;
    return label;
  }

  function updateDestinations(message) {
    if (!Array.isArray(message.destinations)) return;
    if (message.selectedDestinationId !== null && typeof message.selectedDestinationId !== 'string') return;

    destinationMarkers.clearLayers();
    var selectedMarker = null;

    message.destinations.filter(isValidDestination).forEach(function (destination) {
      var marker = L.marker([destination.latitude, destination.longitude]);
      marker.bindPopup(popupContent(destination.name));
      marker.on('click', function () {
        postMessage({ type: 'destinationSelected', destinationId: destination.id });
      });
      destinationMarkers.addLayer(marker);
      if (destination.id === message.selectedDestinationId) selectedMarker = marker;
    });

    if (selectedMarker) {
      map.setView(selectedMarker.getLatLng(), Math.max(map.getZoom(), 14));
      selectedMarker.openPopup();
    }
    map.invalidateSize();
  }

  function updateVisibility(isVisible) {
    mapVisible = isVisible;
    if (!mapVisible) return;

    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        if (mapVisible) map.invalidateSize({ pan: false });
      });
    });
  }

  function receiveNativeMessage(event) {
    var message;
    try {
      message = JSON.parse(event.data);
    } catch (error) {
      return;
    }
    if (!message || typeof message !== 'object') return;
    if (message.type === 'updateDestinations') updateDestinations(message);
    if (message.type === 'setVisibility' && typeof message.isVisible === 'boolean') {
      updateVisibility(message.isVisible);
    }
  }

  // React Native WebView dispatches native messages on document on Android.
  document.addEventListener('message', receiveNativeMessage);
  window.addEventListener('message', receiveNativeMessage);
  postMessage({ type: 'ready' });
}());
