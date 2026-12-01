import React, { useMemo, useState } from 'react';
import {
  Camera,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  Sparkles,
  Wallet,
} from 'lucide-react';
import { formatKRW, OFFICIAL_SAFE_ZONES } from '../data/seedData';
import type { Listing } from '../types/app';
import { CampusSchematicMap, SmartImage } from './CampusVisuals';

interface SafeCampusScreenProps {
  listings: Listing[];
  onSelectListing: (listing: Listing) => void;
}

export function SafeCampusScreen({
  listings,
  onSelectListing,
}: SafeCampusScreenProps) {
  const [selectedZoneId, setSelectedZoneId] = useState(OFFICIAL_SAFE_ZONES[0].id);

  const selectedZone = useMemo(
    () => OFFICIAL_SAFE_ZONES.find((z) => z.id === selectedZoneId) ?? OFFICIAL_SAFE_ZONES[0],
    [selectedZoneId]
  );

  const zoneListings = useMemo(() => {
    const keyword = selectedZone.shortName.split(' ')[0];
    return listings.filter(
      (item) =>
        !item.is_sold &&
        (item.campus_zone.includes(keyword) || item.campus_zone === selectedZone.name)
    );
  }, [listings, selectedZone]);

  return (
    <div className="min-h-full bg-[#F7F8FC] px-4 pb-24 pt-4 text-slate-900 dark:bg-slate-950 dark:text-slate-100 hc:bg-black hc:text-white">
      <header className="flex items-center justify-between">
        <div>
          <span className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hc:text-yellow-400">
            24시간 방범 CCTV &amp; 청원경찰 상주
          </span>
          <h1 className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            안전캠퍼스 직거래 존
          </h1>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 hc:border hc:border-yellow-400 hc:bg-black hc:text-yellow-400">
          <Camera className="h-3.5 w-3.5" />
          CCTV 24h
        </span>
      </header>

      <div className="mt-4">
        <CampusSchematicMap
          selectedZoneName={selectedZone.name}
          zones={OFFICIAL_SAFE_ZONES}
          onSelectZone={(z) => setSelectedZoneId(z.id)}
          heightClass="h-44"
          captionBadge="핀을 눌러 구역 선택"
        />
      </div>

      {/* Safe Zone Picker Cards */}
      <div className="mt-4 space-y-2.5">
        {OFFICIAL_SAFE_ZONES.map((zone) => {
          const active = zone.id === selectedZone.id;
          return (
            <button
              key={zone.id}
              type="button"
              onClick={() => setSelectedZoneId(zone.id)}
              className={`hc-surface flex min-h-[68px] w-full items-center justify-between gap-3 rounded-2xl border p-3.5 text-left transition ${
                active
                  ? 'border-indigo-500 bg-indigo-50/70 shadow-xs dark:border-indigo-500 dark:bg-indigo-950/40 hc:border-yellow-400'
                  : 'border-slate-200/80 bg-white hover:border-indigo-200 dark:border-slate-800 dark:bg-slate-900'
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${
                    active
                      ? 'bg-indigo-600 text-white hc:bg-yellow-400 hc:text-black'
                      : 'border-2 border-slate-300 dark:border-slate-600'
                  }`}
                >
                  {active && <CheckCircle2 className="h-4 w-4" />}
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-sm font-extrabold text-slate-900 dark:text-white">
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
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {zone.description}
                  </p>
                </div>
              </div>
              <MapPin
                className={`h-4 w-4 shrink-0 ${
                  active ? 'text-indigo-600 dark:text-indigo-400' : 'text-slate-400'
                }`}
              />
            </button>
          );
        })}
      </div>

      {/* Listings Available at Selected Zone */}
      <section className="mt-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-extrabold text-slate-900 dark:text-white">
            {selectedZone.shortName} 근처 직거래 매물 ({zoneListings.length})
          </h2>
          <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
            {selectedZone.walkingHint}
          </span>
        </div>

        <div className="mt-2.5 space-y-2.5">
          {zoneListings.length === 0 ? (
            <div className="hc-surface rounded-2xl border border-slate-200 bg-white p-4 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
              현재 {selectedZone.name}에 등록된 매물이 없습니다. 다른 안전구역을 눌러보세요!
            </div>
          ) : (
            zoneListings.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectListing(item)}
                className="hc-surface flex w-full items-center gap-3 rounded-2xl border border-slate-200/80 bg-white p-2.5 text-left transition hover:border-indigo-300 dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                  <SmartImage
                    src={item.image_url}
                    alt={item.title}
                    category={item.category}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-bold text-slate-900 dark:text-white">
                    {item.title}
                  </p>
                  <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                    {item.seller_dept} · {item.free_period_slot}
                  </p>
                  <p className="tabular-nums mt-1 text-sm font-extrabold text-indigo-600 dark:text-indigo-400 hc:text-yellow-400">
                    {formatKRW(item.price_krw)}
                  </p>
                </div>
              </button>
            ))
          )}
        </div>
      </section>

      {/* Inha Safe Pay 3-Step Assurance */}
      <section className="hc-surface mt-5 rounded-3xl border border-indigo-100 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-sm font-extrabold text-slate-900 dark:text-white">
          <ShieldCheck className="h-5 w-5 text-indigo-600 dark:text-indigo-400" />
          <span>인하 세이프 페이 안전거래 3단계</span>
        </div>
        <div className="mt-3 grid grid-cols-3 gap-2 text-center">
          <div className="rounded-2xl bg-slate-50 p-2.5 dark:bg-slate-800">
            <Wallet className="mx-auto h-4 w-4 text-indigo-600 dark:text-indigo-400" />
            <p className="mt-1.5 text-[11px] font-bold">1. 에스크로 예치</p>
            <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">수수료 0원 보호</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-2.5 dark:bg-slate-800">
            <MapPin className="mx-auto h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <p className="mt-1.5 text-[11px] font-bold">2. 안전존 직거래</p>
            <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">공강 시간 만남</p>
          </div>
          <div className="rounded-2xl bg-slate-50 p-2.5 dark:bg-slate-800">
            <Sparkles className="mx-auto h-4 w-4 text-orange-500" />
            <p className="mt-1.5 text-[11px] font-bold">3. 현장 구매확정</p>
            <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">즉시 정산 완료</p>
          </div>
        </div>
      </section>
    </div>
  );
}
