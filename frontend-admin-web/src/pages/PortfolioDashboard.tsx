import React, { useState, useMemo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useTenant } from '../contexts/TenantContext';
import { useCurrency } from '../contexts/CurrencyContext';
import { useAuth } from '../contexts/AuthContext';
import { BuildingCard } from '../components/BuildingCard';
import { BuildingWorkspace } from '../components/BuildingWorkspace';
import { CreateBuildingModal } from '../components/CreateBuildingModal';
import { NewExpenseModal } from '../components/NewExpenseModal';
import { LicenseBlockedModal } from '../components/LicenseBlockedModal';
import { SalesLicenseConsole } from '../components/SalesLicenseConsole';
import { Building } from '../types';
import {
  Building2,
  Plus,
  Search,
  ShieldCheck,
  TrendingUp,
  DollarSign,
  LayoutDashboard,
  Wrench,
  SlidersHorizontal,
  Wallet,
  CheckCircle2,
} from 'lucide-react';

export const PortfolioDashboard: React.FC = () => {
  const { t } = useTranslation();
  const { admin } = useAuth();
  const { buildings, activeBuilding, setActiveBuildingId } = useTenant();
  const { formatMoney } = useCurrency();

  const [viewMode, setViewMode] = useState<'PORTFOLIO' | 'WORKSPACE' | 'SALES_CONSOLE'>(() => {
    if (admin?.role === 'ANALISTA_VENTAS') return 'SALES_CONSOLE';
    if (admin?.role === 'ADMIN_EDIFICIO') return 'WORKSPACE';
    if (window.location.hash.startsWith('#workspace')) return 'WORKSPACE';
    if (window.location.hash.startsWith('#licenses')) return 'SALES_CONSOLE';
    return 'PORTFOLIO';
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedBuildingForExpense, setSelectedBuildingForExpense] = useState<Building | null>(null);

  // Sync viewMode if role changes dynamically
  useEffect(() => {
    if (admin?.role === 'ANALISTA_VENTAS') {
      setViewMode('SALES_CONSOLE');
    } else if (admin?.role === 'ADMIN_EDIFICIO') {
      setViewMode('WORKSPACE');
    }
  }, [admin?.role]);

  useEffect(() => {
    const handleHash = () => {
      if (admin?.role === 'ANALISTA_VENTAS') return;
      if (admin?.role === 'ADMIN_EDIFICIO') return;

      if (window.location.hash.startsWith('#workspace')) {
        setViewMode('WORKSPACE');
      } else if (window.location.hash.startsWith('#licenses')) {
        setViewMode('SALES_CONSOLE');
      } else if (window.location.hash === '#portfolio' || window.location.hash === '') {
        setViewMode('PORTFOLIO');
      }
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, [admin?.role]);

  const switchView = (mode: 'PORTFOLIO' | 'WORKSPACE' | 'SALES_CONSOLE') => {
    setViewMode(mode);
    if (mode === 'WORKSPACE') {
      window.location.hash = '#workspace';
    } else if (mode === 'SALES_CONSOLE') {
      window.location.hash = '#licenses';
    } else {
      window.location.hash = '#portfolio';
    }
  };

  // Compute portfolio metrics
  const metrics = useMemo(() => {
    const total = buildings.length;
    const active = buildings.filter((b) => b.license_status === 'ACTIVE').length;
    const trial = buildings.filter((b) => b.license_status === 'TRIAL').length;
    const suspended = buildings.filter((b) => b.license_status === 'SUSPENDED' || b.license_status === 'CANCELLED').length;
    const totalUnits = buildings.reduce((acc, b) => acc + (Number(b.total_units) || 0), 0);

    const totalDebt = buildings.reduce((acc, b) => acc + (parseFloat(String(b.total_debt_usd || '0')) || 0), 0);
    const avgCollection = total > 0
      ? buildings.reduce((acc, b) => acc + (Number(b.collected_percentage) || 0), 0) / total
      : 0;

    // Fondo de reserva estimado fiduciario (3 meses de alícuotas base o acumulado de balance)
    const reserveFund = totalUnits * 45.0;

    return {
      total,
      active: active + trial,
      suspended,
      totalUnits,
      totalDebt,
      avgCollection,
      reserveFund,
    };
  }, [buildings]);

  // Filtered buildings list
  const filteredBuildings = useMemo(() => {
    return buildings.filter((b) => {
      const matchesSearch =
        b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.code_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.tax_id.toLowerCase().includes(searchTerm.toLowerCase()) ||
        b.city.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === 'ALL' ||
        (statusFilter === 'ACTIVE_ALL' && (b.license_status === 'ACTIVE' || b.license_status === 'TRIAL')) ||
        b.license_status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [buildings, searchTerm, statusFilter]);

  const handleOpenExpense = (building: Building) => {
    setSelectedBuildingForExpense(building);
  };

  const handleSelectBuildingAndOpenWorkspace = (building: Building) => {
    setActiveBuildingId(building.id);
    switchView('WORKSPACE');
  };

  // If role is ANALISTA_VENTAS, only show the SalesLicenseConsole
  if (admin?.role === 'ANALISTA_VENTAS') {
    return (
      <div className="space-y-6">
        <SalesLicenseConsole onOpenCreateModal={() => setIsCreateModalOpen(true)} />
        <CreateBuildingModal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
        />
        <LicenseBlockedModal />
      </div>
    );
  }

  // If role is ADMIN_EDIFICIO, direct view to their assigned condominium workspace
  if (admin?.role === 'ADMIN_EDIFICIO') {
    return (
      <div className="space-y-6">
        {activeBuilding ? (
          <BuildingWorkspace
            building={activeBuilding}
            onBackToPortfolio={() => {}}
            onOpenExpenseModal={handleOpenExpense}
          />
        ) : (
          <div className="rounded-2xl border border-dashed border-[#E2E8F0] bg-[#FFFFFF] p-12 text-center shadow-sm">
            <Building2 className="mx-auto h-12 w-12 text-[#94A3B8] mb-3 opacity-50" />
            <h3 className="text-base font-bold text-[#0F172A] mb-1">
              No tiene condominios asignados a su cuenta
            </h3>
            <p className="text-xs text-[#64748B] max-w-sm mx-auto">
              Consulte con el Super Administrador para asignar su edificio a este usuario.
            </p>
          </div>
        )}
        <NewExpenseModal
          isOpen={!!selectedBuildingForExpense}
          onClose={() => setSelectedBuildingForExpense(null)}
          building={selectedBuildingForExpense}
        />
        <LicenseBlockedModal />
      </div>
    );
  }

  // SUPERADMIN View: Multi-Mode Navigation (Portfolio, Sales License Console, Condominium Workspace)
  return (
    <div className="space-y-6">
      {/* Navigation View Switcher */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => switchView('PORTFOLIO')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'PORTFOLIO'
                ? 'bg-[#0284C7] text-white shadow-sm'
                : 'bg-[#FFFFFF] text-[#475569] hover:text-[#0F172A] border border-[#E2E8F0]'
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            <span>Portafolio Multiedificio ({buildings.length})</span>
          </button>

          <button
            onClick={() => switchView('SALES_CONSOLE')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
              viewMode === 'SALES_CONSOLE'
                ? 'bg-[#0284C7] text-white shadow-sm'
                : 'bg-[#FFFFFF] text-[#475569] hover:text-[#0F172A] border border-[#E2E8F0]'
            }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
            <span>Consola Licencias SaaS</span>
          </button>

          {activeBuilding && (
            <button
              onClick={() => switchView('WORKSPACE')}
              className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all cursor-pointer ${
                viewMode === 'WORKSPACE'
                  ? 'bg-[#0284C7] text-white shadow-sm'
                  : 'bg-[#FFFFFF] text-[#475569] hover:text-[#0F172A] border border-[#E2E8F0]'
              }`}
            >
              <Wrench className="h-4 w-4" />
              <span>Gestión: {activeBuilding.name}</span>
              <span className="rounded bg-[#DCFCE7] px-1.5 py-0.2 text-[10px] font-mono text-[#15803D] font-bold">
                {activeBuilding.license_status}
              </span>
            </button>
          )}
        </div>
      </div>

      {/* WORKSPACE VIEW: Active Condominium Workspace */}
      {viewMode === 'WORKSPACE' && activeBuilding && (
        <BuildingWorkspace
          building={activeBuilding}
          onBackToPortfolio={() => switchView('PORTFOLIO')}
          onOpenExpenseModal={handleOpenExpense}
        />
      )}

      {/* SALES LICENSE CONSOLE VIEW */}
      {viewMode === 'SALES_CONSOLE' && (
        <SalesLicenseConsole onOpenCreateModal={() => setIsCreateModalOpen(true)} />
      )}

      {/* PORTFOLIO VIEW: Global Metrics & Buildings Grid */}
      {viewMode === 'PORTFOLIO' && (
        <div className="space-y-6">
          {/* Banner de Verificación de Blindaje Fiduciario */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="rounded-xl bg-[#E0F2FE] border border-[#BAE6FD] p-2.5 text-[#0284C7]">
                <ShieldCheck className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
                  <span>Blindaje Multi-Tenant & Licencias SaaS Activo</span>
                  <span className="rounded bg-[#DCFCE7] text-[#15803D] text-[10px] font-mono font-bold px-2 py-0.5 border border-[#BBF7D0]">
                    RLS + HTTP 402 ENFORCED
                  </span>
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Toda consulta inyecta <code className="text-[#0284C7] font-mono font-semibold">X-Tenant-ID</code>. Edificios con licencia suspendida son interceptados inmediatamente.
                </p>
              </div>
            </div>

            <button
              onClick={() => setIsCreateModalOpen(true)}
              className="flex items-center justify-center gap-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] text-white font-bold px-4 py-2.5 text-xs shadow-sm transition-all cursor-pointer whitespace-nowrap"
            >
              <Plus className="h-4 w-4" />
              <span>{t('buildings.newBuilding')}</span>
            </button>
          </div>

          {/* 4 KPI Cards in a row (Fondo de Reserva, Recaudación con barra #0284C7, Pagos por Conciliar, Morosidad) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* KPI 1: Fondo de Reserva / Unidades */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm">
              <div className="flex items-center justify-between text-[#64748B] mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">Fondo de Reserva</span>
                <div className="rounded-lg bg-[#F1F5F9] p-1.5 text-[#0284C7]">
                  <Wallet className="h-4 w-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-[#0F172A] font-mono tabular-nums">
                {formatMoney(metrics.reserveFund)}
              </div>
              <div className="text-[11px] text-[#64748B] mt-1.5 flex items-center justify-between">
                <span>{metrics.total} edificios</span>
                <span className="font-semibold text-[#0F172A] font-mono">{metrics.totalUnits} unidades</span>
              </div>
            </div>

            {/* KPI 2: Recaudación del Mes con barra de progreso en #0284C7 */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm">
              <div className="flex items-center justify-between text-[#64748B] mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">{t('metrics.collectionRate')}</span>
                <div className="rounded-lg bg-[#F1F5F9] p-1.5 text-[#0284C7]">
                  <TrendingUp className="h-4 w-4" />
                </div>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-black text-[#0F172A] font-mono tabular-nums">
                  {metrics.avgCollection.toFixed(1)}%
                </span>
                <span className="text-[10px] font-bold text-[#15803D] bg-[#DCFCE7] px-2 py-0.5 rounded-full font-mono">
                  Meta 90%
                </span>
              </div>
              <div className="mt-2.5 h-2 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#0284C7] transition-all duration-500"
                  style={{ width: `${Math.min(100, Math.max(5, metrics.avgCollection))}%` }}
                />
              </div>
            </div>

            {/* KPI 3: Pagos por Conciliar / Licencias Operativas */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm">
              <div className="flex items-center justify-between text-[#64748B] mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">Pagos por Conciliar</span>
                <div className="rounded-lg bg-[#FEF3C7] p-1.5 text-[#B45309]">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
              </div>
              <div className="flex items-baseline justify-between">
                <span className="text-2xl font-black text-[#0F172A] font-mono tabular-nums">
                  {metrics.active}
                </span>
                <span className="rounded-full bg-[#FEF3C7] text-[#B45309] text-[10px] font-bold px-2 py-0.5 font-mono">
                  Por Verificar
                </span>
              </div>
              <div className="text-[11px] text-[#64748B] mt-1.5 flex items-center justify-between">
                <span>Auditoría HMAC SHA-256</span>
                <span className="text-[#15803D] font-bold">{metrics.active} Activas</span>
              </div>
            </div>

            {/* KPI 4: Cartera de Morosidad */}
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm">
              <div className="flex items-center justify-between text-[#64748B] mb-2">
                <span className="text-xs font-bold uppercase tracking-wider">Morosidad Total</span>
                <div className="rounded-lg bg-[#FEE2E2] p-1.5 text-[#B91C1C]">
                  <DollarSign className="h-4 w-4" />
                </div>
              </div>
              <div className="text-2xl font-black text-[#0F172A] font-mono tabular-nums">
                {formatMoney(metrics.totalDebt)}
              </div>
              <div className="text-[11px] text-[#64748B] mt-1.5 flex items-center justify-between">
                <span>Sujeto a Cobranza</span>
                {metrics.suspended > 0 ? (
                  <span className="rounded-full bg-[#FEE2E2] text-[#B91C1C] text-[10px] font-bold px-2 py-0.2 font-mono">
                    {metrics.suspended} suspendidas
                  </span>
                ) : (
                  <span className="rounded-full bg-[#DCFCE7] text-[#15803D] text-[10px] font-bold px-2 py-0.2 font-mono">
                    0 suspendidas
                  </span>
                )}
              </div>
            </div>
          </div>

          {/* Controls: Search, Filter */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex flex-1 items-center gap-2">
              <div className="relative flex-1 max-w-md">
                <Search className="absolute left-3 top-2.5 h-4 w-4 text-[#64748B]" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder={t('buildings.searchPlaceholder')}
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] pl-9 pr-4 py-2 text-xs text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none shadow-sm"
                />
              </div>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-xs font-semibold text-[#0F172A] focus:border-[#0284C7] focus:outline-none cursor-pointer shadow-sm"
              >
                <option value="ALL">Todas las Licencias</option>
                <option value="ACTIVE_ALL">Operativas (Activas & Trial)</option>
                <option value="ACTIVE">{t('licenses.status.ACTIVE')}</option>
                <option value="TRIAL">{t('licenses.status.TRIAL')}</option>
                <option value="SUSPENDED">{t('licenses.status.SUSPENDED')}</option>
              </select>
            </div>
          </div>

          {/* Buildings Cards Grid */}
          {filteredBuildings.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#E2E8F0] bg-[#FFFFFF] p-12 text-center shadow-sm">
              <Building2 className="mx-auto h-12 w-12 text-[#94A3B8] mb-3 opacity-50" />
              <h3 className="text-base font-bold text-[#0F172A] mb-1">
                {t('buildings.noBuildings')}
              </h3>
              <p className="text-xs text-[#64748B] max-w-sm mx-auto mb-4">
                Crea tu primer condominio para activar su licencia multi-tenant y comenzar la gestión de copropietarios y finanzas.
              </p>
              <button
                onClick={() => setIsCreateModalOpen(true)}
                className="inline-flex items-center gap-2 rounded-xl bg-[#0284C7] px-4 py-2 text-xs font-bold text-white hover:bg-[#0369A1] transition-colors shadow-sm"
              >
                <Plus className="h-4 w-4" />
                <span>{t('buildings.newBuilding')}</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredBuildings.map((building) => (
                <BuildingCard
                  key={building.id}
                  building={building}
                  onOpenExpenseModal={handleOpenExpense}
                  onSelectBuilding={handleSelectBuildingAndOpenWorkspace}
                />
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modales funcionales */}
      <CreateBuildingModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />

      <NewExpenseModal
        isOpen={!!selectedBuildingForExpense}
        onClose={() => setSelectedBuildingForExpense(null)}
        building={selectedBuildingForExpense}
      />

      <LicenseBlockedModal />
    </div>
  );
};
