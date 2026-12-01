import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronRight,
  Copy,
  Database,
  Eye,
  Heart,
  IdCard,
  Info,
  LogOut,
  MessageSquare,
  Moon,
  Pencil,
  RefreshCw,
  Settings,
  Share2,
  ShieldCheck,
  Smile,
  Sun,
  TrendingUp,
  X,
  Zap,
} from 'lucide-react';
import {
  formatKRW,
  formatRelativeTime,
  SEED_REVIEWS,
} from '../data/seedData';
import { LISTINGS_SQL_SCHEMA } from '../lib/supabase';
import type { Listing, StudentProfile, ThemeMode } from '../types/app';
import { SmartImage } from './CampusVisuals';

interface ProfileScreenProps {
  profile: StudentProfile;
  onUpdateProfile: (next: Partial<StudentProfile>) => void;
  onReverifyStudent: () => void;
  listings: Listing[];
  likedIds: Set<string>;
  onSelectListing: (listing: Listing) => void;
  onMarkSold: (id: string) => void;
  theme: ThemeMode;
  onChangeTheme: (theme: ThemeMode) => void;
  supabaseStatus: { connected: boolean; tableMissing: boolean };
  onShowToast: (message: string) => void;
}

export function ProfileScreen({
  profile,
  onUpdateProfile,
  onReverifyStudent,
  listings,
  likedIds,
  onSelectListing,
  onMarkSold,
  theme,
  onChangeTheme,
  supabaseStatus,
  onShowToast,
}: ProfileScreenProps) {
  const [activeSubTab, setActiveSubTab] = useState<'selling' | 'sold' | 'liked'>(
    'selling'
  );
  const [showEditModal, setShowEditModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showAllReviews, setShowAllReviews] = useState(false);

  const [editName, setEditName] = useState(profile.name);
  const [editDept, setEditDept] = useState(profile.department);
  const [editZone, setEditZone] = useState(profile.preferredZone);

  const myActiveListings = useMemo(
    () =>
      listings.filter(
        (item) => item.seller_name === profile.name && !item.is_sold
      ),
    [listings, profile.name]
  );

  const mySoldListings = useMemo(
    () =>
      listings.filter(
        (item) => item.seller_name === profile.name && item.is_sold
      ),
    [listings, profile.name]
  );

  const myLikedListings = useMemo(
    () => listings.filter((item) => likedIds.has(item.id)),
    [listings, likedIds]
  );

  const visibleItems =
    activeSubTab === 'selling'
      ? myActiveListings
      : activeSubTab === 'sold'
      ? mySoldListings
      : myLikedListings;

  const soldBadgeCount = 18 + mySoldListings.length;
  const likedBadgeCount = Math.max(myLikedListings.length, likedIds.size);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name: editName.trim() || profile.name,
      department: editDept,
      preferredZone: editZone,
    });
    setShowEditModal(false);
    onShowToast('학우 프로필이 업데이트되었어요.');
  };

  const handleCopySql = async () => {
    try {
      await navigator.clipboard.writeText(LISTINGS_SQL_SCHEMA);
      onShowToast('Supabase listings 테이블 SQL이 클립보드에 복사되었습니다.');
    } catch {
      onShowToast('SQL 텍스트를 선택해 복사해 주세요.');
    }
  };

  return (
    <div className="min-h-full bg-[#F7F8FC] pb-24 text-slate-900 dark:bg-slate-950 dark:text-slate-100 hc:bg-black hc:text-white">
      {/* Top Bar (Html -> Body (3).jpg) */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-100 bg-white/95 px-4 py-3 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 hc:border-b-2 hc:border-white hc:bg-black">
        <h1 className="text-[17px] font-extrabold text-slate-900 dark:text-white">
          내 정보
        </h1>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => onShowToast('내 캠퍼스 프로필 링크가 복사되었어요.')}
            aria-label="프로필 공유"
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Share2 className="h-4.5 w-4.5" />
          </button>
          <button
            type="button"
            onClick={() => setShowSettingsModal(true)}
            aria-label="테마 및 환경설정"
            className="flex h-10 w-10 items-center justify-center rounded-full text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            <Settings className="h-4.5 w-4.5" />
          </button>
        </div>
      </header>

      <div className="space-y-4 px-4 pt-4">
        {/* Profile Hero Card (Html -> Body (3).jpg) */}
        <section className="hc-surface rounded-[28px] border border-slate-100 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-stretch gap-3">
            <div className="relative flex-1 overflow-hidden rounded-[26px] bg-slate-100 dark:bg-slate-800">
              <div className="aspect-[4/4.3] w-full">
                <SmartImage
                  src={profile.avatarUrl}
                  alt={`${profile.name} 학생 프로필`}
                  className="h-full w-full object-cover"
                />
              </div>
              <span className="absolute bottom-2.5 right-2.5 flex h-8 w-8 items-center justify-center rounded-full bg-indigo-600 text-white shadow-md ring-2 ring-white dark:ring-slate-900">
                <ShieldCheck className="h-4 w-4" />
              </span>
            </div>

            {/* Right Dept Verification Strip */}
            <div className="flex w-[92px] shrink-0 flex-col justify-between gap-2">
              <div className="flex-1 rounded-2xl bg-indigo-50/90 p-2.5 text-center dark:bg-indigo-950/60 hc:border hc:border-yellow-400 hc:bg-black">
                <ShieldCheck className="mx-auto h-4 w-4 text-indigo-600 dark:text-indigo-400 hc:text-yellow-400" />
                <p className="mt-1.5 text-[11px] font-extrabold leading-tight text-indigo-700 dark:text-indigo-300 hc:text-yellow-400">
                  {profile.department}
                </p>
                <p className="mt-1 text-[11px] font-bold text-slate-700 dark:text-slate-200">
                  {profile.classYear}
                </p>
                <p className="mt-1 inline-block rounded-full bg-white px-2 py-0.5 text-[9.5px] font-extrabold text-indigo-600 dark:bg-slate-900 dark:text-indigo-300">
                  인증완료
                </p>
              </div>

              <div className="rounded-2xl border border-slate-100 bg-slate-50 p-2 text-center dark:border-slate-800 dark:bg-slate-800">
                <RefreshCw className="mx-auto h-3.5 w-3.5 text-slate-400" />
                <p className="mt-1 text-[10px] font-semibold leading-tight text-slate-500 dark:text-slate-300">
                  종합정보시스템
                  <br />
                  인증 갱신 완료
                </p>
              </div>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-between px-1">
            <div>
              <p className="text-base font-extrabold text-slate-900 dark:text-white">
                {profile.name}{' '}
                <span className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  ({profile.email})
                </span>
              </p>
            </div>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => {
                setEditName(profile.name);
                setEditDept(profile.department);
                setEditZone(profile.preferredZone);
                setShowEditModal(true);
              }}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl bg-indigo-50 text-xs font-extrabold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-200 hc:border hc:border-white hc:bg-black hc:text-white"
            >
              <Pencil className="h-3.5 w-3.5" />
              <span>프로필 수정</span>
            </button>

            <button
              type="button"
              onClick={onReverifyStudent}
              className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-2xl bg-indigo-50 text-xs font-extrabold text-indigo-700 transition hover:bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-200 hc:border hc:border-yellow-400 hc:bg-black hc:text-yellow-400"
            >
              <IdCard className="h-3.5 w-3.5" />
              <span>학생증 재인증</span>
            </button>
          </div>
        </section>

        {/* Campus Manner Score Card (Html -> Body (3).jpg) */}
        <section className="hc-surface rounded-3xl border border-slate-100 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <h2 className="text-[14.5px] font-extrabold text-slate-900 dark:text-white">
                나의 캠퍼스 매너학점
              </h2>
              <Info className="h-3.5 w-3.5 text-slate-400" />
            </div>
            <span className="rounded-full bg-orange-50 px-2.5 py-0.5 text-[11px] font-extrabold text-[#F95A36] dark:bg-orange-950 dark:text-orange-300 hc:border hc:border-yellow-400 hc:bg-black hc:text-yellow-400">
              A+ 우수 학우
            </span>
          </div>

          <div className="mt-2.5 flex items-baseline justify-between">
            <div>
              <span className="tabular-nums text-[28px] font-extrabold tracking-tight text-indigo-600 dark:text-indigo-400 hc:text-yellow-400">
                {profile.mannerScore.toFixed(2)}
              </span>
              <span className="tabular-nums ml-1 text-sm font-bold text-slate-400">
                / {profile.maxMannerScore.toFixed(2)}
              </span>
            </div>
            <span className="inline-flex items-center gap-1 text-xs font-extrabold text-indigo-600 dark:text-indigo-400 hc:text-yellow-400">
              <TrendingUp className="h-3.5 w-3.5" />
              {profile.topPercentile}
            </span>
          </div>

          <div className="mt-2.5 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              style={{
                width: `${Math.min(
                  100,
                  (profile.mannerScore / profile.maxMannerScore) * 100
                )}%`,
              }}
              className="h-full rounded-full bg-gradient-to-r from-indigo-600 via-purple-600 to-[#F95A36] hc:bg-yellow-400"
            />
          </div>

          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-3 py-2.5 dark:bg-slate-800/80">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-indigo-100 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300">
                  <Zap className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  시간약속 100% 준수
                </span>
              </div>
              <span className="tabular-nums text-xs font-extrabold text-indigo-600 dark:text-indigo-400">
                {profile.onTimeCount}회
              </span>
            </div>

            <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-3 py-2.5 dark:bg-slate-800/80">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-300">
                  <ShieldCheck className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  캠퍼스 안전존 거래 마스터
                </span>
              </div>
              <span className="text-xs font-extrabold text-emerald-600 dark:text-emerald-400">
                {profile.preferredZone}
              </span>
            </div>

            <div className="flex items-center justify-between rounded-2xl bg-slate-50 px-3 py-2.5 dark:bg-slate-800/80">
              <div className="flex items-center gap-2.5">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-orange-100 text-[#F95A36] dark:bg-orange-950 dark:text-orange-300">
                  <MessageSquare className="h-3.5 w-3.5" />
                </span>
                <span className="text-xs font-bold text-slate-700 dark:text-slate-200">
                  5분 이내 빠른 칼답
                </span>
              </div>
              <span className="tabular-nums text-xs font-extrabold text-[#F95A36] dark:text-orange-400">
                평균 {profile.avgReplyMinutes}분
              </span>
            </div>
          </div>
        </section>

        {/* Classmate Reviews (Html -> Body (3).jpg) */}
        <section>
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="text-[15px] font-extrabold text-slate-900 dark:text-white">
              학우들이 남긴 생생 후기
            </h2>
            <button
              type="button"
              onClick={() => setShowAllReviews((v) => !v)}
              className="inline-flex items-center gap-0.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 hc:text-yellow-400"
            >
              <span>받은 거래 후기 24개</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="space-y-2.5">
            {(showAllReviews ? SEED_REVIEWS : SEED_REVIEWS.slice(0, 2)).map((rev) => (
              <article
                key={rev.id}
                className="hc-surface rounded-3xl border border-slate-100 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold text-slate-900 dark:text-white">
                    {rev.reviewerDeptYear}
                  </span>
                  <span className="text-[11px] text-slate-400">{rev.timeAgo}</span>
                </div>
                <p className="mt-2 text-[13px] leading-relaxed text-slate-700 dark:text-slate-200">
                  {rev.content}
                </p>
                <span
                  className={`mt-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                    rev.complimentTone === 'emerald'
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-indigo-50 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300'
                  }`}
                >
                  {rev.complimentTone === 'emerald' ? (
                    <Smile className="h-3 w-3" />
                  ) : (
                    <BookOpen className="h-3 w-3" />
                  )}
                  {rev.complimentTag}
                </span>
              </article>
            ))}
          </div>
        </section>

        {/* Selling / Sold / Liked Tabs (Html -> Body (3).jpg) */}
        <section>
          <div
            role="tablist"
            aria-label="내 거래 목록 탭"
            className="grid grid-cols-3 gap-1 rounded-full bg-indigo-50/90 p-1 dark:bg-slate-900 hc:border hc:border-white hc:bg-black"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeSubTab === 'selling'}
              onClick={() => setActiveSubTab('selling')}
              className={`min-h-[40px] rounded-full text-xs font-extrabold transition ${
                activeSubTab === 'selling'
                  ? 'bg-indigo-600 text-white shadow-xs hc:bg-yellow-400 hc:text-black'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              판매중 ({myActiveListings.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeSubTab === 'sold'}
              onClick={() => setActiveSubTab('sold')}
              className={`min-h-[40px] rounded-full text-xs font-extrabold transition ${
                activeSubTab === 'sold'
                  ? 'bg-indigo-600 text-white shadow-xs hc:bg-yellow-400 hc:text-black'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              거래완료 ({soldBadgeCount})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeSubTab === 'liked'}
              onClick={() => setActiveSubTab('liked')}
              className={`min-h-[40px] rounded-full text-xs font-extrabold transition ${
                activeSubTab === 'liked'
                  ? 'bg-indigo-600 text-white shadow-xs hc:bg-yellow-400 hc:text-black'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              찜한목록 ({likedBadgeCount})
            </button>
          </div>

          <div className="mt-3 space-y-2.5">
            {visibleItems.length === 0 ? (
              <div className="hc-surface rounded-3xl border border-slate-100 bg-white p-6 text-center text-xs text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                {activeSubTab === 'selling' && '현재 판매중인 매물이 없습니다.'}
                {activeSubTab === 'sold' &&
                  '이번 세션에서 완료된 거래가 여기에 표시됩니다. (누적 18건 거래완료)'}
                {activeSubTab === 'liked' && '관심 있는 매물의 하트 버튼을 눌러 찜해보세요.'}
              </div>
            ) : (
              visibleItems.map((item) => (
                <div
                  key={item.id}
                  className="hc-surface flex items-center gap-3 rounded-3xl border border-slate-100 bg-white p-3 shadow-xs dark:border-slate-800 dark:bg-slate-900"
                >
                  <button
                    type="button"
                    onClick={() => onSelectListing(item)}
                    className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl bg-slate-100 dark:bg-slate-800"
                  >
                    <SmartImage
                      src={item.image_url}
                      alt={item.title}
                      category={item.category}
                      className="h-full w-full object-cover"
                    />
                    {item.urgency_badge && (
                      <span className="absolute left-1.5 top-1.5 rounded-md bg-indigo-600 px-1.5 py-0.5 text-[9.5px] font-extrabold text-white">
                        {item.urgency_badge}
                      </span>
                    )}
                  </button>

                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                      {item.seller_dept} · {formatRelativeTime(item.created_at)}
                    </p>
                    <button
                      type="button"
                      onClick={() => onSelectListing(item)}
                      className="mt-0.5 block w-full text-left"
                    >
                      <h3 className="line-clamp-2 text-[13.5px] font-extrabold text-slate-900 dark:text-white">
                        {item.title}
                      </h3>
                    </button>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <span className="tabular-nums text-[15px] font-extrabold text-slate-900 dark:text-white hc:text-yellow-400">
                        {formatKRW(item.price_krw)}
                      </span>
                      <div className="flex items-center gap-2 text-[11px] text-slate-400">
                        {activeSubTab === 'selling' && (
                          <button
                            type="button"
                            onClick={() => onMarkSold(item.id)}
                            className="rounded-lg bg-emerald-50 px-2 py-1 text-[10.5px] font-bold text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950 dark:text-emerald-300"
                          >
                            거래완료 처리
                          </button>
                        )}
                        <span className="inline-flex items-center gap-0.5 tabular-nums">
                          <MessageSquare className="h-3 w-3" />
                          {item.chats_count ?? 1}
                        </span>
                        <span className="inline-flex items-center gap-0.5 tabular-nums">
                          <Heart className="h-3 w-3" />
                          {item.likes_count ?? 4}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </div>

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-3 backdrop-blur-xs sm:items-center"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSaveProfile}
            className="hc-surface w-full max-w-[440px] rounded-3xl bg-white p-5 shadow-2xl dark:bg-slate-900"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                학우 프로필 수정
              </h3>
              <button
                type="button"
                onClick={() => setShowEditModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="mt-4 space-y-3">
              <label className="block text-xs font-bold">
                <span className="text-slate-500 dark:text-slate-400">닉네임 / 이름</span>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </label>
              <label className="block text-xs font-bold">
                <span className="text-slate-500 dark:text-slate-400">소속 학과</span>
                <select
                  value={editDept}
                  onChange={(e) => setEditDept(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="항공운항과">항공운항과</option>
                  <option value="항공기계과">항공기계과</option>
                  <option value="컴퓨터정보과">컴퓨터정보과</option>
                  <option value="기계공학과">기계공학과</option>
                  <option value="물류시스템학과">물류시스템학과</option>
                </select>
              </label>
              <label className="block text-xs font-bold">
                <span className="text-slate-500 dark:text-slate-400">주 직거래 캠퍼스 존</span>
                <select
                  value={editZone}
                  onChange={(e) => setEditZone(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-bold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="종합관 앞">종합관 앞</option>
                  <option value="7호관 1층 로비">7호관 1층 로비</option>
                  <option value="학생회관 1층 카페 앞">학생회관 1층 카페 앞</option>
                  <option value="3호관 라운지">3호관 라운지</option>
                </select>
              </label>
            </div>
            <button
              type="submit"
              className="hc-primary-btn mt-5 min-h-[48px] w-full rounded-2xl bg-indigo-600 text-sm font-extrabold text-white"
            >
              저장하기
            </button>
          </form>
        </div>
      )}

      {/* Theme, Accessibility & Supabase Settings Modal */}
      {showSettingsModal && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-3 backdrop-blur-xs sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-label="테마 및 시스템 설정"
        >
          <div className="hc-surface max-h-[85vh] w-full max-w-[440px] overflow-y-auto rounded-3xl bg-white p-5 shadow-2xl dark:bg-slate-900">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                화면 테마 및 접근성 설정
              </h3>
              <button
                type="button"
                onClick={() => setShowSettingsModal(false)}
                className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 dark:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2">
              <p className="text-xs font-bold text-slate-500 dark:text-slate-400">
                테마 모드 선택
              </p>
              {[
                {
                  id: 'light' as ThemeMode,
                  label: '라이트 모드 (기본)',
                  desc: '인디고 & 코랄 캠퍼스 데이 테마',
                  icon: Sun,
                },
                {
                  id: 'dark' as ThemeMode,
                  label: '다크 모드',
                  desc: '야간 강의·도서관 눈부심 완화 테마',
                  icon: Moon,
                },
                {
                  id: 'high-contrast' as ThemeMode,
                  label: '고대비 접근성 모드 (WCAG AAA)',
                  desc: '시인성을 극대화한 순수 흑백·고대비 옐로우 테마',
                  icon: Eye,
                },
              ].map((opt) => {
                const Icon = opt.icon;
                const active = theme === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangeTheme(opt.id)}
                    className={`flex w-full items-center justify-between rounded-2xl border p-3 text-left transition ${
                      active
                        ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/50 hc:border-yellow-400 hc:bg-black'
                        : 'border-slate-200 dark:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <Icon className="h-4.5 w-4.5 text-indigo-600 dark:text-indigo-400 hc:text-yellow-400" />
                      <div>
                        <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                          {opt.label}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {opt.desc}
                        </p>
                      </div>
                    </div>
                    {active && (
                      <Check className="h-4 w-4 text-indigo-600 dark:text-indigo-400 hc:text-yellow-400" />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Supabase Connection & Schema Helper */}
            <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-3.5 dark:border-slate-700 dark:bg-slate-800/80">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5 text-xs font-extrabold text-slate-900 dark:text-white">
                  <Database className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Supabase 실시간 연동 상태</span>
                </div>
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                    !supabaseStatus.tableMissing
                      ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300'
                      : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                  }`}
                >
                  {!supabaseStatus.tableMissing ? 'DB 연결됨' : 'listings 테이블 생성 필요'}
                </span>
              </div>
              <p className="mt-1.5 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                {!supabaseStatus.tableMissing
                  ? 'Supabase listings 테이블과 Realtime 구독이 정상 연결되어 있습니다.'
                  : '현재 연결된 Supabase 프로젝트에 public.listings 테이블이 없어 로컬 캐시와 함께 동작 중입니다. 아래 SQL을 실행하면 즉시 DB 동기화가 활성화됩니다.'}
              </p>
              <button
                type="button"
                onClick={handleCopySql}
                className="mt-2.5 inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-white px-3 text-xs font-bold text-indigo-600 ring-1 ring-indigo-200 dark:bg-slate-900 dark:text-indigo-300 dark:ring-indigo-800"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>listings 테이블 생성 SQL 복사</span>
              </button>
            </div>

            <button
              type="button"
              onClick={() => {
                setShowSettingsModal(false);
                onReverifyStudent();
              }}
              className="mt-4 flex min-h-[46px] w-full items-center justify-center gap-1.5 rounded-2xl border border-rose-200 bg-rose-50 text-xs font-extrabold text-rose-600 dark:border-rose-900 dark:bg-rose-950/60 dark:text-rose-300"
            >
              <LogOut className="h-4 w-4" />
              <span>재학생 인증 화면으로 이동</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
