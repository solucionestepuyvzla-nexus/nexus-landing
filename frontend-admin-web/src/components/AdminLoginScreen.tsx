import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Building2, Shield, Lock, Mail, Eye, EyeOff, ArrowRight, UserCheck, Sparkles } from 'lucide-react';
import { useAuth, DEMO_PROFILES, DemoProfile } from '../contexts/AuthContext';

export const AdminLoginScreen: React.FC = () => {
  const { t } = useTranslation();
  const { loginWithCredentials } = useAuth();

  const [email, setEmail] = useState('admin@tepuynexus.com');
  const [password, setPassword] = useState('Admin123!');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsLoading(true);
    setErrorMessage(null);

    const result = await loginWithCredentials(email, password);
    setIsLoading(false);

    if (!result.success) {
      setErrorMessage(result.error || t('auth.invalidCredentials'));
    }
  };

  const handleSelectDemo = async (profile: DemoProfile) => {
    setEmail(profile.email);
    setPassword(profile.defaultPassword);
    setIsLoading(true);
    setErrorMessage(null);

    const result = await loginWithCredentials(profile.email, profile.defaultPassword);
    setIsLoading(false);

    if (!result.success) {
      setErrorMessage(result.error || t('auth.invalidCredentials'));
    }
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex flex-col items-center justify-center px-4 py-12 sm:px-6 lg:px-8 selection:bg-[#0284C7] selection:text-white">
      <div className="relative w-full max-w-md space-y-6 z-10">
        {/* Back to Institutional Landing Page */}
        <div className="flex justify-start">
          <button
            type="button"
            onClick={() => {
              window.location.hash = '#landing';
            }}
            className="flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white hover:bg-[#F1F5F9] px-3.5 py-1.5 text-xs font-bold text-[#475569] hover:text-[#0F172A] shadow-sm transition-colors cursor-pointer"
          >
            <span>←</span>
            <span>{t('landing.nav.home')} • Vitrina SaaS B2B</span>
          </button>
        </div>

        {/* Brand Header Card (20% Dark Brand Impact) */}
        <div className="rounded-2xl bg-[#0B1622] border border-slate-800 p-6 text-center shadow-xl">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-[#00A8E8]/20 border border-[#00A8E8]/40 shadow-lg shadow-[#00A8E8]/20">
            <Building2 className="h-8 w-8 text-[#00A8E8]" />
          </div>
          <div className="mt-4 flex items-center justify-center gap-2">
            <span className="text-2xl font-black tracking-tight text-white font-mono">
              TEPUY CONDO <span className="text-[#00A8E8]">NEXUS</span>
            </span>
            <span className="rounded-full bg-[#00A8E8]/20 border border-[#00A8E8]/40 px-2.5 py-0.5 text-[11px] font-bold text-[#00A8E8]">
              SaaS Multi-Tenant
            </span>
          </div>
          <h2 className="mt-2 text-base font-bold text-white">
            {t('auth.loginTitle')}
          </h2>
          <p className="mt-1 text-xs text-[#94A3B8]">
            {t('auth.loginSubtitle')}
          </p>
        </div>

        {/* Login Form Card (White 80% Corporate) */}
        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 sm:p-8 shadow-sm">
          {errorMessage && (
            <div className="mb-5 rounded-xl border border-[#FECACA] bg-[#FEE2E2] p-3 text-xs font-semibold text-[#B91C1C] flex items-center gap-2">
              <span className="inline-block h-2 w-2 rounded-full bg-[#B91C1C]" />
              {errorMessage}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-[#475569] uppercase tracking-wider mb-1.5">
                {t('auth.emailLabel')}
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                  <Mail className="h-4 w-4 text-[#64748B]" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  placeholder="admin@tepuynexus.com"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-white py-2.5 pl-10 pr-4 text-xs font-medium text-[#0F172A] placeholder-[#94A3B8] focus:border-[#0284C7] focus:outline-none focus:ring-1 focus:ring-[#0284C7]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#475569] uppercase tracking-wider mb-1.5">
                {t('auth.passwordLabel')}
              </label>
              <div className="relative">
                <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5">
                  <Lock className="h-4 w-4 text-[#64748B]" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="••••••••••••"
                  className="w-full rounded-xl border border-[#E2E8F0] bg-white py-2.5 pl-10 pr-10 text-xs font-medium text-[#0F172A] placeholder-[#94A3B8] focus:border-[#0284C7] focus:outline-none focus:ring-1 focus:ring-[#0284C7]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-[#64748B] hover:text-[#0F172A] cursor-pointer"
                  aria-label="Toggle password visibility"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#0284C7] hover:bg-[#0369A1] py-3 text-xs font-bold text-white shadow-sm transition-all cursor-pointer disabled:opacity-50 mt-2"
            >
              {isLoading ? (
                <div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  <span>{t('auth.loginButton')}</span>
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </form>

          {/* Quick Demo Selector */}
          <div className="mt-6 pt-5 border-t border-[#E2E8F0]">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5 text-[#B45309]" />
                {t('auth.quickRoles')}
              </span>
            </div>

            <div className="space-y-2">
              {DEMO_PROFILES.map((p) => {
                const isSuper = p.role === 'SUPERADMIN';
                const isSales = p.role === 'ANALISTA_VENTAS';
                const badgeColor = isSuper
                  ? 'bg-blue-50 text-[#0284C7] border-blue-200'
                  : isSales
                  ? 'bg-[#FEF3C7] text-[#B45309] border-[#FDE68A]'
                  : 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]';

                return (
                  <button
                    key={p.role}
                    type="button"
                    onClick={() => handleSelectDemo(p)}
                    disabled={isLoading}
                    className="w-full flex items-center justify-between p-2.5 rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F1F5F9] hover:border-[#0284C7]/50 transition-all text-left cursor-pointer group"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="h-7 w-7 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-center text-[#64748B] group-hover:text-[#0284C7]">
                        <UserCheck className="h-3.5 w-3.5" />
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-[#0F172A]">
                            {p.name}
                          </span>
                          <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded border ${badgeColor}`}>
                            {p.role}
                          </span>
                        </div>
                        <p className="text-[10px] text-[#64748B]">
                          {p.description}
                        </p>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 text-[#64748B] group-hover:text-[#0284C7] transition-transform group-hover:translate-x-0.5" />
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Executive Security Footer */}
        <div className="flex items-center justify-center gap-2 text-[11px] text-[#64748B]">
          <Shield className="h-3.5 w-3.5 text-[#15803D]" />
          <span>Blindaje Fiduciario Criptográfico HMAC-SHA256 & Argon2id</span>
        </div>
      </div>
    </div>
  );
};

