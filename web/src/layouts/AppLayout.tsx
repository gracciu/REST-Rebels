import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { Topbar } from '../components/layout/Topbar';
import { crumbsFor } from '../components/layout/breadcrumbs';
import { DummyDataBanner } from '../components/ui/DummyDataBanner';
import { ErrorBoundary } from '../components/ui/ErrorBoundary';
import { USE_DUMMY_DATA } from '../services/api';

// Layout halaman: sidebar + topbar + konten
export function AppLayout() {
  const { pathname } = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  return (
    <div className="app-shell">
      <Sidebar open={drawerOpen} onClose={() => setDrawerOpen(false)} />
      <div className="app-shell__main">
        <Topbar crumbs={crumbsFor(pathname)} onMenuClick={() => setDrawerOpen(true)} />
        {USE_DUMMY_DATA && <DummyDataBanner />}
        <main className="content" id="konten">
          {/* key supaya error reset saat pindah halaman */}
          <ErrorBoundary key={pathname}>
            <Outlet />
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}
