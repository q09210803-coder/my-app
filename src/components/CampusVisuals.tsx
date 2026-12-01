import React, { useState } from 'react';
import { BookOpen, Compass, MapPin, ShieldCheck, Wrench } from 'lucide-react';
import { OFFICIAL_SAFE_ZONES } from '../data/seedData';
import type { SafeZoneInfo } from '../types/app';

export function InhaLogoBadge({ size = 36 }: { size?: number }) {
  return (
    <div
      style={{ width: size, height: size }}
      className="relative flex shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-indigo-100 dark:bg-slate-800 dark:ring-slate-700 hc:bg-black hc:ring-2 hc:ring-yellow-400"
      aria-label="인하공전 마켓 로고"
    >
      <svg
        viewBox="0 0 40 40"
        className="h-[78%] w-[78%]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="20" cy="20" r="17" stroke="#312E81" strokeWidth="2.2" className="dark:stroke-indigo-300 hc:stroke-yellow-400" />
        <circle cx="20" cy="20" r="13.5" stroke="#4F46E5" strokeWidth="1" strokeDasharray="2 2" className="dark:stroke-indigo-400" />
        <path
          d="M13 18.5L20 12.5L27 18.5V26.5C27 27.0523 26.5523 27.5 26 27.5H14C13.4477 27.5 13 27.0523 13 26.5V18.5Z"
          fill="#EEF2FF"
          stroke="#4338CA"
          strokeWidth="1.8"
          className="dark:fill-indigo-950 dark:stroke-indigo-300"
        />
        <path
          d="M16.8 21.5L19.1 23.8L23.5 19"
          stroke="#F95A36"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

interface SmartImageProps {
  src: string;
  alt: string;
  category?: string;
  className?: string;
}

export function SmartImage({ src, alt, category, className = '' }: SmartImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-indigo-50 via-slate-100 to-orange-50 p-3 text-center dark:from-slate-800 dark:via-slate-800 dark:to-indigo-950 hc:bg-black hc:border hc:border-white ${className}`}
      >
        {category?.includes('기자재') ? (
          <Wrench className="h-7 w-7 text-indigo-500 dark:text-indigo-300 hc:text-yellow-400" />
        ) : (
          <BookOpen className="h-7 w-7 text-indigo-500 dark:text-indigo-300 hc:text-yellow-400" />
        )}
        <span className="mt-1.5 line-clamp-2 text-[11px] font-semibold text-slate-600 dark:text-slate-300 hc:text-white">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

interface CampusSchematicMapProps {
  selectedZoneName?: string;
  onSelectZone?: (zone: SafeZoneInfo) => void;
  zones?: SafeZoneInfo[];
  heightClass?: string;
  showRouteLine?: boolean;
  captionBadge?: string;
}

export function CampusSchematicMap({
  selectedZoneName,
  onSelectZone,
  zones = OFFICIAL_SAFE_ZONES.slice(0, 3),
  heightClass = 'h-36',
  showRouteLine = false,
  captionBadge = '인하공전 캠퍼스맵',
}: CampusSchematicMapProps) {
  return (
    <div
      className={`relative w-full overflow-hidden rounded-2xl border border-indigo-100 bg-gradient-to-br from-[#EDF1FC] via-[#E8EDF9] to-[#DCE4F8] dark:border-slate-700 dark:from-slate-800 dark:via-slate-800/95 dark:to-indigo-950/70 hc:border-2 hc:border-white hc:bg-black ${heightClass}`}
    >
      {/* Campus pathway grid */}
      <svg
        viewBox="0 0 360 150"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-55 dark:opacity-30 hc:opacity-40"
        preserveAspectRatio="none"
      >
        <path
          d="M0 45 Q120 50 180 78 T360 68"
          stroke="#94A3B8"
          strokeWidth="6"
          fill="none"
          strokeLinecap="round"
        />
        <path
          d="M80 0 L125 150 M245 0 L220 150"
          stroke="#CBD5E1"
          strokeWidth="4"
          fill="none"
        />
        <rect x="35" y="18" width="68" height="32" rx="6" fill="#CBD5E1" fillOpacity="0.45" />
        <rect x="235" y="26" width="84" height="36" rx="6" fill="#CBD5E1" fillOpacity="0.45" />
        <rect x="132" y="96" width="90" height="34" rx="6" fill="#CBD5E1" fillOpacity="0.45" />
        {showRouteLine && (
          <path
            d="M72 110 C120 96, 150 66, 200 54"
            stroke="#4F46E5"
            strokeWidth="3.5"
            strokeDasharray="6 5"
            fill="none"
            strokeLinecap="round"
          />
        )}
      </svg>

      {/* Interactive campus building pins */}
      {zones.map((zone) => {
        const isSelected =
          selectedZoneName &&
          (selectedZoneName === zone.name ||
            selectedZoneName.includes(zone.shortName.split(' ')[0]) ||
            zone.name.includes(selectedZoneName));

        return (
          <button
            key={zone.id}
            type="button"
            onClick={() => onSelectZone?.(zone)}
            style={{ left: `${zone.mapX}%`, top: `${zone.mapY}%` }}
            className={`group absolute -translate-x-1/2 -translate-y-1/2 flex flex-col items-center transition-transform duration-150 focus-visible:outline-none ${
              onSelectZone ? 'cursor-pointer hover:scale-105' : 'cursor-default'
            }`}
          >
            <span
              className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-bold shadow-sm transition-colors whitespace-nowrap ${
                isSelected
                  ? 'bg-indigo-600 text-white ring-2 ring-white dark:ring-slate-900 hc:bg-yellow-400 hc:text-black'
                  : 'bg-slate-800/90 text-white dark:bg-slate-950/90 hc:border hc:border-white hc:bg-black'
              }`}
            >
              <MapPin className="h-3 w-3 shrink-0" />
              {zone.shortName}
            </span>
            <span
              className={`mt-0.5 h-2 w-2 rotate-45 ${
                isSelected
                  ? 'bg-indigo-600 hc:bg-yellow-400'
                  : 'bg-slate-800/90 dark:bg-slate-950/90 hc:bg-white'
              }`}
            />
          </button>
        );
      })}

      {/* Bottom-right subtle campus badge */}
      <div className="pointer-events-none absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 text-[11px] font-semibold text-slate-700 shadow-sm dark:bg-slate-900/90 dark:text-slate-200 hc:border hc:border-white hc:bg-black hc:text-yellow-400">
        {captionBadge.includes('인증') ? (
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
        ) : (
          <Compass className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" />
        )}
        {captionBadge}
      </div>
    </div>
  );
}
