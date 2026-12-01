import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Camera,
  Check,
  ChevronRight,
  Eye,
  GraduationCap,
  Info,
  Lock,
  Mail,
  MessageCircle,
  Moon,
  ScanLine,
  Shield,
  ShieldCheck,
  Sun,
  User,
  X,
} from 'lucide-react';
import { OFFICIAL_SAFE_ZONES } from '../data/seedData';
import type { ThemeMode } from '../types/app';
import { CampusSchematicMap, InhaLogoBadge } from './CampusVisuals';

interface OnboardingScreenProps {
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  onVerified: (payload: {
    email: string;
    studentId: string;
    department: string;
    name: string;
    method: 'webmail' | 'ocr' | 'kakao';
  }) => void;
}

export function OnboardingScreen({
  theme,
  onChangeTheme,
  onVerified,
}: OnboardingScreenProps) {
  const [authTab, setAuthTab] = useState<'webmail' | 'ocr'>('webmail');
  const [portalId, setPortalId] = useState('202344018');
  const [mailSent, setMailSent] = useState(false);
  const [verifyCode, setVerifyCode] = useState('');
  const [ocrScanning, setOcrScanning] = useState(false);
  const [ocrScanned, setOcrScanned] = useState(false);
  const [ocrDept, setOcrDept] = useState('항공운항과');
  const [ocrName, setOcrName] = useState('김인하');
  const [ocrStudentId, setOcrStudentId] = useState('202344018');
  const [showSafeZoneModal, setShowSafeZoneModal] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const handleSendMail = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = portalId.trim().replace(/@itc\.ac\.kr$/i, '');
    if (!cleaned || cleaned.length < 4) {
      setErrorText('학번 또는 ITC 포털 아이디를 4자 이상 입력해 주세요.');
      return;
    }
    setErrorText(null);
    setMailSent(true);
  };

  const handleConfirmCode = (autoFill = false) => {
    const code = autoFill ? '847219' : verifyCode.trim();
    if (code.length < 4) {
      setErrorText('인증번호 6자리를 입력하거나 자동 인증을 눌러주세요.');
      return;
    }
    const cleaned = portalId.trim().replace(/@itc\.ac\.kr$/i, '') || '202344018';
    onVerified({
      email: `${cleaned}@itc.ac.kr`,
      studentId: /^\d+$/.test(cleaned) ? cleaned : '202344018',
      department: '항공운항과',
      name: '김인하',
      method: 'webmail',
    });
  };

  const handleRunOcr = () => {
    setErrorText(null);
    setOcrScanning(true);
    setTimeout(() => {
      setOcrScanning(false);
      setOcrScanned(true);
    }, 850);
  };

  const handleCompleteOcr = () => {
    onVerified({
      email: `${ocrStudentId}@itc.ac.kr`,
      studentId: ocrStudentId,
      department: ocrDept,
      name: ocrName,
      method: 'ocr',
    });
  };

  const handleKakaoQuickAuth = () => {
    onVerified({
      email: '202344018@itc.ac.kr',
      studentId: '202344018',
      department: '항공운항과',
      name: '김인하',
      method: 'kakao',
    });
  };

  return (
    <div className="min-h-full bg-[#F5F7FC] px-4 pb-8 pt-5 text-slate-900 dark:bg-slate-950 dark:text-slate-100 hc:bg-black hc:text-white">
      {/* Top Accessibility / Theme Quick Bar */}
      <div className="mb-3 flex items-center justify-end gap-1.5">
        <button
          type="button"
          onClick={() =>
            onChangeTheme(
              theme === 'light' ? 'dark' : theme === 'dark' ? 'high-contrast' : 'light'
            )
          }
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-700 shadow-xs transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 hc:border-2 hc:border-yellow-400 hc:bg-black hc:text-yellow-400"
          aria-label="테마 전환 (라이트, 다크, 고대비)"
        >
          {theme === 'light' && <Sun className="h-3.5 w-3.5 text-amber-500" />}
          {theme === 'dark' && <Moon className="h-3.5 w-3.5 text-indigo-400" />}
          {theme === 'high-contrast' && <Eye className="h-3.5 w-3.5 text-yellow-400" />}
          <span>
            {theme === 'light' ? '라이트' : theme === 'dark' ? '다크' : '고대비'}
          </span>
        </button>
      </div>

      {/* Logo + Top Tag */}
      <div className="flex flex-col items-center text-center">
        <div className="relative">
          <InhaLogoBadge size={64} />
          <span className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-emerald-600 text-white ring-2 ring-white dark:ring-slate-950 hc:bg-yellow-400 hc:text-black">
            <Check className="h-3.5 w-3.5 stroke-[3]" />
          </span>
        </div>

        <div className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-indigo-100/90 px-3.5 py-1 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 hc:border hc:border-yellow-400 hc:bg-black hc:text-yellow-400">
          <GraduationCap className="h-3.5 w-3.5" />
          <span>인하공전 재학생 전용 중고마켓</span>
        </div>
      </div>

      {/* Hero Verification Card (Main.png) */}
      <section className="hc-card mt-5 overflow-hidden rounded-3xl border border-indigo-100/80 bg-gradient-to-br from-white via-[#F9FAFF] to-[#F4F0FA] p-5 shadow-sm dark:border-slate-800 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/50">
        <div className="flex items-start justify-between gap-3">
          <div className="flex-1 pt-1">
            <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hc:text-yellow-400">
              <Building2 className="h-3.5 w-3.5 shrink-0" />
              <span>인하공전 7호관 본관</span>
            </div>

            <h1 className="mt-2 text-[22px] font-extrabold leading-[1.32] tracking-tight text-slate-900 dark:text-white">
              외부인은 없는
              <br />
              <span className="text-indigo-600 dark:text-indigo-400 hc:text-yellow-400">
                우리만의
              </span>{' '}
              안전거래
            </h1>
          </div>

          {/* Mini Mobile Student ID Card */}
          <div className="w-[138px] shrink-0 rounded-2xl border border-indigo-100 bg-white p-2.5 shadow-md dark:border-slate-700 dark:bg-slate-800 hc:border-white hc:bg-black">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-extrabold tracking-wider text-slate-500 dark:text-slate-300">
                INHA TECH
              </span>
              <span className="h-2 w-2 rounded-full bg-emerald-500 hc:bg-yellow-400" />
            </div>

            <div className="relative mt-2 flex h-14 items-center justify-center rounded-xl bg-indigo-50/90 dark:bg-indigo-950/70 hc:border hc:border-white hc:bg-slate-950">
              {/* Stylized building illustration */}
              <div className="flex items-end gap-1">
                <div className="h-6 w-3 rounded-t-sm bg-indigo-300 dark:bg-indigo-700" />
                <div className="flex h-9 w-7 flex-col items-center justify-center gap-0.5 rounded-t-md bg-indigo-600 p-1 dark:bg-indigo-500">
                  <div className="grid grid-cols-2 gap-0.5">
                    <span className="h-1 w-1 rounded-[1px] bg-white/80" />
                    <span className="h-1 w-1 rounded-[1px] bg-white/80" />
                    <span className="h-1 w-1 rounded-[1px] bg-white/80" />
                    <span className="h-1 w-1 rounded-[1px] bg-white/80" />
                  </div>
                  <span className="mt-auto h-2 w-1.5 rounded-t-xs bg-slate-900" />
                </div>
                <div className="h-6 w-3 rounded-t-sm bg-indigo-300 dark:bg-indigo-700" />
              </div>
              <span className="absolute bottom-1 right-1 rounded bg-white px-1.5 py-0.5 text-[8px] font-bold text-slate-700 shadow-xs dark:bg-slate-900 dark:text-slate-200">
                본관
              </span>
            </div>

            <div className="mt-2 flex items-center justify-between gap-1">
              <div className="leading-tight">
                <p className="text-[9px] text-slate-400 dark:text-slate-400">모바일 학생증</p>
                <p className="text-[11px] font-bold text-slate-800 dark:text-white">인증 완료</p>
              </div>
              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white hc:bg-yellow-400 hc:text-black">
                <Check className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2.5 border-t border-slate-100 pt-3.5 dark:border-slate-800">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400 hc:text-yellow-400" />
          <p className="text-[12.5px] leading-relaxed text-slate-600 dark:text-slate-300 hc:text-white">
            오직 <strong className="font-bold text-slate-900 dark:text-white">@itc.ac.kr</strong> 웹메일과 모바일 학생증으로 검증된 재학생만 참여합니다.
          </p>
        </div>
      </section>

      {/* Active Student Community Bar */}
      <section className="hc-surface mt-3.5 flex items-center justify-between gap-2 rounded-2xl border border-slate-200/80 bg-white px-3.5 py-3 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex -space-x-2 shrink-0">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-indigo-100 text-[10px] font-bold text-indigo-700 dark:border-slate-900">
              항공
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-orange-100 text-[10px] font-bold text-orange-700 dark:border-slate-900">
              컴정
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-emerald-100 text-[10px] font-bold text-emerald-700 dark:border-slate-900">
              기계
            </span>
            <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-slate-100 text-[10px] font-bold text-slate-700 dark:border-slate-900 dark:bg-slate-800 dark:text-slate-200">
              +5k
            </span>
          </div>
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-bold text-slate-900 dark:text-white">
              현재 인하공전 학우{' '}
              <span className="tabular-nums text-indigo-600 dark:text-indigo-400 hc:text-yellow-400">
                5,420명
              </span>
            </p>
            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400 hc:text-slate-200">
              전체 재학생의 84.7% 가입 완료
            </p>
          </div>
        </div>
        <span className="shrink-0 rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-extrabold tracking-wide text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300 hc:border hc:border-yellow-400 hc:bg-black hc:text-yellow-400">
          ACTIVE
        </span>
      </section>

      {/* Auth Method Segmented Switch */}
      <div
        role="tablist"
        aria-label="재학생 인증 방식 선택"
        className="mt-4 grid grid-cols-2 gap-1.5 rounded-2xl bg-indigo-50/90 p-1.5 dark:bg-slate-900 hc:border hc:border-white hc:bg-black"
      >
        <button
          type="button"
          role="tab"
          aria-selected={authTab === 'webmail'}
          onClick={() => {
            setAuthTab('webmail');
            setErrorText(null);
          }}
          className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl text-sm font-bold transition-all ${
            authTab === 'webmail'
              ? 'bg-indigo-600 text-white shadow-sm hc:bg-yellow-400 hc:text-black'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          <Mail className="h-4 w-4 shrink-0" />
          <span>웹메일 인증</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={authTab === 'ocr'}
          onClick={() => {
            setAuthTab('ocr');
            setErrorText(null);
          }}
          className={`flex min-h-[44px] items-center justify-center gap-2 rounded-xl text-sm font-bold transition-all ${
            authTab === 'ocr'
              ? 'bg-indigo-600 text-white shadow-sm hc:bg-yellow-400 hc:text-black'
              : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white'
          }`}
        >
          <ScanLine className="h-4 w-4 shrink-0" />
          <span>모바일 학생증 OCR</span>
        </button>
      </div>

      {/* Auth Card Content */}
      {authTab === 'webmail' ? (
        <form onSubmit={handleSendMail} className="mt-4">
          <div className="hc-surface rounded-3xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-2">
              <label
                htmlFor="itc-portal-id"
                className="text-sm font-bold text-slate-900 dark:text-white"
              >
                학교 웹메일 계정 <span className="text-rose-500">*</span>
              </label>
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300 hc:border hc:border-yellow-400 hc:bg-black hc:text-yellow-400">
                ITC 포털 계정
              </span>
            </div>

            <div className="mt-3 flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50/80 px-3.5 py-2 focus-within:border-indigo-500 focus-within:bg-white dark:border-slate-700 dark:bg-slate-800 dark:focus-within:bg-slate-800 hc:border-white hc:bg-black">
              <User className="h-4 w-4 shrink-0 text-slate-400" />
              <input
                id="itc-portal-id"
                type="text"
                value={portalId}
                onChange={(e) => setPortalId(e.target.value)}
                placeholder="학번 또는 포털 아이디 입력"
                className="min-h-[38px] w-full bg-transparent text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
              />
              <span className="shrink-0 rounded-xl bg-white px-2.5 py-1.5 text-xs font-bold text-indigo-600 shadow-xs ring-1 ring-indigo-100 dark:bg-slate-900 dark:text-indigo-300 dark:ring-slate-700 hc:border hc:border-yellow-400 hc:bg-black hc:text-yellow-400">
                @itc.ac.kr
              </span>
            </div>

            <div className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400 hc:text-slate-200">
              <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-400" />
              <p>
                인하공업전문대학 종합정보시스템 계정으로 일회용 인증 메일이 즉시 발송됩니다.
              </p>
            </div>

            {mailSent && (
              <div className="mt-4 rounded-2xl border border-indigo-200 bg-indigo-50/70 p-3.5 dark:border-indigo-800 dark:bg-indigo-950/40 hc:border-yellow-400 hc:bg-black">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-bold text-indigo-700 dark:text-indigo-300 hc:text-yellow-400">
                    {portalId.trim() || '202344018'}@itc.ac.kr로 인증코드가 발송되었습니다
                  </p>
                </div>
                <div className="mt-2.5 flex gap-2">
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={verifyCode}
                    onChange={(e) => setVerifyCode(e.target.value)}
                    placeholder="인증코드 6자리 입력"
                    className="font-mono-num min-h-[44px] flex-1 rounded-xl border border-indigo-200 bg-white px-3 text-sm font-bold tracking-widest text-slate-900 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => handleConfirmCode(false)}
                    className="hc-primary-btn min-h-[44px] rounded-xl bg-indigo-600 px-4 text-xs font-bold text-white transition hover:bg-indigo-700"
                  >
                    인증 확인
                  </button>
                </div>
                <button
                  type="button"
                  onClick={() => handleConfirmCode(true)}
                  className="mt-2.5 w-full rounded-xl bg-white py-2 text-xs font-bold text-indigo-600 ring-1 ring-indigo-200 transition hover:bg-indigo-50 dark:bg-slate-900 dark:text-indigo-300 dark:ring-indigo-800"
                >
                  일회용 코드 자동 인증 후 마켓 입장하기 →
                </button>
              </div>
            )}
          </div>

          {errorText && (
            <p className="mt-2 px-1 text-xs font-semibold text-rose-600 dark:text-rose-400">
              {errorText}
            </p>
          )}

          {!mailSent && (
            <button
              type="submit"
              className="hc-primary-btn mt-4 flex min-h-[54px] w-full items-center justify-center gap-2 rounded-full bg-indigo-600 px-6 text-[15px] font-bold text-white shadow-lg shadow-indigo-600/25 transition active:scale-[0.99] hover:bg-indigo-700"
            >
              <span>인증 메일 발송하기</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </form>
      ) : (
        <div className="hc-surface mt-4 rounded-3xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">
              모바일 학생증 자동 OCR 스캔
            </h2>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
              인하공전 앱 연동
            </span>
          </div>

          <div className="mt-3 rounded-2xl border-2 border-dashed border-indigo-200 bg-indigo-50/40 p-4 text-center dark:border-indigo-800 dark:bg-indigo-950/30 hc:border-yellow-400 hc:bg-black">
            {!ocrScanned ? (
              <>
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-900 dark:text-indigo-300">
                  <Camera className="h-6 w-6" />
                </div>
                <p className="mt-2.5 text-sm font-bold text-slate-800 dark:text-slate-100">
                  모바일 학생증 화면 캡처 또는 촬영
                </p>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  학번·학과·재학 상태만 인식 후 이미지는 즉시 폐기됩니다.
                </p>
                <button
                  type="button"
                  onClick={handleRunOcr}
                  disabled={ocrScanning}
                  className="hc-primary-btn mt-3.5 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 text-xs font-bold text-white transition hover:bg-indigo-700 disabled:opacity-60"
                >
                  <ScanLine className="h-4 w-4" />
                  <span>{ocrScanning ? 'OCR 학생증 판독 중...' : '모바일 학생증 OCR 스캔 실행'}</span>
                </button>
              </>
            ) : (
              <div className="text-left">
                <div className="flex items-center gap-2 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  <ShieldCheck className="h-4 w-4" />
                  <span>인하공업전문대학 재학생 인증 판독 완료</span>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2 text-xs">
                  <label className="block">
                    <span className="text-slate-500 dark:text-slate-400">이름</span>
                    <input
                      type="text"
                      value={ocrName}
                      onChange={(e) => setOcrName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </label>
                  <label className="block">
                    <span className="text-slate-500 dark:text-slate-400">학번</span>
                    <input
                      type="text"
                      value={ocrStudentId}
                      onChange={(e) => setOcrStudentId(e.target.value)}
                      className="font-mono-num mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                    />
                  </label>
                </div>
                <label className="mt-2 block text-xs">
                  <span className="text-slate-500 dark:text-slate-400">소속 학과</span>
                  <select
                    value={ocrDept}
                    onChange={(e) => setOcrDept(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-200 bg-white px-2.5 py-2 font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    <option value="항공운항과">항공운항과</option>
                    <option value="항공기계과">항공기계과</option>
                    <option value="컴퓨터정보과">컴퓨터정보과</option>
                    <option value="기계공학과">기계공학과</option>
                    <option value="물류시스템학과">물류시스템학과</option>
                  </select>
                </label>
                <button
                  type="button"
                  onClick={handleCompleteOcr}
                  className="hc-primary-btn mt-3.5 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full bg-indigo-600 text-sm font-bold text-white transition hover:bg-indigo-700"
                >
                  <span>인증 완료하고 마켓 시작하기</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Kakao Quick Student Verification */}
      <button
        type="button"
        onClick={handleKakaoQuickAuth}
        className="mt-4 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl border border-slate-200/70 bg-white px-4 text-sm font-bold text-slate-800 shadow-2xs transition hover:bg-amber-50/50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100 hc:border-white hc:bg-black hc:text-white"
      >
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#FEE500] text-[#191919]">
          <MessageCircle className="h-3.5 w-3.5 fill-current" />
        </span>
        <span>카카오톡으로 학생증 간편인증</span>
      </button>

      {/* Encryption Assurance */}
      <div className="mt-3.5 flex items-center justify-center gap-1.5 rounded-full bg-slate-200/55 px-4 py-2 text-[11.5px] font-medium text-slate-500 dark:bg-slate-900 dark:text-slate-400 hc:border hc:border-white hc:bg-black hc:text-slate-200">
        <Lock className="h-3 w-3 shrink-0" />
        <span>학번 및 개인정보는 철저히 암호화되어 안전하게 보호됩니다.</span>
      </div>

      {/* Campus Safe Trading Zone Card */}
      <button
        type="button"
        onClick={() => setShowSafeZoneModal(true)}
        className="hc-surface mt-3.5 flex min-h-[60px] w-full items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-xs transition hover:border-emerald-300 dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-400/20 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 hc:border hc:border-yellow-400 hc:bg-black hc:text-yellow-400">
            <Shield className="h-5 w-5 fill-current" />
          </div>
          <div>
            <p className="text-[13px] font-bold text-slate-900 dark:text-white">
              캠퍼스 안심 직거래 존
            </p>
            <p className="text-[11.5px] text-slate-500 dark:text-slate-400 hc:text-slate-200">
              7호관 로비 &amp; 3호관 라운지 지정
            </p>
          </div>
        </div>
        <ChevronRight className="h-4 w-4 text-slate-400" />
      </button>

      {/* Safe Zone Info Modal */}
      {showSafeZoneModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3 backdrop-blur-xs sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label="인하공전 캠퍼스 안심 직거래 존 안내"
        >
          <div className="hc-surface w-full max-w-[440px] rounded-3xl bg-white p-5 shadow-2xl dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  인하공전 캠퍼스 안심 직거래 존
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSafeZoneModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                aria-label="닫기"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3.5">
              <CampusSchematicMap
                selectedZoneName="7호관 1층 로비"
                zones={OFFICIAL_SAFE_ZONES.slice(0, 4)}
                captionBadge="24시 CCTV 방범 구역"
              />
            </div>

            <div className="mt-3.5 space-y-2">
              {OFFICIAL_SAFE_ZONES.slice(0, 3).map((z) => (
                <div
                  key={z.id}
                  className="rounded-2xl border border-slate-100 bg-slate-50 p-3 dark:border-slate-800 dark:bg-slate-800/70"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {z.name}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      CCTV 상시 녹화
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11.5px] text-slate-500 dark:text-slate-400">
                    {z.description}
                  </p>
                </div>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowSafeZoneModal(false)}
              className="hc-primary-btn mt-4 min-h-[48px] w-full rounded-2xl bg-indigo-600 text-sm font-bold text-white"
            >
              확인했어요
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
