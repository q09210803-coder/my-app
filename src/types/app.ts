export type ThemeMode = 'light' | 'dark' | 'high-contrast';

export type AppTab = 'home' | 'safe-campus' | 'sell' | 'chat' | 'profile';

export interface Listing {
  id: string;
  title: string;
  price_krw: number;
  category: string;
  seller_name: string;
  seller_dept: string;
  campus_zone: string;
  condition_status: string;
  urgency_badge: string | null;
  free_period_slot: string;
  safe_pay_enabled: boolean;
  image_url: string;
  created_at: string;
  // Optional UI enrichment fields (client-side defaults if omitted by DB)
  description?: string;
  seller_year?: string;
  seller_manner_score?: number;
  original_price_krw?: number;
  cool_deal_enabled?: boolean;
  likes_count?: number;
  chats_count?: number;
  views_count?: number;
  is_urgent?: boolean;
  is_sold?: boolean;
  tags?: string[];
  extra_images?: string[];
}

export interface StudentProfile {
  name: string;
  studentId: string;
  email: string;
  department: string;
  classYear: string;
  mannerScore: number;
  maxMannerScore: number;
  topPercentile: string;
  onTimeCount: number;
  preferredZone: string;
  avgReplyMinutes: number;
  verifiedMethod: 'webmail' | 'ocr' | 'kakao';
  avatarUrl: string;
  freePeriods: string[];
}

export interface ChatMessage {
  id: string;
  sender: 'me' | 'other' | 'system';
  senderName?: string;
  text: string;
  timestamp: string;
  unread?: boolean;
}

export interface ChatThread {
  id: string;
  listingId: string;
  listingTitle: string;
  listingPrice: number;
  listingImage: string;
  partnerName: string;
  partnerDept: string;
  partnerAvatar: string;
  isOnline: boolean;
  responseHint: string;
  matchedSlot: string;
  matchedDuration: string;
  matchedZone: string;
  matchedZoneBadge: string;
  walkingMinutes: number;
  walkingRouteDesc: string;
  appointmentConfirmed: boolean;
  escrowCompleted: boolean;
  messages: ChatMessage[];
}

export interface ReviewItem {
  id: string;
  reviewerDeptYear: string;
  timeAgo: string;
  content: string;
  complimentTag: string;
  complimentTone: 'indigo' | 'emerald';
}

export interface SafeZoneInfo {
  id: string;
  name: string;
  shortName: string;
  badge?: string;
  badgeTone?: 'indigo' | 'emerald';
  description: string;
  cctvActive: boolean;
  mapX: number;
  mapY: number;
  walkingHint: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  timeAgo: string;
  unread: boolean;
  targetTab?: AppTab;
  listingId?: string;
}
