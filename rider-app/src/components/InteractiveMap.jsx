import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import { MAP_CENTER } from '../utils/locations';

// Custom Map Markers to avoid path resolving issues and look beautiful
const pickupIcon = L.divIcon({
  html: `<div style="background-color: #10b981; width: 16px; height: 16px; border-radius: 50%; border: 3px solid #ffffff; box-shadow: 0 0 10px rgba(16, 185, 129, 0.6); animation: marker-ping 1.5s infinite;"></div>
         <style>
           @keyframes marker-ping {
             0% { box-shadow: 0 0 0 0px rgba(16, 185, 129, 0.7); }
             100% { box-shadow: 0 0 0 10px rgba(16, 185, 129, 0); }
           }
         </style>`,
  className: 'custom-pickup-marker',
  iconSize: [16, 16],
  iconAnchor: [8, 8]
});

const destinationIcon = L.divIcon({
  html: `<div style="background-color: #ef4444; width: 16px; height: 16px; border-radius: 50%; border: 3px solid #ffffff; box-shadow: 0 0 10px rgba(239, 68, 68, 0.6);"></div>`,
  className: 'custom-dest-marker',
  iconSize: [16, 16],
  iconAnchor: [8, 8]
});

const driverIcon = L.divIcon({
  html: `<div style="background-color: #1e1b4b; border: 2px solid #10b981; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 16px; box-shadow: 0 4px 10px rgba(0,0,0,0.5); transform: rotate(0deg); transition: transform 0.2s;">🚗</div>`,
  className: 'custom-driver-marker',
  iconSize: [32, 32],
  iconAnchor: [16, 16]
});

// Component to dynamically re-focus and re-zoom the map when markers change
const ChangeView = ({ center, bounds }) => {
  const map = useMap();
  
  useEffect(() => {
    if (bounds && bounds.length === 2 && bounds[0] && bounds[1]) {
      map.fitBounds(bounds, { padding: [50, 50] });
    } else if (center) {
      map.setView(center, 14);
    }
  }, [center, bounds, map]);

  return null;
};

const InteractiveMap = ({ pickup, destination, driverLocation }) => {
  let center = MAP_CENTER;
  let bounds = null;

  if (pickup) {
    center = [pickup.lat, pickup.lng];
  }

  if (pickup && destination) {
    bounds = [
      [pickup.lat, pickup.lng],
      [destination.lat, destination.lng]
    ];
  }

  // Include driver in bounds if present
  if (driverLocation && pickup && !destination) {
    bounds = [
      [pickup.lat, pickup.lng],
      [driverLocation.lat, driverLocation.lng]
    ];
  } else if (driverLocation && pickup && destination) {
    bounds = [
      [pickup.lat, pickup.lng],
      [destination.lat, destination.lng],
      [driverLocation.lat, driverLocation.lng]
    ];
  }

  return (
    <div className="map-container-wrapper">
      <MapContainer center={center} zoom={13} scrollWheelZoom={true}>
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Recenter helper */}
        <ChangeView center={center} bounds={bounds} />

        {/* Pickup Marker */}
        {pickup && (
          <Marker position={[pickup.lat, pickup.lng]} icon={pickupIcon}>
            <Popup>
              <div className="text-dark fw-bold">Pickup Location</div>
              <div className="text-secondary small">{pickup.address}</div>
            </Popup>
          </Marker>
        )}

        {/* Destination Marker */}
        {destination && (
          <Marker position={[destination.lat, destination.lng]} icon={destinationIcon}>
            <Popup>
              <div className="text-dark fw-bold">Destination</div>
              <div className="text-secondary small">{destination.address}</div>
            </Popup>
          </Marker>
        )}

        {/* Driver Marker */}
        {driverLocation && (
          <Marker position={[driverLocation.lat, driverLocation.lng]} icon={driverIcon}>
            <Popup>
              <div className="text-dark fw-bold">Driver Partner</div>
              <div className="text-secondary small">Heading to location</div>
            </Popup>
          </Marker>
        )}

        {/* Route Line */}
        {pickup && destination && (
          <Polyline 
            positions={[[pickup.lat, pickup.lng], [destination.lat, destination.lng]]} 
            color="#10b981" 
            weight={4}
            dashArray="5, 10"
            opacity={0.8}
          />
        )}

        {/* Driver to Pickup Route Line */}
        {driverLocation && pickup && (
          <Polyline 
            positions={[[driverLocation.lat, driverLocation.lng], [pickup.lat, pickup.lng]]} 
            color="#3b82f6" 
            weight={3}
            dashArray="1, 5"
            opacity={0.6}
          />
        )}
      </MapContainer>
    </div>
  );
};

export default InteractiveMap;
