import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';

// Create custom icons for the map
const createCustomIcon = (emoji: string) => {
  return L.divIcon({
    html: `<div style="font-size: 24px; line-height: 1; filter: drop-shadow(0px 2px 2px rgba(0,0,0,0.5));">${emoji}</div>`,
    className: 'custom-div-icon',
    iconSize: [24, 24],
    iconAnchor: [12, 24],
    popupAnchor: [0, -24],
  });
};

const foodIcon = createCustomIcon('🍱');
const volunteerIcon = createCustomIcon('🚚');
const ngoIcon = createCustomIcon('🏠');

interface LocationCoords {
  lat: number;
  lng: number;
}

interface LiveRescueDTO {
  id: number;
  foodTitle: string;
  servings: number;
  donorName: string;
  ngoName: string;
  volunteerName: string;
  status: string;
  donorLocation: LocationCoords;
  ngoLocation: LocationCoords;
  volunteerLocation?: LocationCoords;
}

interface LiveRescueMapProps {
  rescues: LiveRescueDTO[];
}

// Helper component to auto-fit map bounds
const MapFitter = ({ rescues }: { rescues: LiveRescueDTO[] }) => {
  const map = useMap();

  useEffect(() => {
    if (rescues.length === 0) return;

    const bounds = L.latLngBounds([]);
    rescues.forEach(r => {
      bounds.extend([r.donorLocation.lat, r.donorLocation.lng]);
      bounds.extend([r.ngoLocation.lat, r.ngoLocation.lng]);
      if (r.volunteerLocation) {
        bounds.extend([r.volunteerLocation.lat, r.volunteerLocation.lng]);
      }
    });

    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [50, 50], maxZoom: 13 });
    }
  }, [rescues, map]);

  return null;
};

export const LiveRescueMap: React.FC<LiveRescueMapProps> = ({ rescues }) => {
  // Center of New Delhi as fallback
  const defaultCenter: [number, number] = [28.6139, 77.2090];

  return (
    <div className="w-full h-full rounded-2xl overflow-hidden shadow-2xl border-4 border-gray-800 relative z-0">
      <MapContainer 
        center={defaultCenter} 
        zoom={12} 
        style={{ height: '100%', width: '100%', zIndex: 0 }}
        className="z-0"
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
        />
        
        <MapFitter rescues={rescues} />

        {rescues.map(rescue => {
          const donorPos: [number, number] = [rescue.donorLocation.lat, rescue.donorLocation.lng];
          const ngoPos: [number, number] = [rescue.ngoLocation.lat, rescue.ngoLocation.lng];
          const volPos: [number, number] | null = rescue.volunteerLocation 
            ? [rescue.volunteerLocation.lat, rescue.volunteerLocation.lng] 
            : null;

          const isLive = rescue.status === 'ACCEPTED' && volPos;

          return (
            <React.Fragment key={rescue.id}>
              {/* Markers */}
              <Marker position={donorPos} icon={foodIcon}>
                <Popup>
                  <strong>{rescue.donorName}</strong><br/>
                  {rescue.foodTitle} ({rescue.servings} servings)
                </Popup>
              </Marker>
              
              <Marker position={ngoPos} icon={ngoIcon}>
                <Popup>
                  <strong>{rescue.ngoName}</strong><br/>
                  Awaiting Delivery
                </Popup>
              </Marker>

              {volPos && (
                <Marker position={volPos} icon={volunteerIcon}>
                  <Popup>
                    <strong>{rescue.volunteerName}</strong><br/>
                    Status: {rescue.status}
                  </Popup>
                </Marker>
              )}

              {/* Polylines to show route */}
              {isLive ? (
                <>
                  <Polyline 
                    positions={[donorPos, volPos]} 
                    pathOptions={{ color: '#f59e0b', weight: 3, dashArray: '5, 10' }} // Orange dashed for volunteer to donor
                  />
                  <Polyline 
                    positions={[donorPos, ngoPos]} 
                    pathOptions={{ color: '#10b981', weight: 2, opacity: 0.5 }} // Green solid for overall route
                  />
                </>
              ) : (
                <Polyline 
                  positions={[donorPos, ngoPos]} 
                  pathOptions={{ color: ['COLLECTED', 'DELIVERED'].includes(rescue.status) ? '#10b981' : '#9ca3af', weight: rescue.status === 'DELIVERED' ? 4 : 3, dashArray: rescue.status === 'DELIVERED' ? '' : '5, 10' }} 
                />
              )}
            </React.Fragment>
          );
        })}
      </MapContainer>
    </div>
  );
};
