'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '../utils/supabaseClient';

export default function Home() {
  const [reports, setReports] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalBurden: 0,
    totalPhotoFees: 0,
    reportCount: 0
  });

  useEffect(() => {
    // Load reports and calculate stats
    const fetchStats = async () => {
      const { data } = await supabase.from('billing_reports').select('*').order('created_at', { ascending: false });
      if (data) {
        setReports(data);
        const total = data.reduce((acc: number, curr: any) => acc + parseFloat(curr.toll_amount), 0);
        const fees = data.reduce((acc: number, curr: any) => acc + parseFloat(curr.camera_fee || 0), 0);
        setStats({
          totalBurden: total,
          totalPhotoFees: fees,
          reportCount: data.length
        });
      }
    };
    fetchStats();
  }, []);


  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '4rem', paddingBottom: '5rem' }}>
      
      {/* 1. Political Notification Worker Ticker */}
      <div style={{ background: 'var(--primary-glow)', borderBottom: '1px solid var(--border-active)', overflow: 'hidden', whiteSpace: 'nowrap', padding: '0.6rem 0' }}>
        <div style={{ display: 'inline-block', animation: 'marquee 35s linear infinite', paddingRight: '50px' }}>
          {reports.length > 0 ? (
            reports.map((r, i) => (
              <span key={r.id} style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-primary)', margin: '0 2rem' }}>
                🚨 <span style={{ color: 'var(--primary)' }}>{r.username}</span> in <strong style={{ color: '#fff' }}>{r.riding} Riding</strong> reported toll of <strong style={{ color: 'var(--accent-orange)' }}>${parseFloat(r.toll_amount).toFixed(2)}</strong> (MPP {r.mppName} notified) •
              </span>
            ))
          ) : (
            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', margin: '0 2rem' }}>
              📡 Listening for community toll reports along the Highway 407 corridor...
            </span>
          )}
        </div>
        <style jsx>{`
          @keyframes marquee {
            0% { transform: translate3d(0, 0, 0); }
            100% { transform: translate3d(-50%, 0, 0); }
          }
        `}</style>
      </div>

      {/* 2. Hero Section */}
      <section className="container" style={{ marginTop: '2rem', textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1.5rem' }}>
        <div className="badge badge-success" style={{ animation: 'pulse-badge 2s infinite' }}>
          ONTARIO CASUAL CARPOOL COMPLIANT
        </div>
        <style jsx>{`
          @keyframes pulse-badge {
            0% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0.4); }
            70% { box-shadow: 0 0 0 10px rgba(16, 185, 129, 0); }
            100% { box-shadow: 0 0 0 0 rgba(16, 185, 129, 0); }
          }
        `}</style>
        
        <h1 style={{ fontSize: 'clamp(2.5rem, 5vw, 4.5rem)', lineHeight: 1.1, maxWidth: '900px', fontWeight: 800 }}>
          Reclaiming the <span style={{ color: 'var(--primary)', textShadow: '0 0 30px var(--primary-glow)' }}>407 Corridor</span> for the Community
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.15rem', maxWidth: '650px', lineHeight: 1.6 }}>
          Project Oasis is a 100% free, privacy-first ledger designed to crowdsource ETR toll shocks, notify local MPPs, and facilitate zero-deviation carpool leg sharing.
        </p>

        <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
          <a href="/tracker" className="btn btn-primary hover-scale">
            File Toll Report
          </a>
          <a href="/carpool" className="btn btn-secondary hover-scale">
            Find Carpool Legs
          </a>
        </div>
      </section>

      {/* 3. Live Stats Aggregator Grid */}
      <section className="container">
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem' }}>
          <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Total Crowdsourced Burden</span>
            <h2 style={{ fontSize: '3rem', color: 'var(--accent-orange)', margin: '0.5rem 0' }}>
              ${stats.totalBurden.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Aggregated bills reported by Ontario commuters</p>
          </div>
          
          <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Camera & Photo Surcharges</span>
            <h2 style={{ fontSize: '3rem', color: 'var(--text-primary)', margin: '0.5rem 0' }}>
              ${stats.totalPhotoFees.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Paid in photo/camera fees without a transponder</p>
          </div>

          <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
            <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 600 }}>Total Verified Reports</span>
            <h2 style={{ fontSize: '3rem', color: 'var(--primary)', margin: '0.5rem 0' }}>
              {stats.reportCount}
            </h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-dim)' }}>Unique PII-redacted receipt submissions</p>
          </div>
        </div>
      </section>

      {/* 4. Dashboards Overview */}
      <section className="container" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(450px, 1fr))', gap: '2rem', marginTop: '1rem' }}>
        
        {/* Module A */}
        <div className="glass-panel glow-hover" style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ width: '40px', height: '40px', background: 'var(--primary-glow)', border: '1px solid var(--primary)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--primary)' }}>
                📈
              </div>
              <h3 style={{ fontSize: '1.5rem' }}>407 Accountability Dashboard</h3>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.5 }}>
              Track ETR rate hikes, log transponder shipping delays, and expose peak billing shocks. File high-occupancy necessity reports by uploading receipt snapshots. Our client-side privacy canvas instantly redacts all personal identifiable information (PII) before database upload.
            </p>
            <ul style={{ color: 'var(--text-muted)', fontSize: '0.85rem', paddingLeft: '1.25rem', marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <li><strong>Toll Shock Aggregator</strong>: Crowdsourced financial impact metrics</li>
              <li><strong>Verified Structural Reports</strong>: Form-driven receipt redaction</li>
              <li><strong>One-Click MPP Action Loop</strong>: Auto-generate email protests directly to your local riding MPP</li>
            </ul>
          </div>
          <a href="/tracker" className="btn btn-primary" style={{ alignSelf: 'flex-start', marginTop: '1rem' }}>
            Open Toll Tracker
          </a>
        </div>

        {/* Module B */}
        <div className="glass-panel glow-hover" style={{ padding: '2.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '1.5rem' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
              <div style={{ width: '40px', height: '40px', background: 'var(--secondary-glow)', border: '1px solid var(--secondary)', borderRadius: 'var(--radius-sm)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--secondary)' }}>
                🚗
              </div>
              <h3 style={{ fontSize: '1.5rem' }}>Zero-Deviation Carpool Connector</h3>
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.5 }}>
              Coordinate passenger and driver legs strictly between official Ministry of Transportation (MTO) park-and-rides or GO Transit hubs along the Highway 407 corridor. Prevents point-to-point residential routing to bypass commercial taxi/rideshare licensing.
            </p>
            <ul style={{ color: 'var(--text-muted)', fontSize: '0.85rem', paddingLeft: '1.25rem', marginTop: '1rem', display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <li><strong>Planned Commute Matrix</strong>: Scheduled leg matches</li>
              <li><strong>Instant Corridor Beacons</strong>: Live 45-minute coordinate streams</li>
              <li><strong>Hub-to-Hub Constraints</strong>: Anti-Uber friction preventing residential routing</li>
            </ul>
          </div>
          <a href="/carpool" className="btn btn-primary" style={{ background: 'var(--secondary)', alignSelf: 'flex-start', marginTop: '1rem' }}>
            Open Carpool Connector
          </a>
        </div>
      </section>

      {/* 5. Legal Defense Section */}
      <section className="container">
        <div className="glass-panel" style={{ padding: '2.5rem', borderLeft: '4px solid var(--primary)' }}>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>Ontario Public Vehicles Act Safeguards</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.6, marginBottom: '1rem' }}>
            Under Ontario provincial regulations, casual carpooling is 100% legal and exempt from commercial taxi/rideshare licensing, provided the driver is not operating for profit. Project Oasis strictly enforces compliance:
          </p>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '1.5rem', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
            <div>
              <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.25rem' }}>Zero Financial Tooling</strong>
              No digital payment gateways, wallet connections, or transaction processing API integrations exist in the codebase.
            </div>
            <div>
              <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.25rem' }}>Cost-Sharing Limit Formula</strong>
              Displays gas split limit: <code>Cost_max = (Distance * Gas_Rate + Toll_Actual) / 2</code> to ensure no driver profits.
            </div>
            <div>
              <strong style={{ color: 'var(--text-primary)', display: 'block', marginBottom: '0.25rem' }}>Hub-to-Hub Restrictions</strong>
              Pickup/dropoffs are locked to official Ministry nodes, avoiding commercial door-to-door transit classifications.
            </div>
          </div>
        </div>
      </section>

    </div>
  );
}

