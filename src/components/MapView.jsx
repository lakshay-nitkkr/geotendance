import { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";

const MapView = () => {
  const location = useLocation();
  const initialPosition = location.state?.position || [28.4595, 77.0266];
  const [position, setPosition] = useState(initialPosition);
  const [error, setError] = useState(null);
  const mapRef = useRef();

  useEffect(() => {
    if (!location.state?.position) {
      // Only get current location if not passed from history
      if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
          (pos) => {
            const { latitude, longitude } = pos.coords;
            setPosition([latitude, longitude]);
          },
          (err) => {
            setError(err.message);
          },
        );
      } else {
        setError("Geolocation is not supported by this browser.");
      }
    }
  }, [location.state?.position]);

  useEffect(() => {
    if (mapRef.current) {
      mapRef.current.setView(position, 15);
    }
  }, [position]);

  return (
    <div className="p-4 bg-gray-100">
      {error && <p className="text-red-500">Error: {error}</p>}
      <MapContainer
        ref={mapRef}
        center={position}
        zoom={15}
        style={{ height: "400px", width: "100%" }}
      >
        <TileLayer url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

        <Marker position={position}>
          <Popup>
            Location: {position[0].toFixed(4)}, {position[1].toFixed(4)}
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
};

export default MapView;
