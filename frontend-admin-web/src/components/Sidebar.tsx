import React from 'react';
import { useTranslation } from 'react-i18next';
import {
  Building2,
  LayoutDashboard,
  Wrench,
  SlidersHorizontal,
  Globe,
  LogOut,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useTenant } from '../contexts/TenantContext';

interface SidebarProps {
  currentHash?: string;
  isMobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isMobileOpen, onCloseMobile }) => {
  const { t } = useTranslation();
  const { admin, logout, switchRole } = useAuth();
  const { buildings, activeBuilding } = useTenant();

  const hash = window.location.hash || '#portfolio';

  const isPortfolioActive = hash === '#portfolio' || hash === '' || hash === '#';
  const isWorkspaceActive = hash.startsWith('#workspace');
  const isLicensesActive = hash.startsWith('#licenses');

  const navigateTo = (newHash: string) => {
    window.location.hash = newHash;
    if (onCloseMobile) {
      onCloseMobile();
    }
  };

  const handleRoleSwitch = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newRole = e.target.value as 'SUPERADMIN' | 'ANALISTA_VENTAS' | 'ADMIN_EDIFICIO';
    if (newRole && newRole !== admin?.role) {
      switchRole(newRole);
    }
  };

  return (
    <>
      {/* Mobile Backdrop Overlay */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 z-40 bg-black/60 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 flex w-64 flex-col bg-[#0B1622] text-[#F8FAFC] border-r border-[#1E2E42] transition-transform duration-300 ease-in-out lg:static lg:translate-x-0 ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="flex items-center gap-3 px-5 py-5 border-b border-[#1E2E42]">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#00A8E8]/15 border border-[#00A8E8]/30 text-[#00A8E8] shadow-md shadow-[#00A8E8]/20">
            <Building2 className="h-6 w-6" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-sm font-black tracking-tight text-[#F8FAFC] font-mono truncate">
                TEPUY CONDO
              </span>
              <span className="text-xs font-black text-[#00A8E8] font-mono">
                NEXUS
              </span>
            </div>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="rounded bg-[#00A8E8]/15 border border-[#00A8E8]/30 px-1.5 py-0.2 text-[9px] font-bold text-[#00A8E8] tracking-wider uppercase font-mono">
                SaaS Multi-Tenant
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 space-y-1.5 px-3 py-4 overflow-y-auto">
          {/* Section Label */}
          <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-[#64748B] font-mono">
            {t('nav.title', 'Navegación')}
          </div>

          {/* Portafolio Multiedificio */}
          {admin?.role !== 'ANALISTA_VENTAS' && (
            <button
              onClick={() => navigateTo('#portfolio')}
              className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                isPortfolioActive
                  ? 'bg-[#00A8E8]/15 text-[#00A8E8] border-l-4 border-[#00A8E8] shadow-sm'
                  : 'text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC]'
              }`}
            >
              <LayoutDashboard className={`h-4 w-4 ${isPortfolioActive ? 'text-[#00A8E8]' : 'text-[#64748B]'}`} />
              <span className="flex-1 text-left truncate">
                Portafolio Multiedificio
              </span>
              {buildings.length > 0 && (
                <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-mono text-[#94A3B8]">
                  {buildings.length}
                </span>
              )}
            </button>
          )}

          {/* Gestión del Condominio Activo */}
          {(activeBuilding || admin?.role === 'ADMIN_EDIFICIO') && (
            <button
              onClick={() => navigateTo('#workspace')}
              className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                isWorkspaceActive
                  ? 'bg-[#00A8E8]/15 text-[#00A8E8] border-l-4 border-[#00A8E8] shadow-sm'
                  : 'text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC]'
              }`}
            >
              <Wrench className={`h-4 w-4 ${isWorkspaceActive ? 'text-[#00A8E8]' : 'text-[#64748B]'}`} />
              <div className="flex-1 text-left min-w-0">
                <span className="block truncate">Gestión Condominio</span>
                {activeBuilding && (
                  <span className="block text-[10px] font-normal text-[#64748B] truncate">
                    {activeBuilding.name}
                  </span>
                )}
              </div>
              <ChevronRight className="h-3 w-3 text-[#64748B]" />
            </button>
          )}

          {/* Consola Licencias SaaS */}
          {(admin?.role === 'SUPERADMIN' || admin?.role === 'ANALISTA_VENTAS') && (
            <button
              onClick={() => navigateTo('#licenses')}
              className={`w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-bold transition-all cursor-pointer ${
                isLicensesActive
                  ? 'bg-[#00A8E8]/15 text-[#00A8E8] border-l-4 border-[#00A8E8] shadow-sm'
                  : 'text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC]'
              }`}
            >
              <SlidersHorizontal className={`h-4 w-4 ${isLicensesActive ? 'text-[#00A8E8]' : 'text-[#64748B]'}`} />
              <span className="flex-1 text-left truncate">
                Consola Licencias SaaS
              </span>
            </button>
          )}

          <div className="pt-4 pb-2">
            <div className="px-3 pb-2 text-[10px] font-bold uppercase tracking-wider text-[#64748B] font-mono border-t border-[#1E2E42] pt-3">
              Vitrina Comercial
            </div>
            <button
              onClick={() => navigateTo('#landing')}
              className="w-full flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs font-semibold text-[#94A3B8] hover:bg-white/5 hover:text-[#F8FAFC] transition-all cursor-pointer"
            >
              <Globe className="h-4 w-4 text-[#00A8E8]" />
              <span className="flex-1 text-left truncate">Vitrina SaaS B2B</span>
              <span className="text-[10px] text-[#00A8E8] font-mono">↗</span>
            </button>
          </div>
        </nav>

        {/* Bottom Profile & Role Bar */}
        <div className="p-3 border-t border-[#1E2E42] bg-[#081018]">
          <div className="rounded-xl border border-[#1E2E42] bg-[#0B1622] p-3">
            <div className="flex items-center justify-between gap-2 mb-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#00A8E8]/15 border border-[#00A8E8]/30 text-[#00A8E8]">
                  <ShieldCheck className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold text-[#F8FAFC] truncate">
                    {admin?.full_name || 'Admin'}
                  </div>
                  <div className="text-[10px] font-mono text-[#00A8E8] truncate font-semibold">
                    {admin?.role === 'SUPERADMIN'
                      ? 'SUPERADMIN'
                      : admin?.role === 'ANALISTA_VENTAS'
                      ? 'VENTAS SAAS'
                      : 'ADMIN CONDO'}
                  </div>
                </div>
              </div>

              <button
                onClick={logout}
                className="rounded-lg p-1.5 text-[#94A3B8] hover:bg-[#B91C1C]/15 hover:text-[#F87171] transition-colors cursor-pointer"
                title={t('nav.logout')}
                aria-label={t('nav.logout')}
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>

            {/* Quick Role Switcher for Audit / Demo */}
            <div className="mt-2 pt-2 border-t border-[#1E2E42]">
              <label className="block text-[9px] font-bold uppercase tracking-wider text-[#64748B] mb-1">
                Conmutar Perfil:
              </label>
              <select
                value={admin?.role || 'SUPERADMIN'}
                onChange={handleRoleSwitch}
                className="w-full rounded-lg border border-[#1E2E42] bg-[#0B1622] px-2 py-1 text-[11px] font-semibold text-[#F8FAFC] focus:border-[#00A8E8] focus:outline-none cursor-pointer"
              >
                <option value="SUPERADMIN">👑 SUPERADMIN</option>
                <option value="ANALISTA_VENTAS">💼 ANALISTA VENTAS</option>
                <option value="ADMIN_EDIFICIO">🏢 ADMIN EDIFICIO</option>
              </select>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
};
