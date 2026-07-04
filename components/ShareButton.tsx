'use client';

import React, { useRef, useState } from 'react';

interface ShareButtonProps {
  tollAmount: number;
  cameraFee: number;
  riding: string;
  mppName: string;
  username: string;
  type?: 'report' | 'carpool';
  destinationHub?: string;
}

export const ShareButton: React.FC<ShareButtonProps> = ({
  tollAmount,
  cameraFee,
  riding,
  mppName,
  username,
  type = 'report',
  destinationHub
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [generating, setGenerating] = useState(false);

  const generateGraphic = () => {
    setGenerating(true);
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Set high resolution canvas dimensions for social sharing (1200x630 - standard OG Image size)
    canvas.width = 1200;
    canvas.height = 630;

    // 1. Draw sleek futuristic dark gradient background
    const gradient = ctx.createLinearGradient(0, 0, 1200, 630);
    gradient.addColorStop(0, '#020617'); // slate-950
    gradient.addColorStop(1, '#0f172a'); // slate-900
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 1200, 630);

    // Draw cyber net pattern or accent lines
    ctx.strokeStyle = 'rgba(16, 185, 129, 0.05)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 1200; i += 40) {
      ctx.beginPath();
      ctx.moveTo(i, 0);
      ctx.lineTo(i, 630);
      ctx.stroke();
    }
    for (let j = 0; j < 630; j += 40) {
      ctx.beginPath();
      ctx.moveTo(0, j);
      ctx.lineTo(1200, j);
      ctx.stroke();
    }

    // Add glowing accent border
    ctx.strokeStyle = '#10b981'; // emerald-500
    ctx.lineWidth = 6;
    ctx.strokeRect(20, 20, 1160, 590);

    // 2. Draw Header
    ctx.fillStyle = '#10b981';
    ctx.font = 'bold 36px Outfit, sans-serif';
    ctx.fillText('PROJECT OASIS', 60, 90);

    ctx.fillStyle = '#ffffff';
    ctx.font = '500 24px Inter, sans-serif';
    ctx.fillText('407 Accountability & Carpooling Network', 340, 88);

    // Horizontal line separator
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(60, 130);
    ctx.lineTo(1140, 130);
    ctx.stroke();

    if (type === 'report') {
      // 3. Draw Report Details
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 44px Outfit, sans-serif';
      ctx.fillText('HIGH TOLL burden report', 60, 210);

      // Label and Values
      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 22px Inter, sans-serif';
      ctx.fillText('Submitted By:', 60, 290);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 28px Inter, sans-serif';
      ctx.fillText(username, 60, 330);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 22px Inter, sans-serif';
      ctx.fillText('Provincial Electoral Riding:', 60, 410);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 28px Inter, sans-serif';
      ctx.fillText(`${riding} (MPP ${mppName})`, 60, 450);

      // Huge Toll Value Badge
      ctx.fillStyle = 'rgba(16, 185, 129, 0.08)';
      ctx.fillRect(720, 180, 420, 280);
      ctx.strokeStyle = '#10b981';
      ctx.lineWidth = 3;
      ctx.strokeRect(720, 180, 420, 280);

      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 20px Inter, sans-serif';
      ctx.fillText('VERIFIED TRIP BILLING', 760, 230);

      ctx.fillStyle = '#10b981';
      ctx.font = 'bold 78px Outfit, sans-serif';
      ctx.fillText(`$${tollAmount.toFixed(2)}`, 760, 320);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '18px Inter, sans-serif';
      ctx.fillText(`Includes $${cameraFee.toFixed(2)} Photo/Camera Fees`, 760, 370);

      // Verified stamp
      ctx.fillStyle = 'rgba(16, 185, 129, 0.2)';
      ctx.strokeStyle = '#10b981';
      ctx.font = 'bold 18px Inter, sans-serif';
      ctx.strokeRect(760, 400, 140, 36);
      ctx.fillText('DATA SECURE', 775, 424);
    } else {
      // Carpool Success Card
      ctx.fillStyle = '#06b6d4'; // Cyan
      ctx.font = 'bold 44px Outfit, sans-serif';
      ctx.fillText('ZERO-DEVIATION CARPOOL MATCH', 60, 210);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 22px Inter, sans-serif';
      ctx.fillText('Active Commuter:', 60, 290);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 28px Inter, sans-serif';
      ctx.fillText(username, 60, 330);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '500 22px Inter, sans-serif';
      ctx.fillText('Corridor Leg Route:', 60, 410);
      ctx.fillStyle = '#f8fafc';
      ctx.font = 'bold 28px Inter, sans-serif';
      ctx.fillText(`${riding} Hub  →  ${destinationHub || 'Markham Hub'}`, 60, 450);

      // Huge Carpool Badge
      ctx.fillStyle = 'rgba(6, 180, 212, 0.08)';
      ctx.fillRect(720, 180, 420, 280);
      ctx.strokeStyle = '#06b6d4';
      ctx.lineWidth = 3;
      ctx.strokeRect(720, 180, 420, 280);

      ctx.fillStyle = '#94a3b8';
      ctx.font = 'bold 20px Inter, sans-serif';
      ctx.fillText('COMMUNITY SAVINGS', 760, 230);

      ctx.fillStyle = '#06b6d4';
      ctx.font = 'bold 78px Outfit, sans-serif';
      ctx.fillText('FREE', 760, 320);

      ctx.fillStyle = '#94a3b8';
      ctx.font = '18px Inter, sans-serif';
      ctx.fillText('100% Non-Profit Cost Sharing Only', 760, 370);

      ctx.fillStyle = 'rgba(6, 180, 212, 0.2)';
      ctx.strokeStyle = '#06b6d4';
      ctx.font = 'bold 18px Inter, sans-serif';
      ctx.strokeRect(760, 400, 150, 36);
      ctx.fillText('MTO LEG COMPLIANT', 770, 424);
    }

    // 4. Draw Footer
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(60, 520);
    ctx.lineTo(1140, 520);
    ctx.stroke();

    ctx.fillStyle = '#64748b';
    ctx.font = '18px Inter, sans-serif';
    ctx.fillText('Track Highway 407 ETR tolling financial transparency and match casual carpool legs at: oasis.community', 60, 565);

    // Save as image file
    const url = canvas.toDataURL('image/png');
    const link = document.createElement('a');
    link.download = `${type}_${username.toLowerCase()}_oasis.png`;
    link.href = url;
    link.click();
    setGenerating(false);
  };

  return (
    <div>
      <canvas ref={canvasRef} style={{ display: 'none' }} />
      <button
        onClick={generateGraphic}
        className="btn btn-secondary hover-scale"
        disabled={generating}
        style={{ fontSize: '0.85rem', width: '100%', gap: '0.5rem', display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}
      >
        {generating ? (
          <>
            <div style={{ width: '12px', height: '12px', border: '2px solid var(--border-medium)', borderTopColor: 'var(--primary)', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
            Generating Graphic...
          </>
        ) : (
          <>
            <svg style={{ width: '16px', height: '16px' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8" />
              <polyline points="16 6 12 2 8 6" />
              <line x1="12" y1="2" x2="12" y2="15" />
            </svg>
            Export Social Graphic
          </>
        )}
      </button>
    </div>
  );
};
export default ShareButton;
