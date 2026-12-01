import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  ChevronDown,
  Clock,
  Eye,
  Flame,
  Heart,
  MapPin,
  MessageSquare,
  Moon,
  Plus,
  Search,
  Sun,
  X,
} from 'lucide-react';
import {
  CATEGORY_OPTIONS,
  formatKRW,
  formatRelativeTime,
} from '../data/seedData';
import type {
  AppTab,
  Listing,
  NotificationItem,
  StudentProfile,
  ThemeMode,
} from '../types/app';
import { InhaLogoBadge, SmartImage } from './CampusVisuals';

interface HomeFeedScreenProps {
  listings: Listing[];
  likedIds: Set<string>;
  onToggleLike: (id: string) => void;
  onSelectListing: (listing: Listing) => void;
  onOpenSell: () => void;
  onNavigateTab: (tab: AppTab) => void;
  profile: StudentProfile;
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  notifications: NotificationItem[];
  onMarkNotificationsRead: () => void;
}

export function HomeFeedScreen({
  listings,
  likedIds,
  onToggleLike,
  onSelectListing,
  onOpenSell,
  onNavigateTab,
  profile,
  theme,
  onChangeTheme,
  notifications,
  onMarkNotificationsRead,
}: HomeFeedScreenProps) {
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [sortBy, setSortBy] = useState<'latest' | 'price-asc' | 'price-desc'>('latest');
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [countdownSec, setCountdownSec] = useState(42 * 60 + 12);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdownSec((prev) => (prev > 0 ? prev - 1 : 45 * 60));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formattedCountdown = useMemo(() => {
    const h = String(Math.floor(countdownSec / 3600)).padStart(2, '0');
    const m = String(Math.floor((countdownSec % 3600) / 60)).padStart(2, '0');
    const s = String(countdownSec % 60).padStart(2, '0');
    return `${h}:${m}:${s}`;
  }, [countdownSec]);

  const urgentListings = useMemo(() => {
    const tagged = listings.filter((item) => item.is_urgent && !item.is_sold);
    if (tagged.length >= 3) return tagged.slice(0, 3);
    return listings.filter((item) => !item.is_sold).slice(0, 3);
  }, [listings]);

  const feedListings = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = listings.filter((item) => {
      if (item.is_sold) return false;
      if (item.is_urgent && selectedCategory === '전체' && !q) {
        // Keep main feed clean and matching image 1.jpg while showing urgent items in banner (unless filtered)
        return true;
      }
      const matchCat =
        selectedCategory === '전체' ||
        item.category === selectedCategory ||
        (selectedCategory === '실습기자재' && item.category.includes('기자재')) ||
        (selectedCategory === '실습복/어피' && item.category.includes('어피'));
      if (!matchCat) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.seller_dept.toLowerCase().includes(q) ||
        item.campus_zone.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });

    const sorted = [...filtered].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price_krw - b.price_krw;
      if (sortBy === 'price-desc') return b.price_krw - a.price_krw;
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });

    // Prioritize non-urgent feed cards on initial '전체' + 'latest' view so the top 3 match image 1.jpg cleanly
    if (selectedCategory === '전체' && sortBy === 'latest' && !q) {
      const nonUrgent = sorted.filter((i) => !i.is_urgent);
      const urgent = sorted.filter((i) => i.is_urgent);
      return [...nonUrgent, ...urgent];
    }
    return sorted;
  }, [listings, selectedCategory, sortBy, searchQuery]);

  const unreadNotifCount = notifications.filter((n) => n.unread).length;

  const getUrgencyBadgeStyle = (badge: string | null) => {
    if (!badge) return 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';
    if (badge.includes('안심') || badge.includes('새제품')) {
      return 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/80 dark:text-emerald-300 hc:border hc:border-emerald-400 hc:bg-black hc:text-emerald-300';
    }
    if (badge.includes('실습') || badge.includes('전공')) {
      return 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950/80 dark:text-indigo-300 hc:border hc:border-yellow-400 hc:bg-black hc:text-yellow-400';
    }
    return 'bg-orange-50 text-orange-700 dark:bg-orange-950/80 dark:text-orange-300 hc:border hc:border-orange-400 hc:bg-black hc:text-orange-300';
  };

  return (
    <div className="relative flex min-h-full flex-col bg-[#F7F8FC] pb-24 text-slate-900 dark:bg-slate-950 dark:text-slate-100 hc:bg-black hc:text-white">
      {/* Top App Bar (image 1.jpg) */}
      <header className="sticky top-0 z-30 border-b border-slate-100 bg-white/95 px-4 pb-2.5 pt-3 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 hc:border-b-2 hc:border-white hc:bg-black">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <InhaLogoBadge size={34} />
            <h1 className="text-[17px] font-extrabold tracking-tight text-slate-900 dark:text-white whitespace-nowrap">
              인하공전 마켓
            </h1>
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() =>
                onChangeTheme(
                  theme === 'light' ? 'dark' : theme === 'dark' ? 'high-contrast' : 'light'
                )
              }
              title={`테마 변경 (현재: ${theme === 'light' ? '라이트' : theme === 'dark' ? '다크' : '고대비'})`}
              aria-label="테마 전환 (라이트, 다크, 고대비)"
              className="flex h-10 w-10 items-center justify-center rounded-full text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800 hc:border hc:border-yellow-400 hc:text-yellow-400"
            >
              {theme === 'light' && <Sun className="h-[18px] w-[18px]" />}
              {theme === 'dark' && <Moon className="h-[18px] w-[18px]" />}
              {theme === 'high-contrast' && <Eye className="h-[18px] w-[18px]" />}
            </button>

            <button
              type="button"
              onClick={() => setSearchOpen((v) => !v)}
              aria-label="매물 검색"
              className="flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Search className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setNotifOpen(true);
                onMarkNotificationsRead();
              }}
              aria-label="알림 열기"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-slate-700 transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Bell className="h-5 w-5" />
              {unreadNotifCount > 0 && (
                <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-rose-500 ring-2 ring-white dark:ring-slate-900" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onNavigateTab('profile')}
              aria-label="내 정보 보기"
              className="ml-1 h-9 w-9 overflow-hidden rounded-full ring-2 ring-indigo-100 dark:ring-slate-700 hc:ring-yellow-400"
            >
              <SmartImage
                src={profile.avatarUrl}
                alt={profile.name}
                className="h-full w-full object-cover"
              />
            </button>
          </div>
        </div>

        {/* Expandable Search Input */}
        {searchOpen && (
          <div className="mt-2.5 flex items-center gap-2 rounded-2xl border border-indigo-100 bg-slate-50 px-3 py-1.5 dark:border-slate-700 dark:bg-slate-800 hc:border-white hc:bg-black">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="전공서적, 실습복, 7호관, 학과 검색..."
              autoFocus
              className="min-h-[36px] flex-1 bg-transparent text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none dark:text-white"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="p-1 text-slate-400 hover:text-slate-600"
                aria-label="검색어 지우기"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        )}

        {/* Horizontal Category Filter Pills */}
        <div
          role="tablist"
          aria-label="카테고리 필터"
          className="no-scrollbar -mx-1 mt-2.5 flex items-center gap-2 overflow-x-auto px-1 pb-0.5"
        >
          {CATEGORY_OPTIONS.map((cat) => {
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelectedCategory(cat.id)}
                className={`inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full px-4 text-[13px] font-bold transition whitespace-nowrap ${
                  active
                    ? 'bg-indigo-600 text-white shadow-sm hc:bg-yellow-400 hc:text-black'
                    : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 hc:border-white hc:bg-black hc:text-white'
                }`}
              >
                {cat.emoji && <span aria-hidden="true">{cat.emoji}</span>}
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </header>

      <div className="space-y-5 px-4 pt-4">
        {/* Lunch Break Urgent Deal Banner (image 1.jpg) */}
        <section
          aria-label="오늘 점심 공강 타임 급처"
          className="rounded-[26px] bg-gradient-to-br from-[#FA6338] via-[#EE4B2B] to-[#D93B20] p-4 text-white shadow-lg shadow-orange-500/20 hc:border-2 hc:border-yellow-400 hc:bg-black hc:bg-none"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <Flame className="h-5 w-5 fill-amber-300 text-amber-200 shrink-0" />
              <h2 className="text-[16px] font-extrabold tracking-tight text-white hc:text-yellow-400">
                오늘 점심 공강 타임 급처
              </h2>
            </div>

            <span className="font-mono-num inline-flex items-center gap-1 rounded-full bg-white/20 px-2.5 py-1 text-[11.5px] font-bold text-white backdrop-blur-xs hc:border hc:border-yellow-400 hc:bg-black hc:text-yellow-400">
              <Clock className="h-3 w-3" />
              {formattedCountdown}
            </span>
          </div>

          <p className="mt-1.5 text-[12.5px] font-medium leading-snug text-white/95">
            12:00~13:00 공강 시간 동안 빠르게 전달 가능한 할인 매물!
          </p>

          <div className="mt-3.5 grid grid-cols-3 gap-2.5">
            {urgentListings.map((item, index) => {
              const shortTitle =
                index === 0
                  ? item.title.includes('기계공작법')
                    ? '기계공작법 교재'
                    : item.title
                  : index === 1
                  ? item.title.includes('캘리퍼스')
                    ? '정밀 캘리퍼스'
                    : item.title
                  : item.title.includes('마우스')
                  ? '컴정보 마우스'
                  : item.title;

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectListing(item)}
                  className="hc-surface flex flex-col overflow-hidden rounded-2xl bg-white p-1.5 text-left shadow-sm transition active:scale-[0.98] hover:shadow-md dark:bg-slate-900"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-xl bg-slate-100 dark:bg-slate-800">
                    <SmartImage
                      src={item.image_url}
                      alt={item.title}
                      category={item.category}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="px-1 pb-1 pt-2">
                    <p className="truncate text-[11.5px] font-bold text-slate-800 dark:text-slate-100">
                      {shortTitle}
                    </p>
                    <p className="tabular-nums mt-0.5 text-[13px] font-extrabold text-[#D93B20] dark:text-orange-400 hc:text-yellow-400">
                      {formatKRW(item.price_krw)}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Main Campus Feed Section */}
        <section aria-label="캠퍼스 방금 올라온 매물">
          <div className="mb-3 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <h2 className="text-[16px] font-extrabold tracking-tight text-slate-900 dark:text-white">
                캠퍼스 방금 올라온 매물
              </h2>
              <span className="h-2 w-2 rounded-full bg-indigo-600 dark:bg-indigo-400 hc:bg-yellow-400" />
            </div>

            <div className="relative">
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                aria-label="매물 정렬 기준"
                className="min-h-[36px] appearance-none rounded-xl bg-transparent py-1 pl-2 pr-6 text-xs font-semibold text-slate-600 focus:outline-none dark:text-slate-300 hc:text-yellow-400"
              >
                <option value="latest">최신순</option>
                <option value="price-asc">낮은가격순</option>
                <option value="price-desc">높은가격순</option>
              </select>
              <ChevronDown className="pointer-events-none absolute right-1 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-500" />
            </div>
          </div>

          {feedListings.length === 0 ? (
            <div className="hc-surface rounded-3xl border border-slate-200 bg-white px-5 py-10 text-center dark:border-slate-800 dark:bg-slate-900">
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                조건에 맞는 캠퍼스 매물이 없습니다.
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                다른 카테고리를 선택하거나 첫 매물을 등록해 보세요!
              </p>
              <button
                type="button"
                onClick={() => {
                  setSelectedCategory('전체');
                  setSearchQuery('');
                }}
                className="hc-primary-btn mt-4 min-h-[40px] rounded-xl bg-indigo-600 px-4 text-xs font-bold text-white"
              >
                전체 매물 보기
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {feedListings.map((item) => {
                const isLiked = likedIds.has(item.id);
                const displayLikes = (item.likes_count ?? 0) + (isLiked ? 1 : 0);
                const displayChats = item.chats_count ?? 1;

                return (
                  <article
                    key={item.id}
                    className="hc-surface group flex items-stretch gap-3.5 rounded-[22px] border border-slate-100 bg-white p-3 shadow-xs transition hover:border-indigo-200 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-indigo-800"
                  >
                    {/* Thumbnail with Dept Badge */}
                    <button
                      type="button"
                      onClick={() => onSelectListing(item)}
                      className="relative h-[112px] w-[112px] shrink-0 overflow-hidden rounded-2xl bg-slate-100 focus-visible:outline-none dark:bg-slate-800"
                    >
                      <SmartImage
                        src={item.image_url}
                        alt={item.title}
                        category={item.category}
                        className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                      />
                      <span className="absolute left-2 top-2 max-w-[96px] truncate rounded-full bg-indigo-950/85 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-xs hc:bg-black hc:text-yellow-400 hc:border hc:border-yellow-400">
                        {item.seller_dept}
                      </span>
                    </button>

                    {/* Details */}
                    <div className="flex min-w-0 flex-1 flex-col justify-between py-0.5">
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span
                            className={`inline-flex items-center rounded-md px-2 py-0.5 text-[10.5px] font-bold ${getUrgencyBadgeStyle(
                              item.urgency_badge
                            )}`}
                          >
                            {item.urgency_badge || item.category}
                          </span>
                          <span className="shrink-0 text-[11px] font-medium text-slate-400 dark:text-slate-400">
                            {formatRelativeTime(item.created_at)}
                          </span>
                        </div>

                        <button
                          type="button"
                          onClick={() => onSelectListing(item)}
                          className="mt-1.5 block w-full text-left focus-visible:outline-none"
                        >
                          <h3 className="line-clamp-2 text-[14.5px] font-bold leading-snug text-slate-900 group-hover:text-indigo-600 dark:text-white dark:group-hover:text-indigo-300">
                            {item.title}
                          </h3>
                        </button>
                      </div>

                      <div className="mt-2">
                        <div className="flex items-center gap-1 text-[11.5px] font-medium text-slate-500 dark:text-slate-400">
                          <MapPin className="h-3.5 w-3.5 shrink-0 text-rose-500" />
                          <span className="truncate">{item.campus_zone}</span>
                        </div>

                        <div className="mt-1 flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => onSelectListing(item)}
                            className="tabular-nums text-[17px] font-extrabold tracking-tight text-slate-900 dark:text-white hc:text-yellow-400"
                          >
                            {formatKRW(item.price_krw)}
                          </button>

                          <div className="flex items-center gap-2.5 text-xs text-slate-500 dark:text-slate-400">
                            <span className="inline-flex items-center gap-1 tabular-nums">
                              <MessageSquare className="h-3.5 w-3.5" />
                              {displayChats}
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                onToggleLike(item.id);
                              }}
                              aria-label={`${item.title} 찜하기`}
                              className={`inline-flex min-h-[32px] min-w-[36px] items-center justify-end gap-1 tabular-nums transition ${
                                isLiked
                                  ? 'font-bold text-rose-500'
                                  : 'text-slate-500 hover:text-rose-500 dark:text-slate-400'
                              }`}
                            >
                              <Heart
                                className={`h-3.5 w-3.5 ${isLiked ? 'fill-current' : ''}`}
                              />
                              {displayLikes}
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* Floating Coral "+ 글쓰기" Button */}
      <button
        type="button"
        onClick={onOpenSell}
        className="hc-primary-btn fixed bottom-22 right-4 z-30 inline-flex min-h-[46px] items-center gap-1.5 rounded-full bg-[#F95A36] px-5 text-sm font-extrabold text-white shadow-lg shadow-orange-500/30 transition hover:bg-[#e54925] active:scale-95 sm:absolute sm:bottom-22 sm:right-4"
      >
        <Plus className="h-4 w-4 stroke-[2.8]" />
        <span>글쓰기</span>
      </button>

      {/* Notifications Sheet */}
      {notifOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3 backdrop-blur-xs sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label="캠퍼스 알림"
        >
          <div className="hc-surface w-full max-w-[440px] rounded-3xl bg-white p-5 shadow-2xl dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                인하공전 마켓 알림
              </h3>
              <button
                type="button"
                onClick={() => setNotifOpen(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300"
                aria-label="알림 닫기"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-3 space-y-2.5">
              {notifications.map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    setNotifOpen(false);
                    if (n.targetTab) onNavigateTab(n.targetTab);
                  }}
                  className="w-full rounded-2xl border border-slate-100 bg-slate-50 p-3.5 text-left transition hover:border-indigo-200 dark:border-slate-800 dark:bg-slate-800/80"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                      {n.title}
                    </span>
                    <span className="text-[11px] text-slate-400">{n.timeAgo}</span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {n.body}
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
