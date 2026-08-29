import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';

// Fix Leaflet's default icon issue
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';
const DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconSize: [25, 41],
    iconAnchor: [12, 41]
});
L.Marker.prototype.options.icon = DefaultIcon;

const customVolunteerIcon = L.divIcon({
  className: 'custom-icon',
  html: `<div class="bg-warm text-white w-8 h-8 rounded-full flex items-center justify-center shadow-lg border-2 border-white">🚚</div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 16]
});

// Helper component to recenter map when volunteer moves
function ChangeView({ center }: { center: [number, number] }) {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom());
  }, [center, map]);
  return null;
}

interface LiveMapProps {
  volunteerLat: number;
  volunteerLng: number;
  showVolunteer: boolean;
  destinationLat?: number;
  destinationLng?: number;
}

const LiveMap = ({ volunteerLat, volunteerLng, showVolunteer, destinationLat, destinationLng }: LiveMapProps) => {
  const center: [number, number] = [volunteerLat, volunteerLng];

  return (
    <div className="h-64 md:h-96 w-full rounded-xl overflow-hidden border-2 border-gray-100 shadow-inner relative z-0">
      <MapContainer center={center} zoom={14} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {showVolunteer && (
          <Marker position={[volunteerLat, volunteerLng]} icon={customVolunteerIcon}>
            <Popup>
              <div className="font-bold text-gray-900">Volunteer (Live)</div>
              <div className="text-sm text-gray-600">On the way!</div>
            </Popup>
          </Marker>
        )}

        {destinationLat && destinationLng && (
          <Marker position={[destinationLat, destinationLng]}>
            <Popup>
              <div className="font-bold text-forest">Destination</div>
            </Popup>
          </Marker>
        )}
        
        <ChangeView center={center} />
      </MapContainer>
    </div>
  );
};

export default LiveMap;
