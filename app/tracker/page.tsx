'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '../../utils/supabaseClient';
import { resolvePostalCode, generateMPPEmailBody, MPPInfo } from '../../utils/mppResolver';
import PrivacyCanvas from '../../components/PrivacyCanvas';
import ShareButton from '../../components/ShareButton';

export default function TrackerPage() {
  const [reports, setReports] = useState<any[]>([]);
  const [username, setUsername] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [tollAmount, setTollAmount] = useState<string>('');
  const [cameraFee, setCameraFee] = useState<string>('');
  const [file, setFile] = useState<File | null>(null);
  
  // OCR / Canvas states
  const [redactedBase64, setRedactedBase64] = useState<string>('');
  const [ocrStatus, setOcrStatus] = useState('');
  const [ocrProgress, setOcrProgress] = useState(0);

  // Resolution states
  const [mppInfo, setMppInfo] = useState<MPPInfo | null>(null);
  
  // Modal / Action states
  const [submitting, setSubmitting] = useState(false);
  const [lastSubmittedReport, setLastSubmittedReport] = useState<any | null>(null);
  const [showMPPModal, setShowMPPModal] = useState(false);
  const [viewingReceiptUrl, setViewingReceiptUrl] = useState<string | null>(null);

  // Statistics
  const [stats, setStats] = useState({
    totalBurden: 0,
    totalPhotoFees: 0,
    averageBill: 0,
    reportCount: 0
  });

  useEffect(() => {
    loadReports();
    // Auto-generate a handle
    setUsername(`Commuter_${Math.random().toString(36).substring(2, 6).toUpperCase()}_407`);
  }, []);

  const loadReports = async () => {
    const { data } = await supabase.from('billing_reports').select('*').order('created_at', { ascending: false });
    if (data) {
      setReports(data);
      calculateStats(data);
    }
  };

  const calculateStats = (data: any[]) => {
    if (data.length === 0) return;
    const total = data.reduce((acc, curr) => acc + parseFloat(curr.toll_amount), 0);
    const fees = data.reduce((acc, curr) => acc + parseFloat(curr.camera_fee || 0), 0);
    setStats({
      totalBurden: total,
      totalPhotoFees: fees,
      averageBill: total / data.length,
      reportCount: data.length
    });
  };

  const handlePostalChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const code = e.target.value;
    setPostalCode(code);
    if (code.length >= 3) {
      const resolved = resolvePostalCode(code);
      setMppInfo(resolved);
    } else {
      setMppInfo(null);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setRedactedBase64('');
    }
  };

  const handleRedactionComplete = (base64: string, data: { tollAmount: number; cameraFee: number }) => {
    setRedactedBase64(base64);
    if (data.tollAmount) setTollAmount(data.tollAmount.toString());
    if (data.cameraFee) setCameraFee(data.cameraFee.toString());
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!tollAmount || isNaN(parseFloat(tollAmount))) {
      alert('Please enter a valid toll amount.');
      return;
    }

    setSubmitting(true);
    const riding = mppInfo?.riding || 'Ontario Electoral Riding';
    const mppName = mppInfo?.mppName || 'MPP Representative';

    const newReport = {
      username: username || 'Anonymized Commuter',
      toll_amount: parseFloat(tollAmount),
      camera_fee: parseFloat(cameraFee || '0.00'),
      riding,
      mpp_name: mppName,
      blurred_receipt_url: redactedBase64 || null
    };

    const { data, error } = await supabase.from('billing_reports').insert([newReport]);
    
    if (error) {
      console.error(error);
      alert('Error submitting report.');
    } else {
      // Load updated reports
      await loadReports();
      
      const inserted = data ? data[0] : newReport;
      setLastSubmittedReport(inserted);
      setShowMPPModal(true);
      
      // Reset form
      setFile(null);
      setRedactedBase64('');
      setTollAmount('');
      setCameraFee('');
      setOcrStatus('');
      setOcrProgress(0);
    }
    setSubmitting(false);
  };

  return (
    <div className="container" style={{ padding: '3rem 1.5rem', display: 'flex', flexDirection: 'column', gap: '3rem' }}>
      
      {/* Page Header */}
      <div>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem' }}>407 Accountability Dashboard</h1>
        <p style={{ color: 'var(--text-muted)' }}>Exposing structural toll shocks and notifying local policy makers.</p>
      </div>

      {/* Toll Shock Aggregator Cards */}
      <section style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '1.5rem' }}>
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>CROWDSOURCED TOLL BURDEN</span>
          <h2 style={{ fontSize: '2.25rem', color: 'var(--accent-orange)' }}>${stats.totalBurden.toFixed(2)}</h2>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Across all verified submissions</span>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>TOTAL CAMERA SURCHARGES</span>
          <h2 style={{ fontSize: '2.25rem', color: 'var(--text-primary)' }}>${stats.totalPhotoFees.toFixed(2)}</h2>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Fees incurred without transponders</span>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>AVERAGE TOLL SHOCK BILL</span>
          <h2 style={{ fontSize: '2.25rem', color: 'var(--primary)' }}>${stats.averageBill.toFixed(2)}</h2>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Mean value per reported segment</span>
        </div>
        <div className="glass-panel" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '0.25rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>ACTIVE SUBMISSIONS</span>
          <h2 style={{ fontSize: '2.25rem', color: 'var(--text-primary)' }}>{stats.reportCount}</h2>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Verified and blurred receipts</span>
        </div>
      </section>

      {/* Main Form & History Grid */}
      <div className="dashboard-layout-tracker">
        
        {/* Module 1: Receipt Upload Form */}

        <section className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <h3 style={{ fontSize: '1.25rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.75rem' }}>
            Submit Verified Toll Shock
          </h3>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            
            {/* Anonymized Handle */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Anonymized Public Handle</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Commuter_Oakville_407"
                required
              />
              <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>Decoupled identifier to shield from corporate targeting.</span>
            </div>

            {/* Receipt upload (FileReader & Tesseract & Canvas) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Upload Trip Receipt (JPEG/PNG)</label>
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                style={{ padding: '0.5rem' }}
              />
              <span style={{ fontSize: '0.7rem', color: 'var(--text-dim)' }}>
                🔒 Client-side Privacy Canvas will execute OCR to automatically locate and destructively blur all PII (names, accounts, addresses) before upload.
              </span>
            </div>

            {/* Render PrivacyCanvas worker if file selected */}
            {file && (
              <div style={{ background: 'rgba(0, 0, 0, 0.2)', padding: '1rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-medium)' }}>
                <PrivacyCanvas
                  file={file}
                  onProgress={(status, pct) => {
                    setOcrStatus(status);
                    ocrProgress !== pct && setOcrProgress(pct);
                  }}
                  onRedacted={handleRedactionComplete}
                />
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.75rem', marginTop: '0.5rem', color: 'var(--primary)' }}>
                  <span>{ocrStatus}</span>
                  <span>{ocrProgress}%</span>
                </div>
                {ocrProgress > 0 && ocrProgress < 100 && (
                  <div style={{ width: '100%', height: '3px', background: 'var(--border-medium)', marginTop: '0.25rem', borderRadius: '2px', overflow: 'hidden' }}>
                    <div style={{ width: `${ocrProgress}%`, height: '100%', background: 'var(--primary)', transition: 'width var(--transition-fast)' }} />
                  </div>
                )}
              </div>
            )}

            {/* Postal Code (resolves MPP) */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
              <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Constituent Postal Code</label>
              <input
                type="text"
                maxLength={7}
                value={postalCode}
                onChange={handlePostalChange}
                placeholder="e.g. L6H 3M8"
                required
              />
              {mppInfo && (
                <div style={{ background: 'rgba(16, 185, 129, 0.05)', padding: '0.75rem', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-active)', marginTop: '0.25rem', fontSize: '0.8rem' }}>
                  📢 Riding: <strong>{mppInfo.riding}</strong> • Local MPP: <strong>{mppInfo.mppName} ({mppInfo.party})</strong>
                </div>
              )}
            </div>

            {/* Toll Amount & Camera Fee */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Toll Amount ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={tollAmount}
                  onChange={(e) => setTollAmount(e.target.value)}
                  placeholder="0.00"
                  required
                />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem' }}>
                <label style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>Camera/Photo Fee ($)</label>
                <input
                  type="number"
                  step="0.01"
                  value={cameraFee}
                  onChange={(e) => setCameraFee(e.target.value)}
                  placeholder="0.00"
                />
              </div>
            </div>

            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || !!(file && !redactedBase64)}
              style={{ marginTop: '1rem', width: '100%' }}
            >
              {submitting ? 'Submitting Shock Report...' : 'Log Verified Report & Prepare MPP Mail'}
            </button>
          </form>
        </section>

        {/* Module 2: Recent Reports Ledger */}
        <section className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1.5rem', maxHeight: '780px', overflowY: 'auto' }}>
          <h3 style={{ fontSize: '1.25rem', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.75rem' }}>
            Crowdsourced Transparency Ledger
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
            {reports.length > 0 ? (
              reports.map((report) => (
                <div key={report.id} style={{ borderBottom: '1px solid var(--border-subtle)', paddingBottom: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                  
                  {/* Commuter ID header */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontFamily: 'Outfit', fontWeight: 600, color: 'var(--text-primary)', fontSize: '0.95rem' }}>
                      {report.username}
                    </span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>
                      {new Date(report.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Details row */}
                  <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '1rem', background: 'rgba(255, 255, 255, 0.02)', padding: '0.75rem', borderRadius: 'var(--radius-sm)' }}>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Riding & Policy Target</span>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                        {report.riding} riding (MPP {report.mpp_name})
                      </span>
                    </div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem', textAlign: 'right' }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Toll Bill</span>
                      <strong style={{ fontSize: '1.1rem', color: 'var(--accent-orange)' }}>
                        ${parseFloat(report.toll_amount).toFixed(2)}
                      </strong>
                      {parseFloat(report.camera_fee || 0) > 0 && (
                        <span style={{ fontSize: '0.65rem', color: 'var(--text-dim)' }}>
                          incl. ${parseFloat(report.camera_fee).toFixed(2)} camera fee
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Actions buttons (Receipt viewing and share engine) */}
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem', marginTop: '0.25rem' }}>
                    {report.blurred_receipt_url ? (
                      <button
                        onClick={() => setViewingReceiptUrl(report.blurred_receipt_url)}
                        className="btn btn-secondary"
                        style={{ padding: '0.5rem', fontSize: '0.75rem' }}
                      >
                        👁️ View Redacted Receipt
                      </button>
                    ) : (
                      <button
                        disabled
                        className="btn btn-secondary"
                        style={{ padding: '0.5rem', fontSize: '0.75rem', opacity: 0.4, cursor: 'not-allowed' }}
                      >
                        No Image Attached
                      </button>
                    )}

                    <ShareButton
                      username={report.username}
                      tollAmount={parseFloat(report.toll_amount)}
                      cameraFee={parseFloat(report.camera_fee || 0)}
                      riding={report.riding}
                      mppName={report.mpp_name}
                      type="report"
                    />
                  </div>

                </div>
              ))
            ) : (
              <div style={{ padding: '3rem 0', textAlign: 'center', color: 'var(--text-dim)' }}>
                No verified toll shock reports logged. Upload yours above!
              </div>
            )}
          </div>
        </section>

      </div>

      {/* MODAL 1: One-Click MPP Action Success Modal */}
      {showMPPModal && lastSubmittedReport && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000, padding: '1rem' }}>
          <div className="glass-panel" style={{ maxWidth: '650px', width: '100%', padding: '2.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', maxHeight: '90vh', overflowY: 'auto', border: '1px solid var(--primary)' }}>
            
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid var(--border-subtle)', paddingBottom: '0.75rem' }}>
              <h3 style={{ fontSize: '1.4rem', color: 'var(--primary)' }}>📢 One-Click MPP Action Loop</h3>
              <button
                onClick={() => setShowMPPModal(false)}
                style={{ background: 'none', border: 'none', color: 'var(--text-muted)', fontSize: '1.5rem', cursor: 'pointer' }}
              >
                &times;
              </button>
            </div>

            <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: 1.5 }}>
              Your report is registered securely on the ledger! To complete the accountability loop, send this pre-composed message directly to your local representative, <strong>MPP {mppInfo?.mppName}</strong> ({mppInfo?.riding}).
            </p>

            {/* Email draft preview */}
            <div style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid var(--border-medium)', borderRadius: 'var(--radius-sm)', padding: '1rem', maxHeight: '220px', overflowY: 'auto', fontSize: '0.8rem', fontFamily: 'monospace', whiteSpace: 'pre-wrap', color: 'var(--text-muted)' }}>
              {mppInfo && generateMPPEmailBody(mppInfo.mppName, mppInfo.riding, parseFloat(tollAmount || '42.50'), parseFloat(cameraFee || '0'))}
            </div>

            {/* Mailto Loop and copy actions */}
            <div className="mpp-action-buttons">
              <a
                href={`mailto:${mppInfo?.email || 'mpp@ontario.ca'}?subject=${encodeURIComponent('Constituent Concern: Highway 407 ETR Toll Rates')}&body=${encodeURIComponent(mppInfo ? generateMPPEmailBody(mppInfo.mppName, mppInfo.riding, parseFloat(lastSubmittedReport.toll_amount), parseFloat(lastSubmittedReport.camera_fee)) : '')}`}
                className="btn btn-primary"
                onClick={() => setShowMPPModal(false)}
                style={{ flex: 1, textDecoration: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}
              >
                📬 Send Email to MPP
              </a>
              <button
                onClick={() => {
                  if (mppInfo) {
                    navigator.clipboard.writeText(generateMPPEmailBody(mppInfo.mppName, mppInfo.riding, parseFloat(lastSubmittedReport.toll_amount), parseFloat(lastSubmittedReport.camera_fee)));
                    alert('Copied to clipboard!');
                  }
                }}
                className="btn btn-secondary"
                style={{ flex: 1 }}
              >
                📋 Copy Text to Clipboard
              </button>
            </div>
            
            <button
              onClick={() => setShowMPPModal(false)}
              className="btn btn-secondary"
              style={{ border: 'none', background: 'none', color: 'var(--text-dim)', padding: '0', fontSize: '0.8rem' }}
            >
              Continue without writing to MPP
            </button>
          </div>
        </div>
      )}

      {/* MODAL 2: Receipt Viewer Overlay */}
      {viewingReceiptUrl && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.9)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000, padding: '2rem' }}>
          <div style={{ position: 'relative', maxWidth: '800px', width: '100%', maxHeight: '85vh', overflow: 'hidden' }}>
            <button
              onClick={() => setViewingReceiptUrl(null)}
              style={{ position: 'absolute', top: '10px', right: '15px', background: 'var(--bg-surface)', border: '1px solid var(--border-medium)', borderRadius: '50%', width: '36px', height: '36px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '1.25rem', cursor: 'pointer', zIndex: 10 }}
            >
              &times;
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={viewingReceiptUrl}
              alt="Blurred Receipt Proof"
              style={{ width: '100%', height: 'auto', maxHeight: '85vh', objectFit: 'contain', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-medium)' }}
            />
          </div>
        </div>
      )}

    </div>
  );
}
