import React, { useCallback, useEffect, useState } from 'react';
import {
  Eye,
  Home,
  MessageSquare,
  Moon,
  Plus,
  Shield,
  Sun,
  User,
} from 'lucide-react';
import { ChatScreen } from './components/ChatScreen';
import { CreateListingModal } from './components/CreateListingModal';
import { HomeFeedScreen } from './components/HomeFeedScreen';
import { OnboardingScreen } from './components/OnboardingScreen';
import { ProductDetailScreen } from './components/ProductDetailScreen';
import { ProfileScreen } from './components/ProfileScreen';
import { SafeCampusScreen } from './components/SafeCampusScreen';
import {
  IMG_PROFILE,
  INITIAL_CHAT_THREADS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PROFILE,
  SEED_LISTINGS,
} from './data/seedData';
import {
  fetchListingsFromSupabase,
  insertListingToSupabase,
  NewListingInput,
  subscribeListingsRealtime,
} from './lib/supabase';
import type {
  AppTab,
  ChatThread,
  Listing,
  NotificationItem,
  StudentProfile,
  ThemeMode,
} from './types/app';

const STORAGE_VERIFIED_KEY = 'inhatc_verified_v1';
const STORAGE_THEME_KEY = 'inhatc_theme_v1';
const STORAGE_LISTINGS_KEY = 'inhatc_local_listings_v1';
const STORAGE_LIKES_KEY = 'inhatc_liked_ids_v1';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_THEME_KEY) as ThemeMode | null;
      if (saved === 'light' || saved === 'dark' || saved === 'high-contrast') {
        return saved;
      }
    } catch {
      // ignore
    }
    return 'light';
  });

  const [isVerified, setIsVerified] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_VERIFIED_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [profile, setProfile] = useState<StudentProfile>(INITIAL_PROFILE);
  const [activeTab, setActiveTab] = useState<AppTab>('home');
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);
  const [showSellModal, setShowSellModal] = useState(false);

  const [listings, setListings] = useState<Listing[]>(() => {
    try {
      const cached = localStorage.getItem(STORAGE_LISTINGS_KEY);
      if (cached) {
        const parsed = JSON.parse(cached) as Listing[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return SEED_LISTINGS;
  });

  const [likedIds, setLikedIds] = useState<Set<string>>(() => {
    try {
      const cached = localStorage.getItem(STORAGE_LIKES_KEY);
      if (cached) {
        return new Set(JSON.parse(cached) as string[]);
      }
    } catch {
      // ignore
    }
    return new Set([
      'seed-c-concert',
      'seed-aero-book',
      'seed-cabin-jacket',
      'my-shoes-235',
      'my-cabin-workbook',
    ]);
  });

  const [threads, setThreads] = useState<ChatThread[]>(INITIAL_CHAT_THREADS);
  const [activeThreadId, setActiveThreadId] = useState<string>(
    INITIAL_CHAT_THREADS[0].id
  );
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );

  const [supabaseStatus, setSupabaseStatus] = useState<{
    connected: boolean;
    tableMissing: boolean;
  }>({ connected: false, tableMissing: false });

  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const t = setTimeout(() => setToastMessage(null), 2800);
    return () => clearTimeout(t);
  }, [toastMessage]);

  // Apply light / dark / high-contrast classes to <html>
  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.classList.toggle('high-contrast', theme === 'high-contrast');
    try {
      localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme]);

  // Persist local listings cache
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LISTINGS_KEY, JSON.stringify(listings));
    } catch {
      // ignore
    }
  }, [listings]);

  // Persist liked IDs
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_LIKES_KEY, JSON.stringify(Array.from(likedIds)));
    } catch {
      // ignore
    }
  }, [likedIds]);

  // Fetch initial listings from Supabase + subscribe to Realtime postgres_changes
  useEffect(() => {
    let active = true;

    async function loadSupabase() {
      const res = await fetchListingsFromSupabase();
      if (!active) return;

      setSupabaseStatus({
        connected: res.source === 'supabase',
        tableMissing: res.tableMissing,
      });

      if (res.source === 'supabase' && res.data.length > 0) {
        setListings((prev) => {
          const existingIds = new Set(res.data.map((r) => r.id));
          const seedRest = prev.filter((item) => !existingIds.has(item.id));
          return [...res.data, ...seedRest];
        });
      }
    }

    void loadSupabase();

    const unsubscribe = subscribeListingsRealtime(
      (newRow) => {
        setListings((prev) => {
          if (prev.some((p) => p.id === newRow.id)) return prev;
          return [newRow, ...prev];
        });
      },
      (isConnected) => {
        setSupabaseStatus((prev) => ({ ...prev, connected: isConnected }));
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  const handleVerified = (payload: {
    email: string;
    studentId: string;
    department: string;
    name: string;
    method: 'webmail' | 'ocr' | 'kakao';
  }) => {
    setProfile((prev) => ({
      ...prev,
      email: payload.email,
      studentId: payload.studentId,
      department: payload.department,
      name: payload.name,
      verifiedMethod: payload.method,
    }));
    setIsVerified(true);
    try {
      localStorage.setItem(STORAGE_VERIFIED_KEY, 'true');
    } catch {
      // ignore
    }
    showToast(`인하공전 ${payload.department} 재학생 인증이 완료되었어요!`);
  };

  const handleToggleLike = (id: string) => {
    setLikedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSubmitListing = async (
    payload: NewListingInput,
    extras: Partial<Listing>
  ) => {
    const result = await insertListingToSupabase(payload, extras);

    setListings((prev) => {
      const withoutDup = prev.filter((item) => item.id !== result.listing.id);
      return [result.listing, ...withoutDup];
    });

    setSupabaseStatus((prev) => ({
      ...prev,
      tableMissing: result.tableMissing,
      connected: result.persistedToSupabase || prev.connected,
    }));

    setShowSellModal(false);
    setSelectedListing(null);
    setActiveTab('home');

    showToast(
      result.persistedToSupabase
        ? 'Supabase DB에 매물이 등록되어 피드에 실시간 반영되었어요!'
        : '새 매물이 캠퍼스 피드 최상단에 등록되었어요!'
    );
  };

  const handleStartChat = (listing: Listing, selectedZone: string) => {
    const existing = threads.find((t) => t.listingId === listing.id);
    if (existing) {
      setActiveThreadId(existing.id);
      setSelectedListing(null);
      setActiveTab('chat');
      return;
    }

    const newThread: ChatThread = {
      id: `thread-${Date.now()}`,
      listingId: listing.id,
      listingTitle: listing.title,
      listingPrice: listing.price_krw,
      listingImage: listing.image_url,
      partnerName: listing.seller_name,
      partnerDept: listing.seller_dept,
      partnerAvatar: IMG_PROFILE,
      isOnline: true,
      responseHint: '온라인 · 30초 내 응답',
      matchedSlot: listing.free_period_slot || '이번 주 목요일 12:15 ~ 12:45',
      matchedDuration: '(공강 매칭)',
      matchedZone: selectedZone || listing.campus_zone,
      matchedZoneBadge: 'CCTV 안심구역',
      walkingMinutes: 3,
      walkingRouteDesc: `인하공전 ${selectedZone || listing.campus_zone}`,
      appointmentConfirmed: false,
      escrowCompleted: false,
      messages: [
        {
          id: `msg-${Date.now()}`,
          sender: 'other',
          senderName: listing.seller_name,
          text: `안녕하세요! '${listing.title}' 관심 감사해요. ${
            selectedZone || listing.campus_zone
          }에서 공강 시간에 바로 직거래 가능합니다!`,
          timestamp: '방금 전',
        },
      ],
    };

    setThreads((prev) => [newThread, ...prev]);
    setActiveThreadId(newThread.id);
    setSelectedListing(null);
    setActiveTab('chat');
  };

  const handleConfirmAppointment = (threadId: string) => {
    setThreads((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t;
        return {
          ...t,
          appointmentConfirmed: true,
          messages: [
            ...t.messages,
            {
              id: `sys-${Date.now()}`,
              sender: 'system',
              text: `${t.matchedSlot} · ${t.matchedZone} 직거래 약속이 확정되었습니다!`,
              timestamp: '방금 전',
            },
          ],
        };
      })
    );
    showToast('공강 직거래 약속이 확정되었어요!');
  };

  const handleCompleteEscrow = (threadId: string) => {
    setThreads((prev) =>
      prev.map((t) =>
        t.id === threadId ? { ...t, escrowCompleted: true } : t
      )
    );
    showToast('인하 세이프 페이 구매확정이 완료되어 판매자에게 정산되었어요.');
  };

  const handleSendMessage = (threadId: string, text: string) => {
    const timeLabel = new Date().toLocaleTimeString('ko-KR', {
      hour: 'numeric',
      minute: '2-digit',
    });

    setThreads((prev) =>
      prev.map((t) => {
        if (t.id !== threadId) return t;
        return {
          ...t,
          messages: [
            ...t.messages,
            {
              id: `me-${Date.now()}`,
              sender: 'me',
              text,
              timestamp: timeLabel,
              unread: true,
            },
          ],
        };
      })
    );

    // Realistic campus classmate auto-reply
    setTimeout(() => {
      setThreads((prev) =>
        prev.map((t) => {
          if (t.id !== threadId) return t;
          let replyText = '네 확인했습니다! 공강 시간에 맞춰 안전구역에서 뵐게요 😊';
          if (text.includes('도착')) {
            replyText = '저도 지금 엘리베이터 내려가고 있어요! 1분 뒤에 봬요!';
          } else if (text.includes('늦을')) {
            replyText = '괜찮아요 학우님! 천천히 조심히 오세요, 의자에 앉아 있을게요.';
          } else if (text.includes('에스크로')) {
            replyText = '구매확정 감사합니다! 매너학점 최고점 드릴게요 👍';
          }
          return {
            ...t,
            messages: [
              ...t.messages.map((m) => ({ ...m, unread: false })),
              {
                id: `other-${Date.now()}`,
                sender: 'other',
                senderName: t.partnerName,
                text: replyText,
                timestamp: new Date().toLocaleTimeString('ko-KR', {
                  hour: 'numeric',
                  minute: '2-digit',
                }),
              },
            ],
          };
        })
      );
    }, 950);
  };

  const handleSafePayComplete = (listing: Listing, zone: string) => {
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        title: '인하 세이프 페이 예치 완료',
        body: `'${listing.title}' 대금이 안전하게 예치되었습니다. (${zone})`,
        timeAgo: '방금 전',
        unread: true,
        targetTab: 'chat',
      },
      ...prev,
    ]);
  };

  const handleMarkSold = (id: string) => {
    setListings((prev) =>
      prev.map((item) => (item.id === id ? { ...item, is_sold: true } : item))
    );
    showToast('거래완료 처리되었어요! 매너학점이 +0.02 상승했습니다.');
  };

  const handleTabClick = (tab: AppTab) => {
    setSelectedListing(null);
    if (tab === 'sell') {
      setShowSellModal(true);
      return;
    }
    setActiveTab(tab);
  };

  return (
    <div className="min-h-screen bg-[#E8ECF5] transition-colors dark:bg-[#050811] hc:bg-black sm:py-5">
      {/* Subtle Desktop Theme & Quick Frame Bar */}
      <div className="mx-auto mb-3 hidden max-w-[460px] items-center justify-between px-1 sm:flex">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-slate-300 hc:text-yellow-400">
          <span>InhaTC Market · 인하공전 전용</span>
        </div>
        <div className="flex items-center gap-1 rounded-full border border-slate-200 bg-white/90 p-1 shadow-2xs dark:border-slate-700 dark:bg-slate-900 hc:border-white hc:bg-black">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
              theme === 'light'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Sun className="h-3 w-3" />
            라이트
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
              theme === 'dark'
                ? 'bg-indigo-600 text-white'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Moon className="h-3 w-3" />
            다크
          </button>
          <button
            type="button"
            onClick={() => setTheme('high-contrast')}
            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold transition ${
              theme === 'high-contrast'
                ? 'bg-yellow-400 text-black'
                : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            <Eye className="h-3 w-3" />
            고대비
          </button>
        </div>
      </div>

      {/* Centered Mobile Viewport Frame (430px~460px) */}
      <main className="relative mx-auto min-h-screen w-full max-w-[460px] overflow-x-hidden bg-white shadow-2xl dark:bg-slate-950 hc:bg-black sm:min-h-[844px] sm:rounded-[34px] sm:border sm:border-slate-200/80 dark:sm:border-slate-800 hc:sm:border-2 hc:sm:border-white">
        {!isVerified ? (
          <OnboardingScreen
            theme={theme}
            onChangeTheme={setTheme}
            onVerified={handleVerified}
          />
        ) : showSellModal ? (
          <CreateListingModal
            profile={profile}
            onClose={() => setShowSellModal(false)}
            onSubmitListing={handleSubmitListing}
            onShowToast={showToast}
          />
        ) : selectedListing ? (
          <ProductDetailScreen
            listing={selectedListing}
            profile={profile}
            isLiked={likedIds.has(selectedListing.id)}
            onToggleLike={handleToggleLike}
            onBack={() => setSelectedListing(null)}
            onStartChat={handleStartChat}
            onSafePayComplete={handleSafePayComplete}
            onShowToast={showToast}
          />
        ) : (
          <>
            {activeTab === 'home' && (
              <HomeFeedScreen
                listings={listings}
                likedIds={likedIds}
                onToggleLike={handleToggleLike}
                onSelectListing={(item) => setSelectedListing(item)}
                onOpenSell={() => setShowSellModal(true)}
                onNavigateTab={handleTabClick}
                profile={profile}
                theme={theme}
                onChangeTheme={setTheme}
                notifications={notifications}
                onMarkNotificationsRead={() =>
                  setNotifications((prev) =>
                    prev.map((n) => ({ ...n, unread: false }))
                  )
                }
              />
            )}

            {activeTab === 'safe-campus' && (
              <SafeCampusScreen
                listings={listings}
                onSelectListing={(item) => setSelectedListing(item)}
              />
            )}

            {activeTab === 'chat' && (
              <ChatScreen
                threads={threads}
                activeThreadId={activeThreadId}
                onSelectThread={(id) => setActiveThreadId(id)}
                onConfirmAppointment={handleConfirmAppointment}
                onSendMessage={handleSendMessage}
                onCompleteEscrow={handleCompleteEscrow}
                onShowToast={showToast}
              />
            )}

            {activeTab === 'profile' && (
              <ProfileScreen
                profile={profile}
                onUpdateProfile={(next) =>
                  setProfile((prev) => ({ ...prev, ...next }))
                }
                onReverifyStudent={() => setIsVerified(false)}
                listings={listings}
                likedIds={likedIds}
                onSelectListing={(item) => setSelectedListing(item)}
                onMarkSold={handleMarkSold}
                theme={theme}
                onChangeTheme={setTheme}
                supabaseStatus={supabaseStatus}
                onShowToast={showToast}
              />
            )}

            {/* Fixed Bottom Tab Navigation Bar (홈, 안전캠퍼스, + 등록, 채팅, 내정보) */}
            <nav
              aria-label="하단 내비게이션"
              className="fixed bottom-0 left-1/2 z-40 grid h-16 w-full max-w-[460px] -translate-x-1/2 grid-cols-5 items-center border-t border-slate-100 bg-white/95 px-1 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95 hc:border-t-2 hc:border-white hc:bg-black"
            >
              <button
                type="button"
                onClick={() => handleTabClick('home')}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[10.5px] font-bold transition ${
                  activeTab === 'home'
                    ? 'text-indigo-600 dark:text-indigo-400 hc:text-yellow-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Home className="h-5 w-5" />
                <span>홈</span>
              </button>

              <button
                type="button"
                onClick={() => handleTabClick('safe-campus')}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[10.5px] font-bold transition ${
                  activeTab === 'safe-campus'
                    ? 'text-indigo-600 dark:text-indigo-400 hc:text-yellow-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <Shield className="h-5 w-5" />
                <span>안전캠퍼스</span>
              </button>

              <button
                type="button"
                onClick={() => handleTabClick('sell')}
                className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[10.5px] font-extrabold text-indigo-600 dark:text-indigo-400 hc:text-yellow-400"
              >
                <span className="hc-primary-btn -mt-5 flex h-11 w-11 items-center justify-center rounded-full bg-indigo-600 text-white shadow-lg shadow-indigo-600/30 ring-4 ring-white dark:ring-slate-900">
                  <Plus className="h-5 w-5 stroke-[2.8]" />
                </span>
                <span>등록</span>
              </button>

              <button
                type="button"
                onClick={() => handleTabClick('chat')}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[10.5px] font-bold transition ${
                  activeTab === 'chat'
                    ? 'text-indigo-600 dark:text-indigo-400 hc:text-yellow-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <MessageSquare className="h-5 w-5" />
                <span>채팅</span>
              </button>

              <button
                type="button"
                onClick={() => handleTabClick('profile')}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 text-[10.5px] font-bold transition ${
                  activeTab === 'profile'
                    ? 'text-indigo-600 dark:text-indigo-400 hc:text-yellow-400'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
              >
                <User className="h-5 w-5" />
                <span>내정보</span>
              </button>
            </nav>
          </>
        )}

        {/* Toast Notification */}
        {toastMessage && (
          <div
            role="status"
            aria-live="polite"
            className="fixed bottom-20 left-1/2 z-50 w-[90%] max-w-[400px] -translate-x-1/2 rounded-2xl bg-slate-900/95 px-4 py-3 text-center text-xs font-bold text-white shadow-xl backdrop-blur-md dark:bg-indigo-600 hc:border-2 hc:border-yellow-400 hc:bg-black hc:text-yellow-400"
          >
            {toastMessage}
          </div>
        )}
      </main>
    </div>
  );
}
