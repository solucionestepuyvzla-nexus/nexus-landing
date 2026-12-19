import React, { useState, useEffect } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { TenantProvider } from './contexts/TenantContext';
import { CurrencyProvider } from './contexts/CurrencyContext';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { PortfolioDashboard } from './pages/PortfolioDashboard';
import { AdminLoginScreen } from './components/AdminLoginScreen';
import { LandingPage } from './pages/LandingPage';

const MainAppContent: React.FC = () => {
  const { isAuthenticated, isReady } = useAuth();
  const [currentHash, setCurrentHash] = useState<string>(() => window.location.hash || '');
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const onHashChange = () => {
      setCurrentHash(window.location.hash || '');
      setIsMobileMenuOpen(false);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  if (!isReady) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center">
        <div className="h-10 w-10 animate-spin rounded-full border-3 border-[#E2E8F0] border-t-[#0284C7]" />
        <p className="mt-4 text-xs font-bold text-[#475569] font-mono tracking-wider">
          CARGANDO SESIÓN CORPORATIVA...
        </p>
      </div>
    );
  }

  const isLandingHash =
    currentHash === '#landing' ||
    currentHash === '#hero' ||
    currentHash === '#pillars' ||
    currentHash === '#plans' ||
    currentHash === '#calculator' ||
    currentHash === '#lead-form';

  // If unauthenticated:
  // If hash is #login, show AdminLoginScreen.
  // Otherwise, default to LandingPage.
  if (!isAuthenticated) {
    if (currentHash === '#login') {
      return <AdminLoginScreen />;
    }
    return <LandingPage />;
  }

  // If authenticated but visiting Landing Page
  if (isLandingHash) {
    return <LandingPage />;
  }

  // Corporate "80% Claro / 20% Marca Oscura" Layout:
  // Left: Fixed Dark Sidebar (#0B1622)
  // Right: Clean Light Workspace (#F8FAFC) with White Header (#FFFFFF)
  return (
    <div className="min-h-screen bg-[#F8FAFC] flex font-sans antialiased text-[#0F172A] selection:bg-[#0284C7] selection:text-white">
      {/* 20% Brand Dark Sidebar */}
      <Sidebar
        isMobileOpen={isMobileMenuOpen}
        onCloseMobile={() => setIsMobileMenuOpen(false)}
      />

      {/* 80% Main Light Workspace Area */}
      <div className="flex-1 flex flex-col min-w-0 bg-[#F8FAFC]">
        <Header onToggleMobileMenu={() => setIsMobileMenuOpen(!isMobileMenuOpen)} />
        <main className="flex-1 px-4 py-6 sm:px-6 lg:px-8 max-w-7xl w-full mx-auto">
          <PortfolioDashboard />
        </main>
      </div>
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <TenantProvider>
        <CurrencyProvider>
          <MainAppContent />
        </CurrencyProvider>
      </TenantProvider>
    </AuthProvider>
  );
};

export default App;
