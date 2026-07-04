import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Project Oasis - Open 407 ETR Accountability & Carpool Platform",
  description: "A 100% free, community-owned platform to crowd-source Highway 407 ETR tolling impacts and coordinate zero-deviation, non-profit commuter carpooling legs.",
  keywords: ["407 ETR", "Ontario Tolls", "Carpooling", "Commute Sharing", "Accountability", "MTO Park and Ride"],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </head>
      <body>
        {/* Navigation Navbar */}
        <header style={{ borderBottom: '1px solid var(--border-subtle)', background: 'rgba(2, 6, 17, 0.75)', backdropFilter: 'blur(12px)', position: 'sticky', top: 0, zIndex: 1000 }}>
          <div className="container" style={{ height: '70px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <a href="/" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: '12px', height: '12px', background: 'var(--primary)', borderRadius: '50%', boxShadow: '0 0 8px var(--primary)' }} />
              <span style={{ fontFamily: 'Outfit', fontWeight: 800, fontSize: '1.25rem', color: 'var(--text-primary)', letterSpacing: '-0.02em' }}>
                PROJECT <span style={{ color: 'var(--primary)' }}>OASIS</span>
              </span>
            </a>
            
            <nav style={{ display: 'flex', gap: '1.5rem', alignItems: 'center' }}>
              <a href="/tracker" className="hover-scale" style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-muted)' }}>
                407 Tracker
              </a>
              <a href="/carpool" className="hover-scale" style={{ fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-muted)' }}>
                Carpool Connector
              </a>
              <a href="/carpool" className="btn btn-primary" style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', borderRadius: 'var(--radius-sm)' }}>
                Find Carpool
              </a>
            </nav>
          </div>
        </header>

        {/* Content Main */}
        <main style={{ flex: 1 }}>
          {children}
        </main>

        {/* Global Footer */}
        <footer style={{ borderTop: '1px solid var(--border-subtle)', background: 'var(--bg-surface)', padding: '2.5rem 0' }}>
          <div className="container footer-container">
            <div className="footer-branding">
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>

                <div style={{ width: '8px', height: '8px', background: 'var(--primary)', borderRadius: '50%' }} />
                <span style={{ fontFamily: 'Outfit', fontWeight: 700, fontSize: '1rem' }}>Project Oasis</span>
              </div>
              <p style={{ color: 'var(--text-dim)', fontSize: '0.75rem', textAlign: 'center' }}>
                100% Free & Open-Source Community Ledger. Built to protect commuter privacy.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <a href="/tracker" style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Toll Tracker</a>
              <a href="/carpool" style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Carpool Matrix</a>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>|</span>
              <span style={{ fontSize: '0.75rem', color: 'var(--text-dim)' }}>Ontario Public Vehicles Act Compliant</span>
            </div>
          </div>
        </footer>
      </body>
    </html>
  );
}

