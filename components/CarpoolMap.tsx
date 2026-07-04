'use client';

import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, CircleMarker } from 'react-leaflet';
import L from 'leaflet';
import { CARPOOL_HUBS, CarpoolHub, getHubById } from '../utils/hubs';

// Fix for default Leaflet icon inside Next.js (fallback but we use custom DivIcons mostly)
useEffect; // dummy to prevent lint unused if any

interface CarpoolMapProps {
  beacons: any[];
  selectedStartHubId?: number;
  selectedEndHubId?: number;
  onSelectHub?: (hubId: number, role: 'start' | 'end') => void;
}

// 1. Sleek Cyber Hub icon
const createHubIcon = (name: string) => {
  return L.divIcon({
    className: 'custom-hub-icon',
    html: `
      <div style="
        width: 14px; 
        height: 14px; 
        background: #10b981; 
        border: 2.5px solid #000; 
        border-radius: 50%;
        box-shadow: 0 0 8px #10b981;
      "></div>
    `,
    iconSize: [14, 14],
    iconAnchor: [7, 7]
  });
};

// 2. Pulsing Driver Beacon Icon
const createDriverIcon = (username: string) => {
  return L.divIcon({
    className: 'custom-driver-icon',
    html: `
      <div class="pulsing-core" style="
        width: 18px; 
        height: 18px; 
        background: #10b981; 
        border: 2px solid #fff; 
        border-radius: 50%;
        position: relative;
        box-shadow: 0 0 12px #10b981;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          position: absolute;
          inset: -6px;
          border: 2px solid #10b981;
          border-radius: 50%;
          animation: pulse 1.6s infinite ease-out;
        "></div>
      </div>
      <style>
        @keyframes pulse {
          0% { transform: scale(0.6); opacity: 1; }
          100% { transform: scale(1.8); opacity: 0; }
        }
      </style>
    `,
    iconSize: [18, 18],
    iconAnchor: [9, 9]
  });
};

// 3. Pulsing Passenger Beacon Icon
const createPassengerIcon = (username: string) => {
  return L.divIcon({
    className: 'custom-passenger-icon',
    html: `
      <div class="pulsing-core" style="
        width: 18px; 
        height: 18px; 
        background: #06b6d4; 
        border: 2px solid #fff; 
        border-radius: 50%;
        position: relative;
        box-shadow: 0 0 12px #06b6d4;
        display: flex;
        align-items: center;
        justify-content: center;
      ">
        <div style="
          position: absolute;
          inset: -6px;
          border: 2px solid #06b6d4;
          border-radius: 50%;
          animation: pulse 1.6s infinite ease-out;
        "></div>
      </div>
      <style>
        @keyframes pulse {
          0% { transform: scale(0.6); opacity: 1; }
          100% { transform: scale(1.8); opacity: 0; }
        }
      </style>
    `,
    iconSize: [18, 18],
    iconAnchor: [9, 9]
  });
};

export const CarpoolMap: React.FC<CarpoolMapProps> = ({
  beacons,
  selectedStartHubId,
  selectedEndHubId,
  onSelectHub
}) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) {
    return (
      <div style={{ height: '500px', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-surface)', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)' }}>
        <span style={{ color: 'var(--text-muted)' }}>Loading corridor map...</span>
      </div>
    );
  }

  // Draw lines for active beacons representing driver/passenger trajectories
  const trajectoryLines = beacons
    .filter(b => b.status === 'ACTIVE' && b.hub_id && b.destination_hub_id)
    .map(b => {
      const start = getHubById(b.hub_id);
      const end = getHubById(b.destination_hub_id);
      if (!start || !end) return null;
      return {
        id: b.id,
        positions: [
          [start.latitude, start.longitude],
          [end.latitude, end.longitude]
        ] as L.LatLngExpression[],
        color: b.type === 'driver' ? 'var(--primary)' : 'var(--secondary)'
      };
    })
    .filter(line => line !== null) as any[];

  return (
    <div style={{ height: '500px', width: '100%', position: 'relative' }}>
      <MapContainer
        center={[43.68, -79.5]}
        zoom={10}
        style={{ height: '100%', width: '100%', borderRadius: 'var(--radius-md)', zIndex: 1 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
          url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png"
        />

        {/* 1. Render Trajectory lines */}
        {trajectoryLines.map(line => (
          <Polyline
            key={line.id}
            positions={line.positions}
            pathOptions={{
              color: line.color,
              weight: 3,
              dashArray: '5, 8',
              opacity: 0.8
            }}
          />
        ))}

        {/* 2. Highlight selected Hubs */}
        {selectedStartHubId && (() => {
          const hub = getHubById(selectedStartHubId);
          return hub ? (
            <CircleMarker
              center={[hub.latitude, hub.longitude]}
              radius={24}
              pathOptions={{ color: 'var(--primary)', fillColor: 'var(--primary)', fillOpacity: 0.1, weight: 1 }}
            />
          ) : null;
        })()}
        {selectedEndHubId && (() => {
          const hub = getHubById(selectedEndHubId);
          return hub ? (
            <CircleMarker
              center={[hub.latitude, hub.longitude]}
              radius={20}
              pathOptions={{ color: 'var(--secondary)', fillColor: 'var(--secondary)', fillOpacity: 0.1, weight: 1 }}
            />
          ) : null;
        })()}


        {/* 3. Render Pre-mapped Hubs */}
        {CARPOOL_HUBS.map(hub => {
          const activeBeaconsAtHub = beacons.filter(b => b.status === 'ACTIVE' && b.hub_id === hub.id);
          const hasDriver = activeBeaconsAtHub.some(b => b.type === 'driver');
          const hasPassenger = activeBeaconsAtHub.some(b => b.type === 'passenger');

          let icon = createHubIcon(hub.name);
          if (hasDriver) {
            icon = createDriverIcon(hub.name);
          } else if (hasPassenger) {
            icon = createPassengerIcon(hub.name);
          }

          return (
            <Marker key={hub.id} position={[hub.latitude, hub.longitude]} icon={icon}>
              <Popup>
                <div style={{ fontSize: '0.85rem', lineHeight: '1.4' }}>
                  <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.2rem' }}>{hub.name}</h4>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: '0.5rem' }}>
                    {hub.intersection} ({hub.city})
                  </p>
                  
                  {activeBeaconsAtHub.length > 0 ? (
                    <div style={{ borderTop: '1px solid var(--border-medium)', paddingTop: '0.4rem', marginTop: '0.4rem' }}>
                      <span style={{ fontWeight: 600, fontSize: '0.75rem', display: 'block', marginBottom: '0.25rem', color: 'var(--primary)' }}>
                        Active Beacons here:
                      </span>
                      <ul style={{ listStyle: 'none', paddingLeft: 0 }}>
                        {activeBeaconsAtHub.map(b => {
                          const dest = getHubById(b.destination_hub_id);
                          return (
                            <li key={b.id} style={{ fontSize: '0.75rem', color: 'var(--text-primary)', marginBottom: '0.2rem', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                              <span style={{
                                width: '6px',
                                height: '6px',
                                borderRadius: '50%',
                                background: b.type === 'driver' ? '#10b981' : '#06b6d4'
                              }} />
                              <strong>{b.username}</strong> ({b.type}): Bound for {dest?.name || 'Unknown'}
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ) : (
                    <p style={{ color: 'var(--text-dim)', fontSize: '0.75rem', fontStyle: 'italic' }}>No active beacons at this hub.</p>
                  )}

                  {onSelectHub && (
                    <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.8rem' }}>
                      <button
                        onClick={() => onSelectHub(hub.id, 'start')}
                        className="btn btn-secondary"
                        style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem' }}
                      >
                        Set Start
                      </button>
                      <button
                        onClick={() => onSelectHub(hub.id, 'end')}
                        className="btn btn-secondary"
                        style={{ padding: '0.25rem 0.5rem', fontSize: '0.7rem' }}
                      >
                        Set Dest
                      </button>
                    </div>
                  )}
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
};
export default CarpoolMap;
