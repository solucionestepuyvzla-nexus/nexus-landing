import React from 'react';
import { useTranslation } from 'react-i18next';
import { AlertOctagon, ExternalLink, ShieldAlert, X } from 'lucide-react';
import { useTenant } from '../contexts/TenantContext';

export const LicenseBlockedModal: React.FC = () => {
  const { t } = useTranslation();
  const { isLicenseBlocked, blockedDetails, closeBlockedModal } = useTenant();

  if (!isLicenseBlocked || !blockedDetails) {
    return null;
  }

  const handleRenewPayment = () => {
    // In production, redirects to Stripe / Checkout / Pagomóvil SaaS gateway
    if (blockedDetails.renewal_url) {
      window.open(blockedDetails.renewal_url, '_blank');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-md p-4">
      <div className="relative w-full max-w-lg rounded-2xl border-2 border-red-500 bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        <button
          onClick={closeBlockedModal}
          className="absolute top-4 right-4 rounded-lg p-2 text-[#64748B] hover:bg-[#F1F5F9] hover:text-[#0F172A] transition-colors"
          aria-label={t('common.cancel')}
        >
          <X className="h-5 w-5" />
        </button>

        <div className="flex items-center gap-3 text-[#B91C1C] mb-4">
          <div className="rounded-xl bg-[#FEE2E2] border border-[#FECACA] p-3">
            <AlertOctagon className="h-8 w-8 text-[#B91C1C]" />
          </div>
          <div>
            <span className="text-xs font-mono font-semibold tracking-wider text-[#B91C1C] uppercase bg-[#FEE2E2] px-2 py-0.5 rounded border border-[#FECACA]">
              HTTP 402 PAYMENT REQUIRED
            </span>
            <h2 className="text-xl font-bold text-[#0F172A] mt-1">
              {t('licenses.blockedTitle')}
            </h2>
          </div>
        </div>

        <div className="rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] p-4 mb-5 space-y-2 text-sm">
          <div className="flex justify-between items-center text-[#475569]">
            <span className="text-[#64748B]">Condominio:</span>
            <span className="font-semibold text-[#0F172A]">{blockedDetails.building_name || 'Edificio'}</span>
          </div>
          <div className="flex justify-between items-center text-[#475569]">
            <span className="text-[#64748B]">Estado de Licencia:</span>
            <span className="font-semibold text-[#B91C1C] uppercase tracking-wide">
              {blockedDetails.license_status || 'SUSPENDED'}
            </span>
          </div>
          {blockedDetails.license_expires_at && (
            <div className="flex justify-between items-center text-[#475569]">
              <span className="text-[#64748B]">{t('licenses.expiresOn')}:</span>
              <span className="font-mono text-[#0F172A]">
                {new Date(blockedDetails.license_expires_at).toLocaleDateString()}
              </span>
            </div>
          )}
          <div className="pt-2 border-t border-[#E2E8F0] text-[#475569] text-xs leading-relaxed">
            {blockedDetails.detail}
          </div>
        </div>

        <div className="space-y-3">
          <button
            onClick={handleRenewPayment}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-red-600 to-rose-600 hover:from-red-500 hover:to-rose-500 text-white font-semibold py-3 px-4 shadow-md transition-all cursor-pointer"
          >
            <span>{t('licenses.blockedAction')}</span>
            <ExternalLink className="h-4 w-4" />
          </button>

          <div className="flex gap-2">
            <button
              onClick={closeBlockedModal}
              className="flex-1 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F1F5F9] text-[#475569] text-sm font-medium py-2.5 px-3 transition-colors cursor-pointer"
            >
              {t('licenses.blockedClose')}
            </button>
            <a
              href="mailto:soporte@tepuynexus.ai?subject=Reactivacion%20de%20Licencia%20Condominio"
              className="flex items-center justify-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F1F5F9] text-[#475569] text-sm font-medium py-2.5 px-4 transition-colors"
            >
              <ShieldAlert className="h-4 w-4 text-[#0284C7]" />
              <span>{t('licenses.blockedContact')}</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

