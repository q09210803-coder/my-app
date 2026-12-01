import React, { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Barcode,
  Camera,
  Check,
  Clock,
  Flame,
  Lock,
  MapPin,
  Shield,
  Video,
  X,
} from 'lucide-react';
import {
  BARCODE_TEXTBOOK_PRESETS,
  CONDITION_OPTIONS,
  FREE_PERIOD_PRESETS,
  IMG_AERO_NOTES,
  IMG_CABIN_JACKET,
  IMG_CALIPERS,
  IMG_C_BOOK,
  IMG_WIRE_TWISTER,
  OFFICIAL_SAFE_ZONES,
} from '../data/seedData';
import type { NewListingInput } from '../lib/supabase';
import type { Listing, StudentProfile } from '../types/app';
import { CampusSchematicMap, SmartImage } from './CampusVisuals';

interface CreateListingModalProps {
  profile: StudentProfile;
  onClose: () => void;
  onSubmitListing: (
    payload: NewListingInput,
    extras: Partial<Listing>
  ) => Promise<void>;
  onShowToast: (message: string) => void;
}

const DRAFT_KEY = 'inhatc_market_listing_draft_v1';

const SELL_CATEGORIES = [
  { id: '실습기자재', label: '🛠️ 실습기자재' },
  { id: '전공서적', label: '📚 전공서적' },
  { id: '실습복/어피', label: '✈️ 실습복/어피' },
  { id: '노트북/전자', label: '💻 노트북/전자' },
];

const SAMPLE_PRESET_IMAGES = [
  { label: '실습 공구', url: IMG_WIRE_TWISTER },
  { label: '어피 자켓', url: IMG_CABIN_JACKET },
  { label: '전공 교재', url: IMG_AERO_NOTES },
  { label: 'C언어 책', url: IMG_C_BOOK },
  { label: '캘리퍼스', url: IMG_CALIPERS },
];

export function CreateListingModal({
  profile,
  onClose,
  onSubmitListing,
  onShowToast,
}: CreateListingModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [images, setImages] = useState<string[]>([
    IMG_WIRE_TWISTER,
    IMG_CABIN_JACKET,
    IMG_AERO_NOTES,
  ]);
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [showPhotoAdder, setShowPhotoAdder] = useState(false);

  const [title, setTitle] = useState('2학기 항공전자실습 공구세트 (상태 A급)');
  const [category, setCategory] = useState('실습기자재');
  const [priceStr, setPriceStr] = useState('35000');
  const [coolDealEnabled, setCoolDealEnabled] = useState(true);
  const [condition, setCondition] = useState('필기/사용감 없음');
  const [campusZone, setCampusZone] = useState('인하공전 7호관 1층 로비');
  const [showZonePicker, setShowZonePicker] = useState(false);
  const [freePeriodSlot, setFreePeriodSlot] = useState('화 / 목 점심시간 (12:00 ~ 13:30)');
  const [showSlotPicker, setShowSlotPicker] = useState(false);
  const [safePayEnabled, setSafePayEnabled] = useState(true);
  const [description, setDescription] = useState(
    '1학기 수업 때만 조심히 사용했던 실습 세트입니다. 테스터기 건전지 교체되어 있고 공구 박스 상태 온전합니다. 7호관 로비에서 시간 조율 가능해요!'
  );
  const [urgencyBadge, setUrgencyBadge] = useState<string>('안심직거래');

  const [showBarcodeModal, setShowBarcodeModal] = useState(false);
  const [customIsbn, setCustomIsbn] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(DRAFT_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Record<string, unknown>;
        if (typeof parsed.title === 'string' && parsed.title.trim()) {
          setTitle(parsed.title);
          if (typeof parsed.category === 'string') setCategory(parsed.category);
          if (typeof parsed.priceStr === 'string') setPriceStr(parsed.priceStr);
          if (typeof parsed.condition === 'string') setCondition(parsed.condition);
          if (typeof parsed.campusZone === 'string') setCampusZone(parsed.campusZone);
          if (typeof parsed.freePeriodSlot === 'string') setFreePeriodSlot(parsed.freePeriodSlot);
          if (typeof parsed.description === 'string') setDescription(parsed.description);
        }
      }
    } catch {
      // ignore invalid draft
    }
  }, []);

  const handleSaveDraft = () => {
    try {
      localStorage.setItem(
        DRAFT_KEY,
        JSON.stringify({
          title,
          category,
          priceStr,
          condition,
          campusZone,
          freePeriodSlot,
          description,
        })
      );
      onShowToast('작성 중인 매물이 임시저장되었어요.');
    } catch {
      onShowToast('임시저장을 완료했어요.');
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImages((prev) => [reader.result as string, ...prev].slice(0, 10));
        setShowPhotoAdder(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAddUrlImage = () => {
    const trimmed = imageUrlInput.trim();
    if (!trimmed) return;
    setImages((prev) => [trimmed, ...prev].slice(0, 10));
    setImageUrlInput('');
    setShowPhotoAdder(false);
  };

  const handleApplyBarcodePreset = (preset: (typeof BARCODE_TEXTBOOK_PRESETS)[number]) => {
    setTitle(preset.title.slice(0, 40));
    setCategory(preset.category);
    setPriceStr(String(preset.suggestedPrice));
    setCondition(preset.condition);
    setDescription(preset.description);
    setImages((prev) => [IMG_AERO_NOTES, ...prev.filter((i) => i !== IMG_AERO_NOTES)].slice(0, 10));
    setUrgencyBadge('전공필수 서적');
    setShowBarcodeModal(false);
    onShowToast(`바코드(${preset.isbn}) 교재 정보가 자동 입력되었습니다!`);
  };

  const handleCustomIsbnScan = () => {
    const clean = customIsbn.trim() || '979-11-6224-512-4';
    handleApplyBarcodePreset({
      isbn: clean,
      title: '공학도를 위한 응용역학 & CAD 실무 (최신판)',
      category: '전공서적',
      originalPrice: 34000,
      suggestedPrice: 19000,
      condition: '필기/사용감 없음',
      description: `ISBN ${clean} 바코드 스캔으로 자동 등록된 인하공전 전공 교재입니다. 깨끗하게 사용했습니다.`,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(priceStr.replace(/[^0-9]/g, ''));
    if (!title.trim()) {
      setFormError('글 제목을 입력해 주세요.');
      return;
    }
    if (!numericPrice || numericPrice < 100) {
      setFormError('올바른 판매 가격(100원 이상)을 입력해 주세요.');
      return;
    }

    setFormError(null);
    setSubmitting(true);

    const primaryImage = images[0] || IMG_AERO_NOTES;
    const cleanZone = campusZone.replace(/^인하공전\s*/, '');

    const payload: NewListingInput = {
      title: title.trim(),
      price_krw: numericPrice,
      category,
      seller_name: profile.name,
      seller_dept: profile.department,
      campus_zone: cleanZone,
      condition_status: condition,
      urgency_badge:
        condition === '미개봉 새제품'
          ? '새제품'
          : safePayEnabled
          ? urgencyBadge || '안심직거래'
          : '직거래',
      free_period_slot: freePeriodSlot,
      safe_pay_enabled: safePayEnabled,
      image_url: primaryImage,
    };

    await onSubmitListing(payload, {
      description: description.trim(),
      seller_year: profile.classYear,
      seller_manner_score: profile.mannerScore,
      cool_deal_enabled: coolDealEnabled,
      extra_images: images,
      likes_count: 0,
      chats_count: 0,
      views_count: 1,
      tags: [condition, safePayEnabled ? '세이프 페이 가능' : '현장 직거래', cleanZone],
    });

    try {
      localStorage.removeItem(DRAFT_KEY);
    } catch {
      // ignore
    }
    setSubmitting(false);
  };

  const formattedPrice = Number(priceStr.replace(/[^0-9]/g, '') || 0).toLocaleString('ko-KR');

  return (
    <div className="flex min-h-full flex-col bg-[#F7F8FC] text-slate-900 dark:bg-slate-950 dark:text-slate-100 hc:bg-black hc:text-white">
      {/* Top Bar (Html -> Body (2).png) */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-100 bg-white/95 px-4 py-3 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 hc:border-b-2 hc:border-white hc:bg-black">
        <button
          type="button"
          onClick={onClose}
          aria-label="닫기"
          className="flex h-10 w-10 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
        >
          <X className="h-5 w-5" />
        </button>

        <h1 className="text-[16px] font-extrabold text-slate-900 dark:text-white">
          내 물건 판매하기
        </h1>

        <button
          type="button"
          onClick={handleSaveDraft}
          className="min-h-[36px] rounded-xl px-2.5 text-xs font-bold text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-slate-800 hc:text-yellow-400"
        >
          임시저장
        </button>
      </header>

      <form onSubmit={handleSubmit} className="flex-1 space-y-5 px-4 pb-32 pt-4">
        {/* Photo Registration */}
        <section>
          <div className="flex items-start justify-between gap-2">
            <div>
              <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                사진 등록
              </span>
              <span className="tabular-nums ml-1.5 text-sm font-extrabold text-indigo-600 dark:text-indigo-400 hc:text-yellow-400">
                {images.length}/10
              </span>
            </div>
            <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-500">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>실습복/공구는 손상 부위 확대 필수</span>
            </p>
          </div>

          <div className="no-scrollbar mt-2.5 flex items-center gap-2.5 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setShowPhotoAdder((v) => !v)}
              className="flex h-20 w-20 shrink-0 flex-col items-center justify-center gap-1 rounded-2xl border border-indigo-200 bg-white text-indigo-600 shadow-2xs transition hover:bg-indigo-50 dark:border-slate-700 dark:bg-slate-900 dark:text-indigo-400 hc:border-yellow-400 hc:bg-black hc:text-yellow-400"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-indigo-50 dark:bg-indigo-950">
                <Camera className="h-4 w-4" />
              </span>
              <span className="text-[11px] font-bold">사진 추가</span>
            </button>

            {images.map((imgUrl, idx) => (
              <div
                key={`${imgUrl}-${idx}`}
                className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
              >
                <SmartImage
                  src={imgUrl}
                  alt={`상품 사진 ${idx + 1}`}
                  className="h-full w-full object-cover"
                />
                {idx === 0 && (
                  <span className="absolute bottom-1 left-1 rounded-md bg-slate-900/80 px-1.5 py-0.5 text-[10px] font-bold text-white">
                    대표
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                  aria-label="사진 삭제"
                  className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-white shadow-xs"
                >
                  <X className="h-3 w-3" />
                </button>
              </div>
            ))}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />

          {showPhotoAdder && (
            <div className="hc-surface mt-2.5 rounded-2xl border border-indigo-100 bg-white p-3 shadow-xs dark:border-slate-700 dark:bg-slate-900">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[38px] rounded-xl bg-indigo-50 px-3 text-xs font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300"
                >
                  기기에서 사진 선택
                </button>
                {SAMPLE_PRESET_IMAGES.map((sample) => (
                  <button
                    key={sample.label}
                    type="button"
                    onClick={() => {
                      setImages((prev) => [sample.url, ...prev].slice(0, 10));
                      setShowPhotoAdder(false);
                    }}
                    className="min-h-[38px] rounded-xl border border-slate-200 px-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                  >
                    + {sample.label}
                  </button>
                ))}
              </div>
              <div className="mt-2.5 flex gap-2">
                <input
                  type="url"
                  value={imageUrlInput}
                  onChange={(e) => setImageUrlInput(e.target.value)}
                  placeholder="또는 이미지 URL 직접 붙여넣기 (https://...)"
                  className="min-h-[38px] flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                <button
                  type="button"
                  onClick={handleAddUrlImage}
                  className="hc-primary-btn min-h-[38px] rounded-xl bg-indigo-600 px-3.5 text-xs font-bold text-white"
                >
                  추가
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Textbook Barcode Scanner Card */}
        <section className="hc-card flex items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-gradient-to-r from-indigo-50 via-[#EFF3FF] to-purple-50 p-3.5 dark:border-indigo-900 dark:from-indigo-950/60 dark:to-slate-900">
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5 text-xs font-extrabold text-indigo-700 dark:text-indigo-300 hc:text-yellow-400">
              <Barcode className="h-4 w-4 shrink-0" />
              <span>전공서적 바코드 스캔하기</span>
            </div>
            <p className="mt-1 text-[11.5px] leading-snug text-slate-600 dark:text-slate-300">
              책 뒤 바코드를 비추면 교재명과 정가가 1초 만에 자동 완성됩니다!
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowBarcodeModal(true)}
            className="hc-primary-btn inline-flex min-h-[40px] shrink-0 items-center gap-1.5 rounded-full bg-indigo-600 px-4 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700"
          >
            <Barcode className="h-3.5 w-3.5" />
            <span>스캔</span>
          </button>
        </section>

        {/* Title */}
        <section>
          <div className="flex items-center justify-between">
            <label
              htmlFor="sell-title"
              className="text-sm font-extrabold text-slate-900 dark:text-white"
            >
              글 제목 <span className="text-rose-500">*</span>
            </label>
            <span className="tabular-nums text-[11px] font-medium text-slate-400">
              {title.length}/40자
            </span>
          </div>
          <div className="mt-2 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-3.5 py-1.5 focus-within:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 hc:border-white hc:bg-black">
            <input
              id="sell-title"
              type="text"
              maxLength={40}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="예: C언어 콘서트 개정판, 항공과 동복 어피 자켓"
              className="min-h-[40px] flex-1 bg-transparent text-sm font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
            />
            {title && (
              <button
                type="button"
                onClick={() => setTitle('')}
                aria-label="제목 지우기"
                className="p-1 text-slate-400 hover:text-slate-600"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </section>

        {/* Category Selection */}
        <section>
          <p className="text-sm font-extrabold text-slate-900 dark:text-white">
            카테고리 선택 <span className="text-rose-500">*</span>
          </p>
          <div className="no-scrollbar mt-2 flex items-center gap-2 overflow-x-auto pb-1">
            {SELL_CATEGORIES.map((cat) => {
              const active = category === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategory(cat.id)}
                  className={`inline-flex min-h-[40px] shrink-0 items-center gap-1 rounded-full px-4 text-[13px] font-bold transition whitespace-nowrap ${
                    active
                      ? 'bg-indigo-600 text-white shadow-sm hc:bg-yellow-400 hc:text-black'
                      : 'border border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  <span>{cat.label}</span>
                  {active && <Check className="h-3.5 w-3.5" />}
                </button>
              );
            })}
          </div>
        </section>

        {/* Price + Cool Deal Toggle */}
        <section>
          <label
            htmlFor="sell-price"
            className="text-sm font-extrabold text-slate-900 dark:text-white"
          >
            판매 가격 <span className="text-rose-500">*</span>
          </label>
          <div className="mt-2 flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-1.5 focus-within:border-indigo-500 dark:border-slate-700 dark:bg-slate-900 hc:border-white hc:bg-black">
            <span className="text-base font-extrabold text-indigo-600 dark:text-indigo-400 hc:text-yellow-400">
              ₩
            </span>
            <input
              id="sell-price"
              type="text"
              inputMode="numeric"
              value={formattedPrice}
              onChange={(e) => setPriceStr(e.target.value.replace(/[^0-9]/g, ''))}
              className="tabular-nums min-h-[42px] flex-1 bg-transparent text-base font-extrabold text-slate-900 focus:outline-none dark:text-white"
            />
            <span className="text-sm font-semibold text-slate-400">원</span>
          </div>

          <button
            type="button"
            onClick={() => setCoolDealEnabled((v) => !v)}
            className="hc-surface mt-2.5 flex w-full items-center justify-between gap-3 rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left dark:border-slate-800 dark:bg-slate-900"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-rose-50 text-rose-500 dark:bg-rose-950">
                <Flame className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[13px] font-bold text-slate-900 dark:text-white">
                  학우 간 쿨거래 가격 제안 받기
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  즉시 수락 가능한 할인 제안을 허용합니다
                </p>
              </div>
            </div>
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition ${
                coolDealEnabled
                  ? 'border-indigo-600 bg-indigo-600 text-white hc:border-yellow-400 hc:bg-yellow-400 hc:text-black'
                  : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800'
              }`}
            >
              {coolDealEnabled && <Check className="h-4 w-4 stroke-[3]" />}
            </span>
          </button>
        </section>

        {/* Condition Selection */}
        <section>
          <div className="flex items-center justify-between">
            <p className="text-sm font-extrabold text-slate-900 dark:text-white">
              물품 상태 선택 <span className="text-rose-500">*</span>
            </p>
            <span className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400 hc:text-yellow-400">
              솔직할수록 빠른 매칭
            </span>
          </div>

          <div className="mt-2 grid grid-cols-2 gap-2">
            {CONDITION_OPTIONS.map((opt) => {
              const active = condition === opt;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setCondition(opt)}
                  className={`flex min-h-[46px] items-center justify-between rounded-2xl border px-3.5 text-xs font-bold transition ${
                    active
                      ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs hc:border-yellow-400 hc:bg-yellow-400 hc:text-black'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-200 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200'
                  }`}
                >
                  <span>{opt}</span>
                  <span
                    className={`flex h-4 w-4 items-center justify-center rounded-full ${
                      active
                        ? 'bg-white/25 text-white hc:bg-black hc:text-yellow-400'
                        : 'bg-indigo-50 dark:bg-slate-800'
                    }`}
                  >
                    {active && <Check className="h-3 w-3" />}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Campus Safe Trading Conditions */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
              캠퍼스 직거래 조건
            </h2>
            <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 hc:border hc:border-emerald-400 hc:bg-black">
              안심 거래 보장
            </span>
          </div>

          {/* Recommended Meeting Zone */}
          <div className="hc-surface rounded-3xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-start gap-2.5">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-400">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-[11px] font-medium text-slate-400">추천 거래 장소</p>
                  <p className="text-sm font-extrabold text-slate-900 dark:text-white">
                    {campusZone}
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1 text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                    <Video className="h-3 w-3" />
                    <span>CCTV 모니터링 안전구역</span>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowZonePicker((v) => !v)}
                className="min-h-[34px] rounded-xl bg-indigo-50 px-3 text-xs font-bold text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300"
              >
                변경
              </button>
            </div>

            {showZonePicker && (
              <div className="mt-3 flex flex-wrap gap-1.5">
                {OFFICIAL_SAFE_ZONES.map((z) => (
                  <button
                    key={z.id}
                    type="button"
                    onClick={() => {
                      setCampusZone(`인하공전 ${z.name.replace('인하공전 ', '')}`);
                      setShowZonePicker(false);
                    }}
                    className={`rounded-xl px-2.5 py-1.5 text-xs font-bold transition ${
                      campusZone.includes(z.shortName.split(' ')[0])
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {z.name}
                  </button>
                ))}
              </div>
            )}

            <div className="mt-3">
              <CampusSchematicMap
                selectedZoneName={campusZone}
                zones={OFFICIAL_SAFE_ZONES.slice(0, 4)}
                onSelectZone={(z) =>
                  setCampusZone(`인하공전 ${z.name.replace('인하공전 ', '')}`)
                }
                heightClass="h-28"
                captionBadge="학내 공식 인증 스팟"
              />
            </div>
          </div>

          {/* Available Free-Period Slot */}
          <div className="hc-surface rounded-2xl border border-slate-200/80 bg-white p-3.5 dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-orange-50 text-orange-600 dark:bg-orange-950 dark:text-orange-400">
                  <Clock className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-medium text-slate-400">
                      거래 가능 공강시간
                    </span>
                    <span className="rounded bg-indigo-50 px-1.5 py-0.5 text-[10px] font-bold text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                      추천 공강대
                    </span>
                  </div>
                  <p className="truncate text-xs font-extrabold text-slate-900 dark:text-white">
                    {freePeriodSlot}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowSlotPicker((v) => !v)}
                className="min-h-[34px] shrink-0 rounded-xl bg-indigo-50 px-3 text-xs font-bold text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300"
              >
                설정
              </button>
            </div>

            {showSlotPicker && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {FREE_PERIOD_PRESETS.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => {
                      setFreePeriodSlot(slot);
                      setShowSlotPicker(false);
                    }}
                    className={`rounded-xl px-2.5 py-1.5 text-[11px] font-bold ${
                      freePeriodSlot === slot
                        ? 'bg-indigo-600 text-white'
                        : 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {slot}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Safe Pay Escrow Toggle */}
          <button
            type="button"
            onClick={() => setSafePayEnabled((v) => !v)}
            className="hc-surface flex w-full items-center justify-between gap-3 rounded-2xl border border-indigo-100 bg-indigo-50/70 p-3.5 text-left dark:border-indigo-900 dark:bg-indigo-950/40"
          >
            <div className="flex items-center gap-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <Shield className="h-4 w-4" />
              </span>
              <div>
                <p className="text-[13px] font-extrabold text-slate-900 dark:text-white">
                  인하 세이프 페이로 안전거래
                </p>
                <p className="text-[11px] text-slate-600 dark:text-slate-300">
                  구매 확정 전까지 대금을 안전하게 보호해요
                </p>
              </div>
            </div>
            <span
              className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border transition ${
                safePayEnabled
                  ? 'border-indigo-600 bg-indigo-600 text-white hc:border-yellow-400 hc:bg-yellow-400 hc:text-black'
                  : 'border-slate-300 bg-white dark:border-slate-600 dark:bg-slate-800'
              }`}
            >
              {safePayEnabled && <Check className="h-4 w-4 stroke-[3]" />}
            </span>
          </button>
        </section>

        {/* Description */}
        <section>
          <label
            htmlFor="sell-desc"
            className="text-sm font-extrabold text-slate-900 dark:text-white"
          >
            상세 설명
          </label>
          <textarea
            id="sell-desc"
            rows={4}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="물품 상태, 사용 학기, 필기 여부, 희망 직거래 시간을 작성해 주세요."
            className="mt-2 w-full rounded-2xl border border-slate-200 bg-white p-3.5 text-sm leading-relaxed text-slate-800 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 hc:border-white hc:bg-black hc:text-white"
          />
        </section>

        {formError && (
          <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-bold text-rose-600 dark:bg-rose-950 dark:text-rose-300">
            {formError}
          </p>
        )}

        {/* Sticky Bottom CTA */}
        <div className="sticky bottom-0 -mx-4 border-t border-slate-100 bg-white/95 px-4 pb-4 pt-3 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 hc:border-t-2 hc:border-white hc:bg-black">
          <button
            type="submit"
            disabled={submitting}
            className="hc-primary-btn flex min-h-[52px] w-full items-center justify-center gap-2 rounded-full bg-indigo-600 text-[15px] font-extrabold text-white shadow-lg shadow-indigo-600/25 transition hover:bg-indigo-700 disabled:opacity-60"
          >
            <Check className="h-4 w-4 stroke-[3]" />
            <span>{submitting ? '인하공전에 등록하는 중...' : '인하공전에 등록 완료하기'}</span>
          </button>
          <p className="mt-2 flex items-center justify-center gap-1 text-[11px] text-slate-400">
            <Lock className="h-3 w-3" />
            <span>등록된 물품은 학우 인증을 마친 사용자에게만 노출됩니다</span>
          </p>
        </div>
      </form>

      {/* Barcode Scanner Modal */}
      {showBarcodeModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 backdrop-blur-xs sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label="전공서적 바코드 스캔"
        >
          <div className="hc-surface w-full max-w-[440px] rounded-3xl bg-white p-5 shadow-2xl dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Barcode className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  전공서적 바코드 스캔
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setShowBarcodeModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-3 rounded-2xl border-2 border-dashed border-indigo-300 bg-indigo-50/50 p-4 text-center dark:border-indigo-700 dark:bg-indigo-950/40">
              <p className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                ISBN 번호를 입력하거나 아래 학과 교재를 선택해 1초 만에 자동 완성하세요
              </p>
              <div className="mt-2.5 flex gap-2">
                <input
                  type="text"
                  value={customIsbn}
                  onChange={(e) => setCustomIsbn(e.target.value)}
                  placeholder="예: 979-11-6224-512-4"
                  className="font-mono-num min-h-[40px] flex-1 rounded-xl border border-indigo-200 bg-white px-3 text-xs font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
                />
                <button
                  type="button"
                  onClick={handleCustomIsbnScan}
                  className="hc-primary-btn min-h-[40px] rounded-xl bg-indigo-600 px-3.5 text-xs font-bold text-white"
                >
                  인식하기
                </button>
              </div>
            </div>

            <div className="mt-3 space-y-2">
              {BARCODE_TEXTBOOK_PRESETS.map((book) => (
                <button
                  key={book.isbn}
                  type="button"
                  onClick={() => handleApplyBarcodePreset(book)}
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 p-3 text-left transition hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-800"
                >
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono-num font-bold text-indigo-600 dark:text-indigo-400">
                      ISBN {book.isbn}
                    </span>
                    <span className="font-bold text-emerald-600 dark:text-emerald-400">
                      추천가 ₩{book.suggestedPrice.toLocaleString('ko-KR')}
                    </span>
                  </div>
                  <p className="mt-1 text-xs font-extrabold text-slate-900 dark:text-white">
                    {book.title}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
