'use client';

import React, { useState, useEffect } from 'react';
import dynamic from 'next/dynamic';
import { supabase } from '../../utils/supabaseClient';
import { CARPOOL_HUBS, getHubById, CarpoolHub } from '../../utils/hubs';
import ShareButton from '../../components/ShareButton';

// Load Leaflet map dynamically to bypass Next.js SSR window check
const CarpoolMap = dynamic(() => import('../../components/CarpoolMap'), {
  ssr: false,
  loading: () => (
    <div style={{ height: '500px', width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg-surface)', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-md)' }}>
      <span style={{ color: 'var(--text-muted)' }}>Initializing interactive map...</span>
    </div>
  )
});

// Haversine formula to compute distance between two coordinates in km
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Earth radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export default function CarpoolPage() {
  const [beacons, setBeacons] = useState<any[]>([]);
  const [plannedLegs, setPlannedLegs] = useState<any[]>([]);
  const [username, setUsername] = useState('');
  
  // Hub constraints
  const [startHubId, setStartHubId] = useState<number>(1);
  const [endHubId, setEndHubId] = useState<number>(4);

  // Active beacon creation
  const [beaconRole, setBeaconRole] = useState<'driver' | 'passenger'>('driver');
  const [myBeacon, setMyBeacon] = useState<any | null>(null);

  // Planned leg creation
  const [plannedDepTime, setPlannedDepTime] = useState('08:00');
  const [plannedDays, setPlannedDays] = useState<number[]>([1, 2, 3, 4, 5]); // weekdays

  // Interactive Cost Calculator
  const [actualToll, setActualToll] = useState<string>('15.40');
  const [gasPrice, setGasPrice] = useState<string>('1.45'); // $/L
  const [carConsumption, setCarConsumption] = useState<string>('8.0'); // L/100km

  useEffect(() => {
    // Generate anonymous username
    setUsername(`Commuter_${Math.random().toString(36).substring(2, 6).toUpperCase()}_407`);
    loadBeacons();
    loadPlannedLegs();
  }, []);

  const loadBeacons = async () => {
    const { data } = await supabase.from('live_beacons').select('*').order('created_at', { ascending: false });
    if (data) {
      setBeacons(data);
      // Check if user already has an active beacon
      const found = data.find((b: any) => b.username === username && b.status === 'ACTIVE');
      if (found) setMyBeacon(found);
    }
  };

  const loadPlannedLegs = async () => {
    const { data } = await supabase.from('planned_legs').select('*').order('created_at', { ascending: false });
    if (data) {
      setPlannedLegs(data);
    }
  };

  // Select start or dest hub directly from Map clicks
  const handleMapSelectHub = (hubId: number, role: 'start' | 'end') => {
    if (role === 'start') {
      setStartHubId(hubId);
    } else {
      setEndHubId(hubId);
    }
  };

  const handleActivateBeacon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (startHubId === endHubId) {
      alert('Start and Destination hubs must be different.');
      return;
    }

    const expiresAt = new Date(Date.now() + 45 * 60 * 1000).toISOString(); // 45 mins live window
    const newBeacon = {
      username: username || 'Anonymized Commuter',
      hub_id: startHubId,
      type: beaconRole,
      destination_hub_id: endHubId,
      expires_at: expiresAt,
      status: 'ACTIVE'
    };

    const { data, error } = await supabase.from('live_beacons').insert([newBeacon]);

    if (error) {
      console.error(error);
      alert('Error creating beacon.');
    } else {
      const inserted = data ? data[0] : newBeacon;
      setMyBeacon(inserted);
      loadBeacons();
    }
  };

  const handleDeactivateBeacon = async () => {
    if (!myBeacon) return;
    const { error } = await supabase.from('live_beacons').update({ status: 'EXPIRED' }).eq('id', myBeacon.id);
    if (!error) {
      setMyBeacon(null);
      loadBeacons();
    }
  };

  const handleCreatePlannedLeg = async (e: React.FormEvent) => {
    e.preventDefault();
    if (startHubId === endHubId) {
      alert('Start and Destination hubs must be different.');
      return;
    }

    const newLeg = {
      user_id: 'user_current',
      start_hub_id: startHubId,
      end_hub_id: endHubId,
      departure_time: plannedDepTime,
      days_of_week: plannedDays
    };

    const { error } = await supabase.from('planned_legs').insert([newLeg]);
    if (!error) {
      loadPlannedLegs();
      alert('Planned commute leg registered in the matrix.');
    } else {
      alert('Error registering leg.');
    }
  };

  // Cost calculator computations
  const startHub = getHubById(startHubId);
  const endHub = getHubById(endHubId);
  const distance = startHub && endHub
    ? calculateDistance(startHub.latitude, startHub.longitude, endHub.latitude, endHub.longitude)
    : 0;

  // Gas cost = (distance * consumption / 100) * gasPrice
  const gasCost = (distance * parseFloat(carConsumption || '8') / 100) * parseFloat(gasPrice || '1.45');
  const maxLegalCostShare = (gasCost + parseFloat(actualToll || '0')) / 2;

  return (
    <div className="container" style={{ padding: '3rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '3rem' }}>
      
      {/* Header */}
      <div>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>Zero-Deviation Carpool Connector</h1>
        <p style={{ color: 'var(--text-muted)' }}>
          Strict Hub-to-Hub commuter coordinates matching. Compliant with the Ontario Public Vehicles Act.
        </p>
      </div>

      {/* Map display */}
      <section className="glass-panel" style={{ overflow: 'hidden', padding: '1rem' }}>
        <h3 style={{ fontSize: '1.1rem', marginBottom: '0.75rem', color: 'var(--text-primary)' }}>
          Live Corridor Beacons Map (OpenStreetMap Tiles)
        </h3>
        <CarpoolMap
          beacons={beacons}
          selectedStartHubId={startHubId}
          selectedEndHubId={endHubId}
          onSelectHub={handleMapSelectHub}
        />
        <div style={{ display: 'flex', gap: '1.5rem', fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.75rem', justifyContent: 'center' }}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#10b981', boxShadow: '0 0 4px #10b981' }} />
            Active Driver Beacon
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#06b6d4', boxShadow: '0 0 4px #06b6d4' }} />
            Active Passenger Beacon
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
            <span style={{ width: '8px', height: '8px', borderRadius: '50%', background: '#6b7280' }} />
            Empty Hub Node
          </span>
        </div>
      </section>

      {/* Grid of Inputs and Matrix */}
      <div className="dashboard-layout-carpool">
        
        {/* Left Column: Form Tools */}

        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Active Handle */}
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)', display: 'block', marginBottom: '0.4rem' }}>Anonymized Public Handle</label>
            <input
              type="text"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Commuter_Vaughan_407"
              style={{ width: '100%' }}
            />
          </div>

          {/* Hub selection constraints */}
          <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h3 style={{ fontSize: '1.2rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.5rem' }}>
              Select Pre-Approved Hubs
            </h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Start Node (H_s)</label>
                <select value={startHubId} onChange={(e) => setStartHubId(parseInt(e.target.value))}>
                  {CARPOOL_HUBS.map(h => (
                    <option key={h.id} value={h.id}>{h.city} ({h.postalPrefix})</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Destination Node (H_d)</label>
                <select value={endHubId} onChange={(e) => setEndHubId(parseInt(e.target.value))}>
                  {CARPOOL_HUBS.map(h => (
                    <option key={h.id} value={h.id}>{h.city} ({h.postalPrefix})</option>
                  ))}
                </select>
              </div>
            </div>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textAlign: 'center' }}>
              Hub-to-hub restrictions eliminate custom neighborhood routing, guaranteeing compliance.
            </span>
          </div>

          {/* Creator panel for beacons and plannedlegs */}
          <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            
            {/* Tab selection for beacon vs matrix leg */}
            <div style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '1rem' }}>
              <h3 style={{ fontSize: '1.2rem' }}>Activate Live Corridor Beacon</h3>
              <p style={{ color: 'var(--text-dim)', fontSize: '0.75rem', marginTop: '0.2rem' }}>
                Broadcast your trajectory on the live map for 45 minutes to meet others.
              </p>
            </div>

            {myBeacon ? (
              <div style={{ background: 'var(--primary-glow)', border: '1px solid var(--border-active)', padding: '1rem', borderRadius: 'var(--radius-sm)', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Active Beacon Status:</span>
                  <span className="badge badge-success">ACTIVE</span>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Leg: <strong>{getHubById(myBeacon.hub_id)?.city}</strong> → <strong>{getHubById(myBeacon.destination_hub_id)?.city}</strong>
                </div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  Expires at: {new Date(myBeacon.expires_at).toLocaleTimeString()} (45 min limit)
                </div>
                
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem', marginTop: '0.5rem' }}>
                  <button onClick={handleDeactivateBeacon} className="btn btn-accent" style={{ fontSize: '0.8rem', padding: '0.5rem' }}>
                    Deactivate Beacon
                  </button>
                  <ShareButton
                    username={username}
                    tollAmount={0}
                    cameraFee={0}
                    riding={`${getHubById(myBeacon.hub_id)?.city} Hub`}
                    mppName=""
                    type="carpool"
                    destinationHub={getHubById(myBeacon.destination_hub_id)?.city + ' Hub'}
                  />
                </div>
              </div>
            ) : (
              <form onSubmit={handleActivateBeacon} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', gap: '1rem' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="role"
                      checked={beaconRole === 'driver'}
                      onChange={() => setBeaconRole('driver')}
                    />
                    I am Driver (HAVE car)
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.85rem', color: 'var(--text-muted)', cursor: 'pointer' }}>
                    <input
                      type="radio"
                      name="role"
                      checked={beaconRole === 'passenger'}
                      onChange={() => setBeaconRole('passenger')}
                    />
                    I am Passenger (NEED ride)
                  </label>
                </div>

                <button type="submit" className="btn btn-primary">
                  Broadcast Active 45-Min Beacon
                </button>
              </form>
            )}

            {/* Matrix Form */}
            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <h4 style={{ fontSize: '1rem' }}>Or Register in Planned Commute Matrix</h4>
                <p style={{ color: 'var(--text-dim)', fontSize: '0.75rem', marginTop: '0.2rem' }}>
                  Asynchronous recurring matching for scheduled fixed commuter legs.
                </p>
              </div>

              <form onSubmit={handleCreatePlannedLeg} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Dep. Time</label>
                    <input
                      type="time"
                      value={plannedDepTime}
                      onChange={(e) => setPlannedDepTime(e.target.value)}
                    />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                    <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Days</label>
                    <div style={{ display: 'flex', gap: '0.25rem', justifyContent: 'space-between', fontSize: '0.75rem', padding: '0.5rem 0' }}>
                      {['M', 'T', 'W', 'T', 'F'].map((day, idx) => (
                        <span
                          key={idx}
                          style={{
                            width: '24px',
                            height: '24px',
                            borderRadius: '50%',
                            border: '1px solid var(--border-medium)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            background: 'rgba(0,0,0,0.2)',
                            cursor: 'pointer',
                            color: 'var(--primary)'
                          }}
                        >
                          {day}
                        </span>
                      ))}

                    </div>
                  </div>
                </div>

                <button type="submit" className="btn btn-secondary">
                  Add Leg to Commuter Matrix
                </button>
              </form>
            </div>

          </div>

        </div>

        {/* Right Column: Planned Matrix Match and Cost Calculator */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
          
          {/* Interactive Cost Calculator */}
          <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', borderLeft: '4px solid var(--secondary)' }}>
            <div>
              <h3 style={{ fontSize: '1.25rem', color: 'var(--secondary)' }}>Ontario Public Vehicles Act Cost Split Calculator</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginTop: '0.20rem' }}>
                Ensure casual carpooling remains strictly non-profit by calculating the maximum legal cost share.
              </p>
            </div>

            {/* Input params */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '1rem', marginTop: '0.5rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Actual ETR Toll ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={actualToll}
                  onChange={(e) => setActualToll(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Gas Price ($/L)</label>
                <input
                  type="number"
                  step="0.01"
                  value={gasPrice}
                  onChange={(e) => setGasPrice(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>Car L/100km</label>
                <input
                  type="number"
                  step="0.1"
                  value={carConsumption}
                  onChange={(e) => setCarConsumption(e.target.value)}
                />
              </div>
            </div>

            {/* Calculations display */}
            <div style={{ borderTop: '1px solid var(--border-subtle)', paddingTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Calculated Distance:</span>
                <strong style={{ color: '#fff' }}>{distance.toFixed(1)} km</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Estimated Fuel Cost:</span>
                <strong style={{ color: '#fff' }}>${gasCost.toFixed(2)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Actual Toll Input:</span>
                <strong style={{ color: '#fff' }}>${parseFloat(actualToll || '0').toFixed(2)}</strong>
              </div>

              {/* Total Limit Highlight */}
              <div style={{ background: 'var(--secondary-glow)', border: '1px solid var(--border-medium)', padding: '1rem', borderRadius: 'var(--radius-sm)', marginTop: '0.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>MAXIMUM LEGAL COMPENSATION SHARE (Cost_max)</span>
                <h2 style={{ fontSize: '2rem', color: 'var(--secondary)' }}>${maxLegalCostShare.toFixed(2)}</h2>
                <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)', textAlign: 'center' }}>
                  "Any compensation exceeding this rate may violate commercial taxi licensing laws."
                </span>
              </div>
            </div>
          </div>

          {/* Commuter Leg Matrix Matches */}
          <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            <h3 style={{ fontSize: '1.25rem' }}>Planned Commuter Legs Matches</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {plannedLegs.length > 0 ? (
                plannedLegs.map((leg) => {
                  const start = getHubById(leg.start_hub_id);
                  const dest = getHubById(leg.end_hub_id);
                  return (
                    <div key={leg.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.75rem', fontSize: '0.85rem' }}>
                      <div>
                        <strong>{start?.city} Hub</strong>  →  <strong>{dest?.city} Hub</strong>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-dim)', marginTop: '0.15rem' }}>
                          Departs: {leg.departure_time} • Weekdays
                        </div>
                      </div>
                      <span className="badge badge-success" style={{ fontSize: '0.65rem' }}>
                        MATCH READY
                      </span>
                    </div>
                  );
                })
              ) : (
                <div style={{ padding: '2rem 0', textAlign: 'center', color: 'var(--text-dim)', fontSize: '0.8rem' }}>
                  No planned commute legs in the matrix. Add yours to find matches!
                </div>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
