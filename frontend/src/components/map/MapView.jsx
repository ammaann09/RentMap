import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { motion } from 'framer-motion';
import { useQuery } from '@tanstack/react-query';
import { houseApi } from '../../services/api';
import HousePopup from './HousePopup';

// Fix for default markers in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom house marker
const houseIcon = L.divIcon({
  html: `
    <div class="relative">
      <div class="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white font-bold shadow-lg">
        ₹
      </div>
      <div class="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full flex items-center justify-center text-xs text-white">
        ★
      </div>
    </div>
  `,
  className: '',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
});

function MapEvents({ onLocationFound }) {
  useMapEvents({
    locationfound: (e) => {
      onLocationFound(e.latlng);
    },
  });
  return null;
}

function MapView({ houses, onHouseSelect, filters }) {
  const [center, setCenter] = useState([20.5937, 78.9629]); // India center
  const [userLocation, setUserLocation] = useState(null);
  const [selectedHouse, setSelectedHouse] = useState(null);

  // Get user location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          setCenter([latitude, longitude]);
          setUserLocation([latitude, longitude]);
        },
        () => {
          console.log('Geolocation permission denied');
        }
      );
    }
  }, []);

  const handleMarkerClick = (house) => {
    setSelectedHouse(house);
    onHouseSelect?.(house);
  };

  // Filter houses based on filters
  const filteredHouses = houses.filter(house => {
    if (filters.minPrice && house.monthlyRent < filters.minPrice) return false;
    if (filters.maxPrice && house.monthlyRent > filters.maxPrice) return false;
    if (filters.minRating && house.averageRating < filters.minRating) return false;
    if (filters.restrictions?.length > 0) {
      const houseRestrictions = house.restrictions?.map(r => r.type) || [];
      if (!filters.restrictions.every(r => houseRestrictions.includes(r))) return false;
    }
    return true;
  });

  return (
    <div className="relative w-full h-full">
      <MapContainer
        center={center}
        zoom={6}
        className="h-full w-full rounded-lg shadow-lg"
        scrollWheelZoom={true}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <MapEvents onLocationFound={setCenter} />
        
        {userLocation && (
          <Marker
            position={userLocation}
            icon={L.divIcon({
              html: '<div class="w-4 h-4 bg-blue-500 rounded-full border-2 border-white"></div>',
              className: '',
              iconSize: [16, 16],
            })}
          >
            <Popup>You are here</Popup>
          </Marker>
        )}

        {filteredHouses.map((house) => (
          <Marker
            key={house._id}
            position={[
              house.location.coordinates[1],
              house.location.coordinates[0]
            ]}
            icon={houseIcon}
            eventHandlers={{
              click: () => handleMarkerClick(house),
            }}
          >
            <Popup>
              <HousePopup house={house} />
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Side panel for selected house */}
      {selectedHouse && (
        <motion.div
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '100%' }}
          className="absolute right-0 top-0 w-96 h-full bg-white shadow-xl p-6 overflow-y-auto"
        >
          <button
            onClick={() => setSelectedHouse(null)}
            className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
          >
            ✕
          </button>
          <HouseDetail house={selectedHouse} />
        </motion.div>
      )}
    </div>
  );
}

export default MapView;