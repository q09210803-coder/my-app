import React, { useMemo, useState } from 'react';
import {
  Award,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  GraduationCap,
  Heart,
  MapPin,
  MessageSquare,
  MoreVertical,
  Share2,
  Shield,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  formatKRW,
  formatRelativeTime,
  IMG_PROFILE,
  OFFICIAL_SAFE_ZONES,
} from '../data/seedData';
import type { Listing, StudentProfile } from '../types/app';
import { CampusSchematicMap, InhaLogoBadge, SmartImage } from './CampusVisuals';

interface ProductDetailScreenProps {
  listing: Listing;
  profile: StudentProfile;
  isLiked: boolean;
  onToggleLike: (id: string) => void;
  onBack: () => void;
  onStartChat: (listing: Listing, selectedZone: string) => void;
  onSafePayComplete: (listing: Listing, selectedZone: string) => void;
  onShowToast: (message: string) => void;
}

export function ProductDetailScreen({
  listing,
  profile,
  isLiked,
  onToggleLike,
  onBack,
  onStartChat,
  onSafePayComplete,
  onShowToast,
}: ProductDetailScreenProps) {
  const gallery = useMemo(() => {
    const base = [listing.image_url, ...(listing.extra_images ?? [])].filter(Boolean);
    return Array.from(new Set(base));
  }, [listing]);

  const [photoIdx, setPhotoIdx] = useState(0);
  const [selectedZoneName, setSelectedZoneName] = useState(
    OFFICIAL_SAFE_ZONES.find((z) =>
      z.name.includes(listing.campus_zone.split(' ')[0])
    )?.name ?? OFFICIAL_SAFE_ZONES[0].name
  );
  const [showSellerModal, setShowSellerModal] = useState(false);
  const [showSafePayModal, setShowSafePayModal] = useState(false);
  const [payProcessing, setPayProcessing] = useState(false);
  const [payDone, setPayDone] = useState(false);

  const mannerScore = listing.seller_manner_score ?? 4.4;
  const discountPct =
    listing.original_price_krw && listing.original_price_krw > listing.price_krw
      ? Math.round((1 - listing.price_krw / listing.original_price_krw) * 100)
      : 65;

  const displayLikes = (listing.likes_count ?? 14) + (isLiked ? 1 : 0);
  const detailZones = OFFICIAL_SAFE_ZONES.slice(0, 3);

  const handleConfirmSafePay = () => {
    setPayProcessing(true);
    setTimeout(() => {
      setPayProcessing(false);
      setPayDone(true);
      onSafePayComplete(listing, selectedZoneName);
    }, 800);
  };

  return (
    <div className="relative flex min-h-full flex-col bg-[#F7F8FC] pb-24 text-slate-900 dark:bg-slate-950 dark:text-slate-100 hc:bg-black hc:text-white">
      {/* Top Bar (Html -> Body.jpg) */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-100 bg-white/95 px-3 py-2.5 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 hc:border-b-2 hc:border-white hc:bg-black">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="뒤로가기"
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <InhaLogoBadge size={30} />
          <span className="ml-1 text-[15px] font-extrabold tracking-tight text-slate-900 dark:text-white">
            Product Detail
          </span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onShowToast('매물 링크가 클립보드에 복사되었어요.')}
            aria-label="공유하기"
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Share2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => onShowToast('허위/외부인 매물 신고가 접수 메뉴로 연결됩니다.')}
            aria-label="더보기"
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <MoreVertical className="h-4 w-4" />
          </button>
          <div className="ml-1 h-8 w-8 overflow-hidden rounded-full ring-1 ring-slate-200 dark:ring-slate-700">
            <SmartImage
              src={profile.avatarUrl}
              alt={profile.name}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </header>

      {/* Image Carousel */}
      <div className="relative aspect-[16/11] w-full bg-slate-200 dark:bg-slate-800">
        <SmartImage
          src={gallery[photoIdx] || listing.image_url}
          alt={listing.title}
          category={listing.category}
          className="h-full w-full object-cover"
        />

        {gallery.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setPhotoIdx((prev) => (prev - 1 + gallery.length) % gallery.length)
              }
              aria-label="이전 사진"
              className="absolute left-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-xs transition hover:bg-black/60"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => setPhotoIdx((prev) => (prev + 1) % gallery.length)}
              aria-label="다음 사진"
              className="absolute right-3 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-xs transition hover:bg-black/60"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        <span className="tabular-nums absolute bottom-3 right-3 rounded-full bg-black/65 px-2.5 py-1 text-[11px] font-bold text-white">
          {photoIdx + 1} / {Math.max(gallery.length, 1)}
        </span>
      </div>

      <div className="space-y-4 px-4 pt-4">
        {/* Seller Card & Manner Score */}
        <section className="hc-surface rounded-3xl border border-slate-100 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative h-12 w-12 shrink-0">
                <div className="h-12 w-12 overflow-hidden rounded-full bg-indigo-100 ring-2 ring-indigo-100 dark:ring-slate-700">
                  <SmartImage
                    src={IMG_PROFILE}
                    alt={listing.seller_name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-indigo-600 text-white ring-2 ring-white dark:ring-slate-900">
                  <Check className="h-3 w-3 stroke-[3]" />
                </span>
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="truncate text-[15px] font-extrabold text-slate-900 dark:text-white">
                    {listing.seller_name}
                  </span>
                  <span className="truncate text-xs font-medium text-slate-500 dark:text-slate-400">
                    {listing.seller_dept} {listing.seller_year ?? '23학번'}
                  </span>
                </div>

                <div className="mt-1 inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-[11px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 hc:border hc:border-yellow-400 hc:bg-black hc:text-yellow-400">
                  <GraduationCap className="h-3 w-3" />
                  <span>인하공전 학생증 인증 완료 ✓</span>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setShowSellerModal(true)}
              className="min-h-[34px] shrink-0 rounded-xl bg-indigo-50 px-3 text-xs font-bold text-indigo-600 transition hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-300"
            >
              프로필
            </button>
          </div>

          <div className="mt-3.5 border-t border-slate-100 pt-3 dark:border-slate-800">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <Award className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  매너학점
                </span>
                <span className="tabular-nums text-[15px] font-extrabold text-indigo-600 dark:text-indigo-400 hc:text-yellow-400">
                  {mannerScore.toFixed(1)}
                </span>
                <span className="tabular-nums text-xs text-slate-400">/ 4.5 (A+)</span>
              </div>
              <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300">
                신뢰도 최고 우수 🎓
              </span>
            </div>

            <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                style={{ width: `${Math.min(100, (mannerScore / 4.5) * 100)}%` }}
                className="h-full rounded-full bg-gradient-to-r from-indigo-600 to-purple-500 hc:bg-yellow-400"
              />
            </div>
          </div>
        </section>

        {/* Product Info Card */}
        <section className="hc-surface rounded-3xl border border-slate-100 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <span className="rounded-md bg-indigo-50 px-2 py-0.5 text-[11px] font-extrabold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 hc:border hc:border-yellow-400 hc:bg-black hc:text-yellow-400">
                {listing.urgency_badge || listing.category}
              </span>
              <span>
                {listing.seller_dept} · {formatRelativeTime(listing.created_at)}
              </span>
            </div>
            <div className="flex items-center gap-2.5 tabular-nums">
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" />
                {listing.views_count ?? 142}
              </span>
              <span className="inline-flex items-center gap-1">
                <Heart className="h-3.5 w-3.5" />
                {displayLikes}
              </span>
            </div>
          </div>

          <h1 className="mt-2.5 text-[19px] font-extrabold leading-snug tracking-tight text-slate-900 dark:text-white">
            {listing.title}
          </h1>

          <div className="mt-2.5 flex items-center gap-2.5">
            <span className="tabular-nums text-[24px] font-extrabold tracking-tight text-slate-900 dark:text-white hc:text-yellow-400">
              {formatKRW(listing.price_krw)}
            </span>
            <span className="rounded-full bg-[#F95A36] px-2.5 py-0.5 text-[11px] font-extrabold text-white hc:border hc:border-yellow-400 hc:bg-black hc:text-yellow-400">
              정가 대비 {discountPct}% 저렴
            </span>
          </div>

          <div className="mt-3 flex flex-wrap gap-1.5">
            {(
              listing.tags ?? [
                listing.condition_status,
                listing.free_period_slot,
                listing.safe_pay_enabled ? '인하 세이프 페이 가능' : '현장 직거래',
              ]
            ).map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-indigo-50/90 px-3 py-1 text-[11.5px] font-semibold text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300 hc:border hc:border-white hc:bg-black hc:text-white"
              >
                {tag}
              </span>
            ))}
          </div>

          <p className="mt-4 whitespace-pre-line text-[13.5px] leading-relaxed text-slate-700 dark:text-slate-300">
            {listing.description ||
              `${listing.seller_dept} 학우가 직접 사용하던 깨끗한 매물입니다. 상태는 '${listing.condition_status}'이며, ${listing.campus_zone}에서 공강 시간(${listing.free_period_slot})에 직거래 가능합니다!`}
          </p>
        </section>

        {/* Official Campus Safe Trading Zones (Html -> Body.jpg) */}
        <section className="hc-surface rounded-3xl border border-slate-100 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-start justify-between gap-2">
            <div>
              <div className="flex items-center gap-1.5">
                <Shield className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                <h2 className="text-[15px] font-extrabold text-slate-900 dark:text-white">
                  인하공전 공인 안전 직거래 구역
                </h2>
              </div>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                캠퍼스 방범 CCTV 및 안내요원이 항시 상주하는 안전 지정소
              </p>
            </div>
            <span className="shrink-0 rounded-full bg-emerald-500 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
              CCTV 24h
            </span>
          </div>

          <div className="mt-3">
            <CampusSchematicMap
              selectedZoneName={selectedZoneName}
              zones={detailZones}
              onSelectZone={(z) => setSelectedZoneName(z.name)}
              heightClass="h-36"
              captionBadge="인하공전 캠퍼스맵"
            />
          </div>

          <div className="mt-3 space-y-2">
            {detailZones.map((zone) => {
              const selected = selectedZoneName === zone.name;
              return (
                <button
                  key={zone.id}
                  type="button"
                  onClick={() => setSelectedZoneName(zone.name)}
                  className={`flex min-h-[60px] w-full items-center justify-between gap-3 rounded-2xl border p-3 text-left transition ${
                    selected
                      ? 'border-indigo-500 bg-indigo-50/70 dark:border-indigo-500 dark:bg-indigo-950/50 hc:border-yellow-400 hc:bg-black'
                      : 'border-slate-100 bg-slate-50/70 hover:border-indigo-200 dark:border-slate-800 dark:bg-slate-800/60'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
                        selected
                          ? 'bg-indigo-600 text-white hc:bg-yellow-400 hc:text-black'
                          : 'border-2 border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-900'
                      }`}
                    >
                      {selected && <Check className="h-3 w-3 stroke-[3]" />}
                    </span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-[13px] font-extrabold text-slate-900 dark:text-white">
                          {zone.name}
                        </span>
                        {zone.badge && (
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                              zone.badgeTone === 'emerald'
                                ? 'bg-emerald-500 text-white'
                                : 'bg-indigo-600 text-white'
                            }`}
                          >
                            {zone.badge}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                        {zone.description}
                      </p>
                    </div>
                  </div>
                  <MapPin
                    className={`h-4 w-4 shrink-0 ${
                      selected ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'
                    }`}
                  />
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex items-center gap-2 rounded-2xl bg-indigo-50/80 px-3.5 py-2.5 text-xs dark:bg-indigo-950/40">
            <Clock className="h-4 w-4 shrink-0 text-indigo-600 dark:text-indigo-400" />
            <span className="text-slate-600 dark:text-slate-300">
              추천 직거래 시간:{' '}
              <strong className="font-extrabold text-indigo-700 dark:text-indigo-300 hc:text-yellow-400">
                {listing.free_period_slot}
              </strong>
            </span>
          </div>
        </section>

        {/* Safe Pay Escrow Info */}
        <div className="flex items-start gap-2.5 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-3.5 text-xs leading-relaxed text-slate-600 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-slate-300">
          <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
          <p>
            물품 수령 후 구매확정 시 판매자에게 대금이 정산되는{' '}
            <strong className="font-bold text-slate-900 dark:text-white">
              인하 세이프 페이
            </strong>{' '}
            시스템입니다.
          </p>
        </div>
      </div>

      {/* Sticky Bottom CTA Bar (Html -> Body.jpg) */}
      <div className="fixed bottom-0 left-1/2 z-40 flex w-full max-w-[460px] -translate-x-1/2 items-center gap-2.5 border-t border-slate-100 bg-white/95 px-4 py-3 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 hc:border-t-2 hc:border-white hc:bg-black">
        <button
          type="button"
          onClick={() => onToggleLike(listing.id)}
          aria-label="관심 매물 찜하기"
          className={`flex h-12 w-12 shrink-0 flex-col items-center justify-center rounded-2xl border transition ${
            isLiked
              ? 'border-rose-200 bg-rose-50 text-rose-500 dark:border-rose-900 dark:bg-rose-950/60'
              : 'border-slate-200 bg-white text-slate-500 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300'
          }`}
        >
          <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
          <span className="tabular-nums mt-0.5 text-[10px] font-bold">{displayLikes}</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setPayDone(false);
            setShowSafePayModal(true);
          }}
          className="flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-full bg-indigo-50 px-3 text-[13.5px] font-extrabold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-200 hc:border hc:border-white hc:bg-black hc:text-white"
        >
          <ShieldCheck className="h-4 w-4 shrink-0" />
          <span>안전송금 결제</span>
        </button>

        <button
          type="button"
          onClick={() => onStartChat(listing, selectedZoneName)}
          className="hc-primary-btn flex min-h-[48px] flex-[1.25] items-center justify-center gap-1.5 rounded-full bg-indigo-600 px-4 text-[13.5px] font-extrabold text-white shadow-md shadow-indigo-600/25 transition hover:bg-indigo-700"
        >
          <MessageSquare className="h-4 w-4 shrink-0" />
          <span>직거래 약속잡기</span>
        </button>
      </div>

      {/* Seller Mini Profile Modal */}
      {showSellerModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3 backdrop-blur-xs sm:items-center"
          role="dialog"
          aria-modal="true"
        >
          <div className="hc-surface w-full max-w-[440px] rounded-3xl bg-white p-5 shadow-2xl dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                학우 판매자 정보
              </h3>
              <button
                type="button"
                onClick={() => setShowSellerModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 flex items-center gap-3">
              <div className="h-14 w-14 overflow-hidden rounded-full">
                <SmartImage
                  src={IMG_PROFILE}
                  alt={listing.seller_name}
                  className="h-full w-full object-cover"
                />
              </div>
              <div>
                <p className="text-base font-extrabold">{listing.seller_name}</p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {listing.seller_dept} {listing.seller_year ?? '23학번'} · @itc.ac.kr 인증 완료
                </p>
              </div>
            </div>
            <div className="mt-4 grid grid-cols-3 gap-2 text-center">
              <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
                <p className="text-[11px] text-slate-400">매너학점</p>
                <p className="tabular-nums mt-1 text-base font-extrabold text-indigo-600 dark:text-indigo-400">
                  {mannerScore.toFixed(2)}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
                <p className="text-[11px] text-slate-400">약속 준수</p>
                <p className="tabular-nums mt-1 text-base font-extrabold text-emerald-600 dark:text-emerald-400">
                  100%
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-3 dark:bg-slate-800">
                <p className="text-[11px] text-slate-400">평균 응답</p>
                <p className="tabular-nums mt-1 text-base font-extrabold text-orange-500">
                  2분 이내
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                setShowSellerModal(false);
                onStartChat(listing, selectedZoneName);
              }}
              className="hc-primary-btn mt-4 min-h-[48px] w-full rounded-2xl bg-indigo-600 text-sm font-bold text-white"
            >
              이 학우와 바로 채팅하기
            </button>
          </div>
        </div>
      )}

      {/* Safe Pay Escrow Modal */}
      {showSafePayModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 backdrop-blur-xs sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label="인하 세이프 페이 안전송금"
        >
          <div className="hc-surface w-full max-w-[440px] rounded-3xl bg-white p-5 shadow-2xl dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  인하 세이프 페이 안전결제
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowSafePayModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!payDone ? (
              <>
                <div className="mt-4 rounded-2xl border border-slate-100 bg-slate-50 p-3.5 dark:border-slate-800 dark:bg-slate-800">
                  <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                    결제 상품
                  </p>
                  <p className="mt-1 text-sm font-extrabold text-slate-900 dark:text-white">
                    {listing.title}
                  </p>
                  <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 text-xs dark:border-slate-700">
                    <span>직거래 장소</span>
                    <span className="font-bold text-indigo-600 dark:text-indigo-400">
                      {selectedZoneName}
                    </span>
                  </div>
                  <div className="mt-1.5 flex items-center justify-between text-xs">
                    <span>에스크로 안전 수수료</span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      인하학우 0원 (무료)
                    </span>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-slate-200 pt-2 dark:border-slate-700">
                    <span className="text-xs font-bold">총 예치 금액</span>
                    <span className="tabular-nums text-lg font-extrabold text-slate-900 dark:text-white">
                      {formatKRW(listing.price_krw)}
                    </span>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleConfirmSafePay}
                  disabled={payProcessing}
                  className="hc-primary-btn mt-4 min-h-[50px] w-full rounded-full bg-indigo-600 text-sm font-extrabold text-white shadow-md"
                >
                  {payProcessing
                    ? '에스크로 안전 계좌 예치 중...'
                    : `${formatKRW(listing.price_krw)} 안전송금 예치하기`}
                </button>
              </>
            ) : (
              <div className="py-4 text-center">
                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                  <Check className="h-7 w-7 stroke-[3]" />
                </div>
                <h4 className="mt-3 text-base font-extrabold text-slate-900 dark:text-white">
                  세이프 페이 에스크로 예치 완료!
                </h4>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
                  {selectedZoneName}에서 물건을 직접 확인한 뒤 채팅방에서 구매확정을 누르면 판매자에게 정산됩니다.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setShowSafePayModal(false);
                    onStartChat(listing, selectedZoneName);
                  }}
                  className="hc-primary-btn mt-4 min-h-[48px] w-full rounded-full bg-indigo-600 text-sm font-bold text-white"
                >
                  채팅방에서 공강 직거래 시간 맞추기
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
