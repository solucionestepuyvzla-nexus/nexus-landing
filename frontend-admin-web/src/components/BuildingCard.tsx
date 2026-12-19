import React from 'react';
import { useTranslation } from 'react-i18next';
import { Building, LicenseStatus } from '../types';
import { useCurrency } from '../contexts/CurrencyContext';
import { useTenant } from '../contexts/TenantContext';
import { Building2, ShieldCheck, AlertTriangle, XCircle, Clock, MapPin, Users, ArrowUpRight, Zap } from 'lucide-react';

interface BuildingCardProps {
  building: Building;
  onOpenExpenseModal: (building: Building) => void;
  onSelectBuilding?: (building: Building) => void;
}

export const BuildingCard: React.FC<BuildingCardProps> = ({ building, onOpenExpenseModal, onSelectBuilding }) => {
  const { t } = useTranslation();
  const { formatMoney } = useCurrency();
  const { activeBuildingId, setActiveBuildingId, triggerTest402 } = useTenant();

  const isCurrentActive = activeBuildingId === building.id;
  const isSuspended = building.license_status === 'SUSPENDED' || building.license_status === 'CANCELLED';

  const getStatusBadge = (status: LicenseStatus) => {
    switch (status) {
      case 'ACTIVE':
        return {
          icon: <ShieldCheck className="h-3.5 w-3.5" />,
          label: t('licenses.status.ACTIVE'),
          className: 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]',
        };
      case 'TRIAL':
        return {
          icon: <Clock className="h-3.5 w-3.5" />,
          label: t('licenses.status.TRIAL'),
          className: 'bg-[#E0F2FE] text-[#0284C7] border-[#BAE6FD]',
        };
      case 'GRACE_PERIOD':
        return {
          icon: <AlertTriangle className="h-3.5 w-3.5" />,
          label: t('licenses.status.GRACE_PERIOD'),
          className: 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]',
        };
      case 'SUSPENDED':
      case 'CANCELLED':
      default:
        return {
          icon: <XCircle className="h-3.5 w-3.5" />,
          label: t(`licenses.status.${status}`),
          className: 'bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]',
        };
    }
  };

  const badge = getStatusBadge(building.license_status);
  const collectionRate = building.collected_percentage ?? 85.0;

  const handleSelectBuilding = () => {
    if (isSuspended) {
      triggerTest402(building.id);
      return;
    }
    setActiveBuildingId(building.id);
    if (onSelectBuilding) {
      onSelectBuilding(building);
    }
  };

  return (
    <div
      className={`group relative flex flex-col justify-between rounded-2xl border bg-[#FFFFFF] p-5 shadow-sm transition-all duration-200 hover:shadow-md ${
        isCurrentActive
          ? 'border-[#0284C7] ring-1 ring-[#0284C7]'
          : 'border-[#E2E8F0]'
      }`}
    >
      <div>
        {/* Header: Name, Code & License Badge */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-start gap-3">
            <div
              className={`mt-0.5 rounded-xl p-2.5 ${
                isSuspended
                  ? 'bg-[#FEE2E2] text-[#B91C1C] border border-[#FECACA]'
                  : 'bg-[#F1F5F9] text-[#0284C7] border border-[#E2E8F0]'
              }`}
            >
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-[#0F172A] text-base tracking-tight leading-snug">
                  {building.name}
                </h3>
                {isCurrentActive && (
                  <span className="rounded-md bg-[#E0F2FE] border border-[#BAE6FD] px-1.5 py-0.5 text-[10px] font-mono font-bold text-[#0284C7]">
                    ACTIVO
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 mt-0.5 text-xs text-[#64748B]">
                <span className="font-mono font-semibold text-[#0284C7]">{building.code_id}</span>
                <span>•</span>
                <span>{building.tax_id}</span>
              </div>
            </div>
          </div>

          <div
            className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-bold shadow-sm ${badge.className}`}
          >
            {badge.icon}
            <span>{badge.label}</span>
          </div>
        </div>

        {/* Location & License Expiry */}
        <div className="flex items-center justify-between text-xs text-[#64748B] pb-3 border-b border-[#E2E8F0] mb-3">
          <div className="flex items-center gap-1 truncate max-w-[200px]">
            <MapPin className="h-3.5 w-3.5 text-[#64748B] flex-shrink-0" />
            <span className="truncate">{building.city}, {building.country_code}</span>
          </div>
          <div className="text-[11px] font-mono text-[#64748B]">
            {t('licenses.expiresOn')}: {new Date(building.license_expires_at).toLocaleDateString()}
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-2 gap-2.5 mb-4">
          {/* Units / Quota */}
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-2.5">
            <div className="flex items-center justify-between text-[11px] text-[#64748B]">
              <span className="flex items-center gap-1">
                <Users className="h-3 w-3 text-[#0284C7]" />
                Unidades
              </span>
              <span className="font-mono font-semibold text-[#0F172A]">{building.total_units}/{building.max_allowed_units}</span>
            </div>
            <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
              <div
                className="h-full rounded-full bg-[#0284C7]"
                style={{ width: `${Math.min(100, (building.total_units / building.max_allowed_units) * 100)}%` }}
              />
            </div>
          </div>

          {/* Collection Rate */}
          <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-2.5">
            <div className="flex items-center justify-between text-[11px] text-[#64748B]">
              <span>{t('buildings.collectionProgress')}</span>
              <span className={`font-mono font-bold ${collectionRate >= 80 ? 'text-[#15803D]' : 'text-[#B45309]'}`}>
                {collectionRate.toFixed(1)}%
              </span>
            </div>
            <div className="mt-1.5 h-1.5 w-full rounded-full bg-[#E2E8F0] overflow-hidden">
              <div
                className={`h-full rounded-full ${collectionRate >= 80 ? 'bg-[#15803D]' : 'bg-[#B45309]'}`}
                style={{ width: `${Math.min(100, collectionRate)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Financial Recalculation in Visual Currency */}
        <div className="flex items-center justify-between rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2 mb-4 text-xs">
          <span className="text-[#64748B]">{t('buildings.debt')}:</span>
          <span className="font-mono font-bold text-[#0F172A] tabular-nums">
            {formatMoney(building.total_debt_usd || '0.00')}
          </span>
        </div>
      </div>

      {/* Action Footer */}
      <div className="flex items-center gap-2 pt-2 border-t border-[#E2E8F0]">
        <button
          onClick={handleSelectBuilding}
          className={`flex-1 flex items-center justify-center gap-1.5 rounded-xl py-2 px-3 text-xs font-bold transition-all cursor-pointer ${
            isSuspended
              ? 'bg-[#FEE2E2] hover:bg-[#FEE2E2]/80 text-[#B91C1C] border border-[#FECACA]'
              : isCurrentActive
              ? 'bg-[#0284C7] hover:bg-[#0369A1] text-white shadow-sm'
              : 'bg-[#F8FAFC] hover:bg-[#F1F5F9] text-[#0F172A] border border-[#E2E8F0]'
          }`}
        >
          {isSuspended ? (
            <>
              <XCircle className="h-3.5 w-3.5 text-[#B91C1C]" />
              <span>Licencia Suspendida (402)</span>
            </>
          ) : (
            <>
              <span>{isCurrentActive ? 'Condominio Seleccionado' : t('buildings.enterBuilding')}</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </>
          )}
        </button>

        {!isSuspended && (
          <button
            onClick={() => onOpenExpenseModal(building)}
            className="rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] hover:bg-[#F1F5F9] p-2 text-[#0284C7] transition-colors cursor-pointer shadow-sm"
            title={t('expenses.newExpense')}
            aria-label={t('expenses.newExpense')}
          >
            <Zap className="h-4 w-4" />
          </button>
        )}
      </div>
    </div>
  );
};
