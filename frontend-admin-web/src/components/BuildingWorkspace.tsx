import React, { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import {
  Building,
  PaymentRecord,
  FailureReportItem,
  NoticeCircularItem,
  Unit,
  Expense,
  PaymentStatus,
} from '../types';
import { apiClient } from '../services/apiClient';
import { useCurrency } from '../contexts/CurrencyContext';
import { useAuth } from '../contexts/AuthContext';
import {
  ShieldCheck,
  AlertTriangle,
  FileText,
  DollarSign,
  Building2,
  CheckCircle2,
  XCircle,
  Clock,
  Mic,
  Plus,
  RefreshCw,
  Send,
  Layers,
  ArrowLeft,
  KeyRound,
  Check,
} from 'lucide-react';

interface BuildingWorkspaceProps {
  building: Building;
  onBackToPortfolio: () => void;
  onOpenExpenseModal: (building: Building) => void;
}

type WorkspaceTab = 'PAYMENTS' | 'FAILURES' | 'CIRCULARS' | 'EXPENSES' | 'UNITS';

export const BuildingWorkspace: React.FC<BuildingWorkspaceProps> = ({
  building,
  onBackToPortfolio,
  onOpenExpenseModal,
}) => {
  const { t } = useTranslation();
  const { formatMoney } = useCurrency();
  const { token, isReady } = useAuth();

  const [activeTab, setActiveTab] = useState<WorkspaceTab>(() => {
    const hash = window.location.hash;
    if (hash.includes('tab=FAILURES')) return 'FAILURES';
    if (hash.includes('tab=CIRCULARS')) return 'CIRCULARS';
    if (hash.includes('tab=EXPENSES')) return 'EXPENSES';
    if (hash.includes('tab=UNITS')) return 'UNITS';
    return 'PAYMENTS';
  });

  const switchTab = (tab: WorkspaceTab) => {
    setActiveTab(tab);
    window.location.hash = `#workspace?tab=${tab}`;
  };

  useEffect(() => {
    const handleHash = () => {
      const hash = window.location.hash;
      if (hash.includes('tab=FAILURES')) setActiveTab('FAILURES');
      else if (hash.includes('tab=CIRCULARS')) setActiveTab('CIRCULARS');
      else if (hash.includes('tab=EXPENSES')) setActiveTab('EXPENSES');
      else if (hash.includes('tab=UNITS')) setActiveTab('UNITS');
      else if (hash.startsWith('#workspace')) setActiveTab('PAYMENTS');
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Operational Data States
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [failures, setFailures] = useState<FailureReportItem[]>([]);
  const [circulars, setCirculars] = useState<NoticeCircularItem[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [units, setUnits] = useState<Unit[]>([]);

  // Circular Form State
  const [isPublishingNotice, setIsPublishingNotice] = useState(false);
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeContent, setNoticeContent] = useState('');
  const [noticeIsUrgent, setNoticeIsUrgent] = useState(false);
  const [noticeSuccessMessage, setNoticeSuccessMessage] = useState(false);

  // Ensure active tenant ID is synced with current building
  useEffect(() => {
    if (building?.id) {
      localStorage.setItem('nexus_active_tenant_id', building.id);
    }
  }, [building?.id]);

  // Load active tab data
  const loadWorkspaceData = useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    setErrorMessage(null);
    try {
      if (activeTab === 'PAYMENTS') {
        const res = await apiClient.get<PaymentRecord[]>('/admin/payments');
        setPayments(res.data);
      } else if (activeTab === 'FAILURES') {
        const res = await apiClient.get<FailureReportItem[]>('/admin/failure-reports');
        setFailures(res.data);
      } else if (activeTab === 'CIRCULARS') {
        const res = await apiClient.get<NoticeCircularItem[]>('/admin/circulars');
        setCirculars(res.data);
      } else if (activeTab === 'EXPENSES') {
        const res = await apiClient.get<Expense[]>('/admin/expenses');
        setExpenses(res.data);
      } else if (activeTab === 'UNITS') {
        const res = await apiClient.get<Unit[]>('/admin/units');
        setUnits(res.data);
      }
    } catch {
      setErrorMessage(t('common.error'));
    } finally {
      setIsLoading(false);
    }
  }, [activeTab, building.id, token, t]);

  useEffect(() => {
    if (isReady && token) {
      loadWorkspaceData();
    }
  }, [isReady, token, loadWorkspaceData]);

  // Payment Verification Handler
  const handleVerifyPayment = async (paymentId: string, newStatus: PaymentStatus) => {
    try {
      const res = await apiClient.patch<PaymentRecord>(`/admin/payments/${paymentId}/verify`, {
        new_status: newStatus,
      });
      setPayments((prev) =>
        prev.map((p) => (p.id === paymentId ? res.data : p))
      );
    } catch {
      alert(t('common.error'));
    }
  };

  // Failure Report Resolve Toggle
  const handleToggleResolveFailure = async (reportId: string, currentStatus: boolean) => {
    try {
      const res = await apiClient.patch<FailureReportItem>(
        `/admin/failure-reports/${reportId}/resolve?is_resolved=${!currentStatus}`
      );
      setFailures((prev) =>
        prev.map((f) => (f.id === reportId ? res.data : f))
      );
    } catch {
      alert(t('common.error'));
    }
  };

  // Publish New Circular Handler
  const handleCreateCircular = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noticeTitle.trim() || !noticeContent.trim()) return;

    setIsPublishingNotice(true);
    try {
      const res = await apiClient.post<NoticeCircularItem>('/admin/circulars', {
        title: noticeTitle.trim(),
        content: noticeContent.trim(),
        is_urgent: noticeIsUrgent,
      });
      setCirculars((prev) => [res.data, ...prev]);
      setNoticeTitle('');
      setNoticeContent('');
      setNoticeIsUrgent(false);
      setNoticeSuccessMessage(true);
      setTimeout(() => setNoticeSuccessMessage(false), 4000);
    } catch {
      alert(t('common.error'));
    } finally {
      setIsPublishingNotice(false);
    }
  };

  const pendingPaymentsCount = payments.filter((p) => p.status === 'PENDING_REVIEW').length;
  const openFailuresCount = failures.filter((f) => !f.is_resolved).length;

  return (
    <div className="space-y-6">
      {/* Top Bar: Back link + Building Executive Headline */}
      <div className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <button
              onClick={onBackToPortfolio}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#64748B] hover:text-[#0284C7] transition-colors mb-2 cursor-pointer"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>{t('workspace.backToPortfolio')}</span>
            </button>
            <div className="flex items-center gap-3">
              <div className="rounded-xl border border-[#E2E8F0] bg-[#F1F5F9] p-2.5 text-[#0284C7]">
                <Building2 className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h1 className="text-xl font-bold tracking-tight text-[#0F172A]">
                    {building.name}
                  </h1>
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[10px] font-mono font-bold uppercase ${
                      building.license_status === 'ACTIVE'
                        ? 'border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D]'
                        : building.license_status === 'TRIAL'
                        ? 'border-[#BAE6FD] bg-[#E0F2FE] text-[#0284C7]'
                        : 'border-[#FECACA] bg-[#FEE2E2] text-[#B91C1C]'
                    }`}
                  >
                    {building.license_status}
                  </span>
                </div>
                <p className="text-xs text-[#64748B] mt-0.5">
                  <span className="font-mono font-semibold text-[#0284C7]">{building.code_id}</span> • {building.tax_id} • {building.address}
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={loadWorkspaceData}
              disabled={isLoading}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-3 py-2 text-xs font-semibold text-[#0F172A] hover:bg-[#F8FAFC] transition-colors cursor-pointer shadow-sm"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin text-[#0284C7]' : 'text-[#64748B]'}`} />
              <span>{t('common.retry')}</span>
            </button>
            <button
              onClick={() => onOpenExpenseModal(building)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-all cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t('expenses.newExpense')}</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation Controls */}
        <div className="mt-5 flex items-center gap-2 overflow-x-auto border-t border-[#E2E8F0] pt-4 text-xs font-semibold">
          <button
            onClick={() => switchTab('PAYMENTS')}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 transition-all cursor-pointer ${
              activeTab === 'PAYMENTS'
                ? 'bg-[#0284C7] text-white shadow-sm'
                : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
            }`}
          >
            <DollarSign className="h-4 w-4" />
            <span>{t('workspace.tabs.payments')}</span>
            {pendingPaymentsCount > 0 && (
              <span className="rounded-full bg-[#FEF3C7] text-[#B45309] border border-[#FDE68A] px-1.5 py-0.2 text-[10px] font-bold font-mono">
                {pendingPaymentsCount}
              </span>
            )}
          </button>

          <button
            onClick={() => switchTab('FAILURES')}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 transition-all cursor-pointer ${
              activeTab === 'FAILURES'
                ? 'bg-[#0284C7] text-white shadow-sm'
                : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
            }`}
          >
            <AlertTriangle className="h-4 w-4" />
            <span>{t('workspace.tabs.failures')}</span>
            {openFailuresCount > 0 && (
              <span className="rounded-full bg-[#FEE2E2] text-[#B91C1C] border border-[#FECACA] px-1.5 py-0.2 text-[10px] font-bold font-mono">
                {openFailuresCount}
              </span>
            )}
          </button>

          <button
            onClick={() => switchTab('CIRCULARS')}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 transition-all cursor-pointer ${
              activeTab === 'CIRCULARS'
                ? 'bg-[#0284C7] text-white shadow-sm'
                : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
            }`}
          >
            <FileText className="h-4 w-4" />
            <span>{t('workspace.tabs.circulars')}</span>
          </button>

          <button
            onClick={() => switchTab('EXPENSES')}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 transition-all cursor-pointer ${
              activeTab === 'EXPENSES'
                ? 'bg-[#0284C7] text-white shadow-sm'
                : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
            }`}
          >
            <Layers className="h-4 w-4" />
            <span>{t('workspace.tabs.expenses')}</span>
          </button>

          <button
            onClick={() => switchTab('UNITS')}
            className={`flex items-center gap-2 rounded-xl px-3.5 py-2 transition-all cursor-pointer ${
              activeTab === 'UNITS'
                ? 'bg-[#0284C7] text-white shadow-sm'
                : 'text-[#475569] hover:bg-[#F1F5F9] hover:text-[#0F172A]'
            }`}
          >
            <Building2 className="h-4 w-4" />
            <span>{t('workspace.tabs.units')}</span>
          </button>
        </div>
      </div>

      {/* Error state */}
      {errorMessage && (
        <div className="rounded-xl border border-[#FECACA] bg-[#FEE2E2] p-4 text-xs font-semibold text-[#B91C1C] flex items-center justify-between">
          <span>{errorMessage}</span>
          <button onClick={loadWorkspaceData} className="underline cursor-pointer">
            {t('common.retry')}
          </button>
        </div>
      )}

      {/* TAB 1: PAYMENTS AUDIT & CONCILIATION */}
      {activeTab === 'PAYMENTS' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                <span>{t('payments.title')}</span>
                <span className="rounded bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-mono text-[#15803D] font-bold border border-[#BBF7D0]">
                  HMAC SHA-256 AUDIT
                </span>
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">{t('payments.subtitle')}</p>
            </div>
            <div className="text-right text-xs text-[#64748B]">
              <span className="font-bold text-[#0F172A] font-mono">{payments.length}</span> pagos registrados
            </div>
          </div>

          {payments.length === 0 && !isLoading ? (
            <div className="rounded-2xl border border-dashed border-[#E2E8F0] bg-[#FFFFFF] p-12 text-center shadow-sm">
              <DollarSign className="mx-auto h-10 w-10 text-[#94A3B8] mb-2 opacity-50" />
              <p className="text-sm font-semibold text-[#0F172A]">{t('payments.empty')}</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E2E8F0] bg-[#F1F5F9] text-[11px] font-bold text-[#475569] uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-3">{t('payments.table.unit')} / ID</th>
                      <th className="px-4 py-3">{t('payments.table.amount')}</th>
                      <th className="px-4 py-3">{t('payments.table.rate')}</th>
                      <th className="px-4 py-3 text-right">{t('payments.table.amountUsd')}</th>
                      <th className="px-4 py-3">{t('payments.table.reference')}</th>
                      <th className="px-4 py-3">{t('payments.table.hmacHash')}</th>
                      <th className="px-4 py-3">{t('payments.table.status')}</th>
                      <th className="px-4 py-3 text-right">{t('payments.table.actions')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {payments.map((p) => {
                      const isPending = p.status === 'PENDING_REVIEW';
                      const isVerified = p.status === 'VERIFIED';
                      return (
                        <tr key={p.id} className="hover:bg-[#F8FAFC] transition-colors">
                          <td className="px-4 py-3.5">
                            <div className="font-mono font-bold text-[#0F172A] text-xs">
                              {p.unit_id ? p.unit_id.slice(0, 8) : 'GENERAL'}
                            </div>
                            <div className="text-[10px] text-[#64748B] font-mono">
                              {new Date(p.created_at).toLocaleDateString()}
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="font-mono font-bold text-[#0F172A] tabular-nums">
                              {parseFloat(p.amount_original).toFixed(2)} {p.currency_original}
                            </span>
                            <div className="text-[10px] text-[#64748B] uppercase">
                              {p.payment_method || 'TRANSFERENCIA'}
                            </div>
                          </td>
                          <td className="px-4 py-3.5 font-mono text-[#64748B] tabular-nums">
                            {parseFloat(p.exchange_rate_applied).toFixed(4)}
                          </td>
                          <td className="px-4 py-3.5 font-mono font-bold text-[#15803D] tabular-nums text-right">
                            {formatMoney(p.amount_base_usd)}
                          </td>
                          <td className="px-4 py-3.5 font-mono text-[#0F172A]">
                            {p.reference_number}
                          </td>
                          <td className="px-4 py-3.5">
                            {p.proof_hash ? (
                              <div
                                className="flex items-center gap-1 font-mono text-[10px] text-[#0284C7] bg-[#E0F2FE] px-2 py-0.5 rounded border border-[#BAE6FD] max-w-[140px] truncate"
                                title={p.proof_hash}
                              >
                                <KeyRound className="h-3 w-3 flex-shrink-0" />
                                <span className="truncate">{p.proof_hash.slice(0, 14)}...</span>
                              </div>
                            ) : (
                              <span className="text-[10px] text-[#64748B]">No asignado</span>
                            )}
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-[11px] font-bold ${
                                isVerified
                                  ? 'border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D]'
                                  : isPending
                                  ? 'border-[#FDE68A] bg-[#FEF3C7] text-[#B45309]'
                                  : 'border-[#FECACA] bg-[#FEE2E2] text-[#B91C1C]'
                              }`}
                            >
                              {isVerified && <CheckCircle2 className="h-3.5 w-3.5" />}
                              {isPending && <Clock className="h-3.5 w-3.5" />}
                              {!isVerified && !isPending && <XCircle className="h-3.5 w-3.5" />}
                              <span>{t(`payments.status.${p.status}`)}</span>
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right">
                            {isPending ? (
                              <div className="flex items-center justify-end gap-1.5">
                                <button
                                  onClick={() => handleVerifyPayment(p.id, 'VERIFIED')}
                                  className="inline-flex items-center gap-1 rounded-lg bg-[#15803D] hover:bg-[#166534] text-white font-bold px-2.5 py-1 text-[11px] shadow-sm transition-all cursor-pointer"
                                  title={t('payments.actions.verify')}
                                >
                                  <Check className="h-3 w-3" />
                                  <span>{t('payments.actions.verify')}</span>
                                </button>
                                <button
                                  onClick={() => handleVerifyPayment(p.id, 'REJECTED')}
                                  className="inline-flex items-center gap-1 rounded-lg border border-[#FECACA] bg-[#FEE2E2] hover:bg-[#FEE2E2]/80 text-[#B91C1C] font-semibold px-2 py-1 text-[11px] transition-all cursor-pointer"
                                  title={t('payments.actions.reject')}
                                >
                                  <XCircle className="h-3 w-3" />
                                  <span>{t('payments.actions.reject')}</span>
                                </button>
                              </div>
                            ) : (
                              <span className="text-[11px] text-[#64748B] font-mono">
                                {p.verified_at ? new Date(p.verified_at).toLocaleDateString() : 'Conciliado'}
                              </span>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: FAILURE REPORTS FROM MOBILE */}
      {activeTab === 'FAILURES' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2">
                <span>{t('failures.title')}</span>
                <span className="rounded bg-[#E0F2FE] px-2 py-0.5 text-[10px] font-mono text-[#0284C7] font-bold border border-[#BAE6FD]">
                  REAL-TIME RESIDENT SYNC
                </span>
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">{t('failures.subtitle')}</p>
            </div>
            <div className="text-right text-xs text-[#64748B]">
              <span className="font-bold text-[#B91C1C] font-mono">{openFailuresCount}</span> abiertas
            </div>
          </div>

          {failures.length === 0 && !isLoading ? (
            <div className="rounded-2xl border border-dashed border-[#E2E8F0] bg-[#FFFFFF] p-12 text-center shadow-sm">
              <AlertTriangle className="mx-auto h-10 w-10 text-[#94A3B8] mb-2 opacity-50" />
              <p className="text-sm font-semibold text-[#0F172A]">{t('failures.empty')}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {failures.map((f) => {
                const getSeverityStyle = () => {
                  switch (f.severity) {
                    case 'CRITICAL':
                      return 'border-[#FECACA] bg-[#FEE2E2] text-[#B91C1C]';
                    case 'HIGH':
                      return 'border-[#FDE68A] bg-[#FEF3C7] text-[#B45309]';
                    case 'MEDIUM':
                      return 'border-[#BAE6FD] bg-[#E0F2FE] text-[#0284C7]';
                    case 'LOW':
                    default:
                      return 'border-[#E2E8F0] bg-[#F1F5F9] text-[#475569]';
                  }
                };

                return (
                  <div
                    key={f.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3 mb-2">
                        <div className="flex items-center gap-2">
                          <span className={`rounded-md border px-2 py-0.5 text-[10px] font-mono font-bold uppercase ${getSeverityStyle()}`}>
                            {t(`failures.severity.${f.severity}`)}
                          </span>
                          {f.audio_dictation_url && (
                            <span className="inline-flex items-center gap-1 rounded-md border border-[#BAE6FD] bg-[#E0F2FE] px-1.5 py-0.5 text-[10px] font-semibold text-[#0284C7]">
                              <Mic className="h-3 w-3" />
                              <span>{t('failures.voiceNote')}</span>
                            </span>
                          )}
                        </div>
                        <span
                          className={`rounded-md border px-2 py-0.5 text-[10px] font-semibold ${
                            f.is_resolved
                              ? 'border-[#BBF7D0] bg-[#DCFCE7] text-[#15803D]'
                              : 'border-[#FDE68A] bg-[#FEF3C7] text-[#B45309]'
                          }`}
                        >
                          {f.is_resolved ? t('failures.status.resolved') : t('failures.status.open')}
                        </span>
                      </div>

                      <h3 className="font-bold text-[#0F172A] text-sm mb-1">{f.title}</h3>
                      <p className="text-xs text-[#64748B] leading-relaxed line-clamp-3 mb-3">
                        {f.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#E2E8F0] text-xs">
                      <span className="text-[11px] font-mono text-[#64748B]">
                        {new Date(f.created_at).toLocaleString()}
                      </span>
                      <button
                        onClick={() => handleToggleResolveFailure(f.id, f.is_resolved)}
                        className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all cursor-pointer ${
                          f.is_resolved
                            ? 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#475569] hover:bg-[#F1F5F9]'
                            : 'bg-[#15803D] text-white hover:bg-[#166534] shadow-sm'
                        }`}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>{f.is_resolved ? t('failures.reopen') : t('failures.markResolved')}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: OFFICIAL CIRCULARS & NOTICES */}
      {activeTab === 'CIRCULARS' && (
        <div className="space-y-6">
          {/* Publication Form */}
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm">
            <h2 className="text-base font-bold text-[#0F172A] flex items-center gap-2 mb-1">
              <FileText className="h-5 w-5 text-[#0284C7]" />
              <span>{t('circulars.newNotice')}</span>
            </h2>
            <p className="text-xs text-[#64748B] mb-4">{t('circulars.subtitle')}</p>

            {noticeSuccessMessage && (
              <div className="mb-4 rounded-xl border border-[#BBF7D0] bg-[#DCFCE7] p-3 text-xs font-bold text-[#15803D] flex items-center gap-2">
                <Check className="h-4 w-4" />
                <span>{t('common.success')} El aviso se encuentra ahora activo en la app del residente.</span>
              </div>
            )}

            <form onSubmit={handleCreateCircular} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1">
                  {t('circulars.form.title')}
                </label>
                <input
                  type="text"
                  value={noticeTitle}
                  onChange={(e) => setNoticeTitle(e.target.value)}
                  placeholder={t('circulars.form.titlePlaceholder')}
                  required
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 text-xs text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none shadow-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#0F172A] mb-1">
                  {t('circulars.form.content')}
                </label>
                <textarea
                  value={noticeContent}
                  onChange={(e) => setNoticeContent(e.target.value)}
                  placeholder={t('circulars.form.contentPlaceholder')}
                  rows={3}
                  required
                  className="w-full rounded-xl border border-[#E2E8F0] bg-[#FFFFFF] px-3.5 py-2 text-xs text-[#0F172A] placeholder-[#64748B] focus:border-[#0284C7] focus:outline-none shadow-sm"
                />
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={noticeIsUrgent}
                    onChange={(e) => setNoticeIsUrgent(e.target.checked)}
                    className="h-4 w-4 rounded border-[#E2E8F0] text-[#B91C1C] focus:ring-0 cursor-pointer"
                  />
                  <div>
                    <span className="text-xs font-bold text-[#0F172A]">
                      {t('circulars.form.urgentLabel')}
                    </span>
                    <p className="text-[11px] text-[#64748B]">{t('circulars.form.urgentHelp')}</p>
                  </div>
                </label>

                <button
                  type="submit"
                  disabled={isPublishingNotice}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-all cursor-pointer disabled:opacity-50"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{isPublishingNotice ? t('common.saving') : t('circulars.form.publish')}</span>
                </button>
              </div>
            </form>
          </div>

          {/* List of Issued Circulars */}
          <div className="space-y-3">
            <h3 className="text-sm font-bold text-[#0F172A]">{t('circulars.title')} ({circulars.length})</h3>

            {circulars.length === 0 && !isLoading ? (
              <div className="rounded-2xl border border-dashed border-[#E2E8F0] bg-[#FFFFFF] p-12 text-center shadow-sm">
                <FileText className="mx-auto h-10 w-10 text-[#94A3B8] mb-2 opacity-50" />
                <p className="text-sm font-semibold text-[#0F172A]">{t('circulars.empty')}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {circulars.map((c) => (
                  <div
                    key={c.id}
                    className="flex flex-col justify-between rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] p-5 shadow-sm"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3 mb-2">
                        {c.is_urgent ? (
                          <span className="rounded-md border border-[#FECACA] bg-[#FEE2E2] px-2 py-0.5 text-[10px] font-mono font-bold text-[#B91C1C]">
                            {t('circulars.urgentBadge')}
                          </span>
                        ) : (
                          <span className="rounded-md border border-[#E2E8F0] bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-mono text-[#475569] font-semibold">
                            OFICIAL
                          </span>
                        )}
                        <span className="text-[11px] font-mono text-[#64748B]">
                          {new Date(c.created_at).toLocaleDateString()}
                        </span>
                      </div>

                      <h4 className="font-bold text-[#0F172A] text-sm mb-2">{c.title}</h4>
                      <p className="text-xs text-[#64748B] leading-relaxed whitespace-pre-line">
                        {c.content}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-[11px] text-[#64748B]">
                      <span>Sincronizado con app residente</span>
                      <ShieldCheck className="h-3.5 w-3.5 text-[#15803D]" />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 4: COMMON EXPENSES */}
      {activeTab === 'EXPENSES' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">{t('expenses.title')}</h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Gastos comunes operativos convertidos con motor multi-moneda (USD / VES / EUR / COP).
              </p>
            </div>
            <button
              onClick={() => onOpenExpenseModal(building)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] px-3.5 py-2 text-xs font-bold text-white shadow-sm transition-all cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>{t('expenses.newExpense')}</span>
            </button>
          </div>

          {expenses.length === 0 && !isLoading ? (
            <div className="rounded-2xl border border-dashed border-[#E2E8F0] bg-[#FFFFFF] p-12 text-center shadow-sm">
              <Layers className="mx-auto h-10 w-10 text-[#94A3B8] mb-2 opacity-50" />
              <p className="text-sm font-semibold text-[#0F172A]">No hay gastos registrados para este mes.</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E2E8F0] bg-[#F1F5F9] text-[11px] font-bold text-[#475569] uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-3">Concepto</th>
                      <th className="px-4 py-3">Categoría</th>
                      <th className="px-4 py-3">Factura Original</th>
                      <th className="px-4 py-3">Tasa & Fuente</th>
                      <th className="px-4 py-3 text-right">Base USD</th>
                      <th className="px-4 py-3">Fecha</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {expenses.map((e) => (
                      <tr key={e.id} className="hover:bg-[#F8FAFC] transition-colors">
                        <td className="px-4 py-3.5 font-bold text-[#0F172A]">
                          <div>{e.title}</div>
                          {e.description && (
                            <div className="text-[11px] font-normal text-[#64748B]">{e.description}</div>
                          )}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="rounded-md border border-[#E2E8F0] bg-[#F1F5F9] px-2 py-0.5 text-[10px] font-mono font-semibold text-[#475569]">
                            {e.category}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 font-mono font-bold text-[#0F172A] tabular-nums">
                          {parseFloat(e.amount_original).toFixed(2)} {e.currency_original}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[#64748B] tabular-nums">
                          {parseFloat(e.exchange_rate_applied).toFixed(4)} ({e.rate_source})
                        </td>
                        <td className="px-4 py-3.5 font-mono font-bold text-[#15803D] tabular-nums text-right">
                          {formatMoney(e.amount_base_usd)}
                        </td>
                        <td className="px-4 py-3.5 text-[#64748B] font-mono">
                          {new Date(e.created_at).toLocaleDateString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB 5: UNITS CENSUS & ALIQUOTS */}
      {activeTab === 'UNITS' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-[#0F172A]">{t('units.title')}</h2>
              <p className="text-xs text-[#64748B] mt-0.5">{t('units.subtitle')}</p>
            </div>
            <div className="text-right text-xs text-[#64748B]">
              <span className="font-bold text-[#0F172A] font-mono">{units.length}</span> unidades activas
            </div>
          </div>

          {units.length === 0 && !isLoading ? (
            <div className="rounded-2xl border border-dashed border-[#E2E8F0] bg-[#FFFFFF] p-12 text-center shadow-sm">
              <Building2 className="mx-auto h-10 w-10 text-[#94A3B8] mb-2 opacity-50" />
              <p className="text-sm font-semibold text-[#0F172A]">{t('units.empty')}</p>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#FFFFFF] shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E2E8F0] bg-[#F1F5F9] text-[11px] font-bold text-[#475569] uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-3">{t('units.table.unitNumber')}</th>
                      <th className="px-4 py-3">{t('units.table.floor')}</th>
                      <th className="px-4 py-3">{t('units.table.aliquot')}</th>
                      <th className="px-4 py-3">ID Copropietario</th>
                      <th className="px-4 py-3">{t('units.table.status')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {units.map((u) => (
                      <tr key={u.id} className="hover:bg-[#F8FAFC] transition-colors">
                        <td className="px-4 py-3.5 font-bold font-mono text-[#0F172A] text-sm">
                          {u.unit_number}
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[#64748B]">
                          {u.floor || 'N/A'}
                        </td>
                        <td className="px-4 py-3.5 font-mono font-bold text-[#0284C7] tabular-nums">
                          {parseFloat(u.aliquot_percentage).toFixed(4)}%
                        </td>
                        <td className="px-4 py-3.5 font-mono text-[11px] text-[#64748B]">
                          {u.owner_user_id ? u.owner_user_id.slice(0, 13) + '...' : 'Sin Asignar'}
                        </td>
                        <td className="px-4 py-3.5">
                          <span className="rounded-md border border-[#BBF7D0] bg-[#DCFCE7] px-2 py-0.5 text-[10px] font-semibold text-[#15803D]">
                            SOLVENTE
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
