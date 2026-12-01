import React, { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CreditCard,
  Hourglass,
  MapPin,
  Mic,
  MoreVertical,
  Navigation,
  Plus,
  Send,
  Shield,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { formatKRW } from '../data/seedData';
import type { ChatThread } from '../types/app';
import { CampusSchematicMap, SmartImage } from './CampusVisuals';

interface ChatScreenProps {
  threads: ChatThread[];
  activeThreadId: string;
  onSelectThread: (threadId: string) => void;
  onConfirmAppointment: (threadId: string) => void;
  onSendMessage: (threadId: string, text: string) => void;
  onCompleteEscrow: (threadId: string) => void;
  onShowToast: (message: string) => void;
}

const QUICK_REPLIES = [
  { id: 'arrived', icon: MapPin, text: '지금 7호관 도착했어요!' },
  { id: 'late', icon: Hourglass, text: '5분 정도 늦을 것 같아요' },
  { id: 'escrow', icon: CreditCard, text: '에스크로 구매확정 할게요' },
];

export function ChatScreen({
  threads,
  activeThreadId,
  onSelectThread,
  onConfirmAppointment,
  onSendMessage,
  onCompleteEscrow,
  onShowToast,
}: ChatScreenProps) {
  const [viewMode, setViewMode] = useState<'room' | 'list'>('room');
  const [draft, setDraft] = useState('');
  const [showDirectionsModal, setShowDirectionsModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const activeThread =
    threads.find((t) => t.id === activeThreadId) ?? threads[0];

  useEffect(() => {
    if (viewMode === 'room') {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [activeThread?.messages.length, viewMode]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || !activeThread) return;
    onSendMessage(activeThread.id, trimmed);
    setDraft('');
  };

  const handleQuickReply = (text: string) => {
    if (!activeThread) return;
    if (text.includes('에스크로 구매확정')) {
      onCompleteEscrow(activeThread.id);
    }
    onSendMessage(activeThread.id, text);
  };

  if (viewMode === 'list' || !activeThread) {
    return (
      <div className="min-h-full bg-[#F7F8FC] px-4 pb-24 pt-4 text-slate-900 dark:bg-slate-950 dark:text-slate-100 hc:bg-black hc:text-white">
        <header className="flex items-center justify-between pb-3">
          <h1 className="text-xl font-extrabold text-slate-900 dark:text-white">
            캠퍼스 공강 직거래 채팅
          </h1>
          <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-bold text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
            {threads.length}개 대화
          </span>
        </header>

        <div className="space-y-2.5">
          {threads.map((thread) => {
            const lastMsg = thread.messages[thread.messages.length - 1];
            return (
              <button
                key={thread.id}
                type="button"
                onClick={() => {
                  onSelectThread(thread.id);
                  setViewMode('room');
                }}
                className="hc-surface flex w-full items-center gap-3 rounded-3xl border border-slate-100 bg-white p-3.5 text-left shadow-xs transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="relative h-12 w-12 shrink-0">
                  <div className="h-12 w-12 overflow-hidden rounded-full">
                    <SmartImage
                      src={thread.partnerAvatar}
                      alt={thread.partnerName}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  {thread.isOnline && (
                    <span className="absolute bottom-0 right-0 h-3 w-3 rounded-full bg-emerald-500 ring-2 ring-white dark:ring-slate-900" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                        {thread.partnerName}
                      </span>
                      <span className="rounded-md bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                        {thread.partnerDept}
                      </span>
                    </div>
                    <span className="shrink-0 text-[11px] text-slate-400">
                      {lastMsg?.timestamp}
                    </span>
                  </div>
                  <p className="mt-0.5 truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                    {lastMsg?.text}
                  </p>
                  <div className="mt-1 flex items-center gap-2 text-[11px]">
                    <span className="truncate font-bold text-indigo-600 dark:text-indigo-400">
                      {thread.listingTitle}
                    </span>
                    <span className="tabular-nums shrink-0 font-extrabold text-slate-800 dark:text-slate-200">
                      {formatKRW(thread.listingPrice)}
                    </span>
                  </div>
                </div>

                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                  <SmartImage
                    src={thread.listingImage}
                    alt={thread.listingTitle}
                    className="h-full w-full object-cover"
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-full flex-col bg-[#F5F7FC] pb-20 text-slate-900 dark:bg-slate-950 dark:text-slate-100 hc:bg-black hc:text-white">
      {/* Top Chat Header (Html -> Body (1).png) */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-100 bg-white/95 px-3 py-2.5 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 hc:border-b-2 hc:border-white hc:bg-black">
        <div className="flex items-center gap-2 min-w-0">
          <button
            type="button"
            onClick={() => setViewMode('list')}
            aria-label="채팅 목록으로"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="relative h-10 w-10 shrink-0">
            <div className="h-10 w-10 overflow-hidden rounded-full ring-1 ring-indigo-100 dark:ring-slate-700">
              <SmartImage
                src={activeThread.partnerAvatar}
                alt={activeThread.partnerName}
                className="h-full w-full object-cover"
              />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-emerald-500 text-white ring-2 ring-white dark:ring-slate-900">
              <Check className="h-2.5 w-2.5 stroke-[3]" />
            </span>
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-[14.5px] font-extrabold text-slate-900 dark:text-white">
                {activeThread.partnerName}
              </span>
              <span className="shrink-0 rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-bold text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300 hc:border hc:border-yellow-400 hc:bg-black hc:text-yellow-400">
                {activeThread.partnerDept}
              </span>
            </div>
            <div className="flex items-center gap-1.5 text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              <span className="truncate">{activeThread.responseHint}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => setShowScheduleModal(true)}
            aria-label="학우 공통 공강 시간표 보기"
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Clock className="h-4.5 w-4.5" />
          </button>
          <button
            type="button"
            onClick={() => onShowToast('채팅방 알림 설정 및 거래 옵션이 열립니다.')}
            aria-label="채팅방 메뉴"
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <MoreVertical className="h-4.5 w-4.5" />
          </button>
        </div>
      </header>

      <div className="flex-1 space-y-3.5 px-4 pb-36 pt-3">
        {/* Common Free-Period Smart Matching Card (Html -> Body (1).png) */}
        <section
          aria-label="두 학우의 공통 공강 시간대 매칭"
          className="hc-card rounded-[26px] border border-indigo-100 bg-gradient-to-br from-[#EFEFFF] via-[#EEF1FF] to-[#E6EAFF] p-4 shadow-sm dark:border-indigo-900 dark:from-indigo-950/80 dark:via-slate-900 dark:to-indigo-950/60"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2.5">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white shadow-xs">
                <Sparkles className="h-4.5 w-4.5" />
              </span>
              <h2 className="text-[15.5px] font-extrabold leading-snug text-slate-900 dark:text-white">
                두 학우의 공통 공강 시간대를 발견했습니다!
              </h2>
            </div>
            <span className="shrink-0 rounded-full bg-white/90 px-2.5 py-1 text-[10.5px] font-extrabold text-indigo-600 shadow-2xs dark:bg-slate-800 dark:text-indigo-300 hc:border hc:border-yellow-400 hc:bg-black hc:text-yellow-400">
              실시간매칭
            </span>
          </div>

          <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
            서로의 학사 시간표를 비교 분석하여 양쪽 모두 이동이 가장 여유로운 최적의 직거래 틈새시간을 찾았어요.
          </p>

          <div className="mt-3 space-y-2">
            <div className="hc-surface flex items-center gap-3 rounded-2xl bg-white/95 px-3.5 py-2.5 shadow-2xs dark:bg-slate-900">
              <Calendar className="h-4.5 w-4.5 shrink-0 text-indigo-600 dark:text-indigo-400" />
              <div className="min-w-0">
                <p className="text-[10.5px] font-medium text-slate-400">추천 직거래 시간</p>
                <p className="text-[13px] font-extrabold text-slate-900 dark:text-white">
                  {activeThread.matchedSlot}{' '}
                  <span className="text-[#F95A36] dark:text-orange-400 hc:text-yellow-400">
                    {activeThread.matchedDuration}
                  </span>
                </p>
              </div>
            </div>

            <div className="hc-surface flex items-center justify-between gap-2 rounded-2xl bg-white/95 px-3.5 py-2.5 shadow-2xs dark:bg-slate-900">
              <div className="flex items-center gap-3 min-w-0">
                <Shield className="h-4.5 w-4.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                <div className="min-w-0">
                  <p className="text-[10.5px] font-medium text-slate-400">교내 안전 만남 구역</p>
                  <p className="truncate text-[13px] font-extrabold text-slate-900 dark:text-white">
                    {activeThread.matchedZone}
                  </p>
                </div>
              </div>
              <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-extrabold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                {activeThread.matchedZoneBadge}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onConfirmAppointment(activeThread.id)}
            disabled={activeThread.appointmentConfirmed}
            className={`mt-3 flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full text-sm font-extrabold transition ${
              activeThread.appointmentConfirmed
                ? 'bg-emerald-600 text-white shadow-sm hc:bg-yellow-400 hc:text-black'
                : 'bg-[#F95A36] text-white shadow-md shadow-orange-500/25 hover:bg-[#e54925] active:scale-[0.99] hc:bg-yellow-400 hc:text-black'
            }`}
          >
            <CheckCircle2 className="h-4.5 w-4.5" />
            <span>
              {activeThread.appointmentConfirmed
                ? '공강 직거래 약속 확정 완료!'
                : '이 시간으로 직거래 약속 확정하기'}
            </span>
          </button>
        </section>

        {/* Date Divider */}
        <div className="flex justify-center">
          <span className="rounded-full bg-slate-200/75 px-3.5 py-1 text-[11px] font-bold text-slate-500 dark:bg-slate-800 dark:text-slate-300">
            2026년 11월 30일 월요일
          </span>
        </div>

        {/* Safe Pay Escrow Protection Notice */}
        <div className="hc-surface flex items-start gap-2 rounded-2xl border border-indigo-100 bg-white px-3.5 py-2.5 text-[11.5px] leading-relaxed text-slate-600 shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
          <p>
            <strong className="font-extrabold text-slate-900 dark:text-white">
              {activeThread.escrowCompleted
                ? '인하 세이프 페이 구매확정 완료:'
                : '인하 세이프 페이 보호 중:'}
            </strong>{' '}
            {activeThread.escrowCompleted
              ? '현장 물품 확인 후 판매자 정산이 안전하게 완료되었습니다.'
              : '안전한 거래를 위해 인하공전 캠퍼스 내 지정 안심구역을 이용하고 계좌 직거래 시 주의하세요.'}
          </p>
        </div>

        {/* Chat Messages */}
        <div className="space-y-3">
          {activeThread.messages.map((msg) => {
            if (msg.sender === 'system') {
              return (
                <div key={msg.id} className="flex justify-center">
                  <span className="rounded-2xl bg-emerald-50 px-3.5 py-1.5 text-center text-[11.5px] font-bold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300 hc:border hc:border-yellow-400 hc:bg-black hc:text-yellow-400">
                    {msg.text}
                  </span>
                </div>
              );
            }

            if (msg.sender === 'me') {
              return (
                <div key={msg.id} className="flex items-end justify-end gap-1.5">
                  <div className="flex flex-col items-end text-[10px] text-slate-400">
                    {msg.unread && (
                      <span className="font-bold text-indigo-600 dark:text-indigo-400">
                        1
                      </span>
                    )}
                    <span>{msg.timestamp}</span>
                  </div>
                  <div className="max-w-[74%] rounded-[20px] rounded-br-md bg-indigo-600 px-3.5 py-2.5 text-[13px] font-medium leading-relaxed text-white shadow-xs hc:border-2 hc:border-yellow-400 hc:bg-black hc:text-yellow-300">
                    {msg.text}
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className="flex items-end gap-2">
                <div className="h-8 w-8 shrink-0 overflow-hidden rounded-full self-start">
                  <SmartImage
                    src={activeThread.partnerAvatar}
                    alt={msg.senderName || activeThread.partnerName}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="max-w-[74%]">
                  <p className="mb-1 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                    {msg.senderName || activeThread.partnerName}
                  </p>
                  <div className="flex items-end gap-1.5">
                    <div className="hc-surface rounded-[20px] rounded-tl-md border border-slate-100 bg-white px-3.5 py-2.5 text-[13px] font-medium leading-relaxed text-slate-800 shadow-2xs dark:border-slate-800 dark:bg-slate-900 dark:text-slate-100">
                      {msg.text}
                    </div>
                    <span className="shrink-0 text-[10px] text-slate-400">
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
          <div ref={messagesEndRef} />
        </div>

        {/* Walking Directions Campus Map Card (Html -> Body (1).png) */}
        <section className="hc-surface rounded-3xl border border-slate-100 bg-white p-3.5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
              <Navigation className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
              <span>약속 장소 도보 길찾기</span>
            </div>
            <span className="text-[11.5px] font-bold text-emerald-600 dark:text-emerald-400">
              내 강의실에서 {activeThread.walkingMinutes}분
            </span>
          </div>

          <button
            type="button"
            onClick={() => setShowDirectionsModal(true)}
            className="mt-2.5 block w-full text-left focus-visible:outline-none"
          >
            <div className="relative overflow-hidden rounded-2xl">
              <CampusSchematicMap
                selectedZoneName={activeThread.matchedZone}
                showRouteLine
                heightClass="h-28"
                captionBadge="캠퍼스 도보 안내"
              />
              <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-slate-950/85 via-slate-950/50 to-transparent px-3 py-2 text-white">
                <div className="flex items-center gap-1.5 text-[11.5px] font-bold">
                  <MapPin className="h-3.5 w-3.5 text-rose-400" />
                  <span className="truncate">{activeThread.walkingRouteDesc}</span>
                </div>
                <ChevronRight className="h-4 w-4 shrink-0" />
              </div>
            </div>
          </button>
        </section>
      </div>

      {/* Fixed Bottom Quick Replies + Message Composer */}
      <div className="fixed bottom-16 left-1/2 z-30 w-full max-w-[460px] -translate-x-1/2 border-t border-slate-100 bg-white/95 px-3 pb-2.5 pt-2 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 hc:border-t-2 hc:border-white hc:bg-black">
        <div className="no-scrollbar mb-2 flex items-center gap-1.5 overflow-x-auto pb-0.5">
          {QUICK_REPLIES.map((qr) => {
            const Icon = qr.icon;
            return (
              <button
                key={qr.id}
                type="button"
                onClick={() => handleQuickReply(qr.text)}
                className="inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-full border border-slate-200 bg-slate-50 px-3 text-[11.5px] font-bold text-slate-700 transition hover:border-indigo-300 hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 hc:border-white hc:bg-black hc:text-yellow-400 whitespace-nowrap"
              >
                <Icon className="h-3 w-3 shrink-0 text-indigo-600 dark:text-indigo-400 hc:text-yellow-400" />
                <span>{qr.text}</span>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onShowToast('현재 위치(7호관 로비) 공유 핀이 준비되었습니다.')}
            aria-label="위치 또는 사진 첨부"
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300"
          >
            <Plus className="h-5 w-5" />
          </button>

          <div className="flex flex-1 items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3.5 py-1 dark:border-slate-700 dark:bg-slate-800 hc:border-white hc:bg-black">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder="메시지 보내기..."
              className="min-h-[36px] w-full bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
            />
            <Mic className="h-4 w-4 shrink-0 text-slate-400" />
          </div>

          <button
            type="submit"
            aria-label="메시지 전송"
            className="hc-primary-btn flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* Walking Directions Modal */}
      {showDirectionsModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3 backdrop-blur-xs sm:items-center"
          role="dialog"
          aria-modal="true"
        >
          <div className="hc-surface w-full max-w-[440px] rounded-3xl bg-white p-5 shadow-2xl dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                교내 도보 길찾기 안내
              </h3>
              <button
                type="button"
                onClick={() => setShowDirectionsModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              예상 소요 시간: 약 {activeThread.walkingMinutes}분 · 목적지: {activeThread.walkingRouteDesc}
            </p>
            <div className="mt-3 space-y-2 text-xs">
              <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
                  1단계 · 출발
                </span>
                <p className="mt-0.5 text-slate-700 dark:text-slate-200">
                  현재 강의실 동 중앙 계단으로 1층 이동 후 본관 보행로 방향 직진
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
                <span className="font-extrabold text-indigo-600 dark:text-indigo-400">
                  2단계 · 횡단
                </span>
                <p className="mt-0.5 text-slate-700 dark:text-slate-200">
                  인하공전 학생광장 지나 7호관(항공관) 주 출입구 진입
                </p>
              </div>
              <div className="rounded-2xl bg-emerald-50 p-3 dark:bg-emerald-950/60">
                <span className="font-extrabold text-emerald-700 dark:text-emerald-400">
                  3단계 · 도착 (CCTV 안심존)
                </span>
                <p className="mt-0.5 text-slate-700 dark:text-slate-200">
                  1층 로비 무인프린터 &amp; 인쇄실 앞 편의의자 도착!
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowDirectionsModal(false)}
              className="hc-primary-btn mt-4 min-h-[46px] w-full rounded-2xl bg-indigo-600 text-sm font-bold text-white"
            >
              확인했어요
            </button>
          </div>
        </div>
      )}

      {/* Common Free Period Timetable Modal */}
      {showScheduleModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3 backdrop-blur-xs sm:items-center"
          role="dialog"
          aria-modal="true"
        >
          <div className="hc-surface w-full max-w-[440px] rounded-3xl bg-white p-5 shadow-2xl dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                공통 공강 시간표 비교
              </h3>
              <button
                type="button"
                onClick={() => setShowScheduleModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-2xl border border-indigo-200 bg-indigo-50/80 p-3 dark:border-indigo-800 dark:bg-indigo-950/50">
                <div>
                  <p className="font-extrabold text-indigo-700 dark:text-indigo-300">
                    목요일 12:15 ~ 12:45 (최적 매칭)
                  </p>
                  <p className="mt-0.5 text-slate-600 dark:text-slate-300">
                    두 학우 모두 3교시 종료 후 점심 공강
                  </p>
                </div>
                <span className="rounded-full bg-indigo-600 px-2.5 py-1 text-[10px] font-bold text-white">
                  추천
                </span>
              </div>
              <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800">
                <div>
                  <p className="font-bold text-slate-800 dark:text-slate-100">
                    금요일 14:00 ~ 14:30
                  </p>
                  <p className="mt-0.5 text-slate-500 dark:text-slate-400">
                    7호관 실습 종료 직후 가능
                  </p>
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setShowScheduleModal(false)}
              className="hc-primary-btn mt-4 min-h-[46px] w-full rounded-2xl bg-indigo-600 text-sm font-bold text-white"
            >
              닫기
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
