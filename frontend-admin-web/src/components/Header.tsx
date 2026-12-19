import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  DollarSign,
  Globe,
  Menu,
  ChevronRight,
  AlertOctagon,
} from 'lucide-react';
import { useTenant } from '../contexts/TenantContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { useAuth } from '../contexts/AuthContext';
import { CurrencyCode } from '../types';

interface HeaderProps {
  onToggleMobileMenu?: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onToggleMobileMenu }) => {
  const { t, i18n } = useTranslation();
  const { buildings, activeBuilding, activeBuildingId, setActiveBuildingId, triggerTest402 } = useTenant();
  const { activeCurrency, setActiveCurrency, rates } = useCurrency();
  const { admin } = useAuth();

  const handleLanguageChange = (lang: string) => {
    i18n.changeLanguage(lang);
  };

  const handleCurrencyChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setActiveCurrency(e.target.value as CurrencyCode);
  };

  const handleBuildingChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setActiveBuildingId(val === 'all' ? null : val);
  };

  // Determine current breadcrumb text
  const currentHash = window.location.hash || '';
  const isWorkspace = currentHash.startsWith('#workspace');
  const isLicenses = currentHash.startsWith('#licenses');

  return (
    <header className="sticky top-0 z-30 w-full border-b border-[#E2E8F0] bg-[#FFFFFF] shadow-sm">
      <div className="flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Left: Mobile Toggle + Breadcrumb & Active Building */}
        <div className="flex items-center gap-3">
          {onToggleMobileMenu && (
            <button
              onClick={onToggleMobileMenu}
              className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-2 text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A] lg:hidden cursor-pointer"
              aria-label="Abrir menú de navegación"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}

          {/* Breadcrumb Navigation */}
          <nav className="flex items-center gap-2 text-xs" aria-label="Breadcrumb">
            <span className="font-semibold text-[#64748B]">Inicio</span>
            <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8]" />
            {isWorkspace && activeBuilding ? (
              <>
                <button
                  onClick={() => {
                    window.location.hash = '#portfolio';
                  }}
                  className="font-semibold text-[#475569] hover:text-[#0284C7] transition-colors cursor-pointer"
                >
                  Portafolio
                </button>
                <ChevronRight className="h-3.5 w-3.5 text-[#94A3B8]" />
                <span className="font-bold text-[#0F172A] truncate max-w-[160px] sm:max-w-[240px]">
                  {activeBuilding.name}
                </span>
              </>
            ) : isLicenses ? (
              <span className="font-bold text-[#0F172A]">Consola de Licencias SaaS</span>
            ) : (
              <span className="font-bold text-[#0F172A]">Portafolio Multiedificio</span>
            )}
          </nav>
        </div>

        {/* Right Controls: Building Switcher, Currency / Tasa BCV, Language */}
        <div className="flex items-center gap-2.5 sm:gap-3">
          {/* Active Building Quick Selector (Superadmin) */}
          {admin?.role === 'SUPERADMIN' && (
            <div className="relative hidden md:flex items-center">
              <select
                value={activeBuildingId || 'all'}
                onChange={handleBuildingChange}
                className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#0F172A] hover:bg-[#F1F5F9] focus:border-[#0284C7] focus:outline-none cursor-pointer"
                aria-label={t('nav.switchBuilding')}
              >
                <option value="all">{t('nav.allBuildings')} ({buildings.length})</option>
                {buildings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.name} ({b.license_status})
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Currency & Tasa BCV Selector */}
          <div className="flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-2.5 py-1.5 shadow-sm">
            <DollarSign className="h-4 w-4 text-[#0284C7]" />
            <select
              value={activeCurrency}
              onChange={handleCurrencyChange}
              className="bg-transparent text-xs font-bold text-[#0F172A] focus:outline-none cursor-pointer"
              aria-label={t('currency.label')}
            >
              <option value="USD">USD ($)</option>
              <option value="VES">Bs. Tasa BCV</option>
              <option value="EUR">EUR (€)</option>
              <option value="COP">COP ($)</option>
            </select>

            {/* Visual Rate Indicator */}
            {activeCurrency === 'VES' && rates.VES && (
              <span className="hidden lg:inline-flex items-center rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[10px] font-mono font-bold text-[#475569]">
                1$ = {rates.VES.toFixed(2)} Bs
              </span>
            )}
            {activeCurrency === 'EUR' && rates.EUR && (
              <span className="hidden lg:inline-flex items-center rounded bg-[#F1F5F9] px-1.5 py-0.5 text-[10px] font-mono font-bold text-[#475569]">
                1$ = {rates.EUR.toFixed(4)} €
              </span>
            )}
          </div>

          {/* Language Switcher */}
          <div className="flex items-center gap-1 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] p-1 shadow-sm">
            <Globe className="h-3.5 w-3.5 text-[#64748B] ml-1 hidden sm:block" />
            <button
              onClick={() => handleLanguageChange('es')}
              className={`rounded-lg px-2 py-0.5 text-xs font-bold transition-colors cursor-pointer ${
                i18n.language?.startsWith('es')
                  ? 'bg-[#0284C7] text-white shadow-sm'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              ES
            </button>
            <button
              onClick={() => handleLanguageChange('en')}
              className={`rounded-lg px-2 py-0.5 text-xs font-bold transition-colors cursor-pointer ${
                i18n.language?.startsWith('en')
                  ? 'bg-[#0284C7] text-white shadow-sm'
                  : 'text-[#64748B] hover:text-[#0F172A]'
              }`}
            >
              EN
            </button>
          </div>

          {/* HTTP 402 Tester (for Superadmin) */}
          {admin?.role === 'SUPERADMIN' && (
            <button
              onClick={() => {
                const susp = buildings.find((b) => b.license_status === 'SUSPENDED');
                if (susp) {
                  triggerTest402(susp.id);
                } else if (buildings.length > 0) {
                  triggerTest402(buildings[0].id);
                }
              }}
              className="hidden xl:inline-flex items-center gap-1.5 rounded-xl border border-[#B91C1C]/30 bg-[#FEE2E2] hover:bg-[#FEE2E2]/80 text-[#B91C1C] text-xs font-semibold px-2.5 py-1.5 transition-all cursor-pointer whitespace-nowrap"
              title="Auditoría HTTP 402 Payment Required"
            >
              <AlertOctagon className="h-3.5 w-3.5" />
              <span>Test 402</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
