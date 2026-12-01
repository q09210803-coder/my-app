import { createClient, RealtimeChannel } from '@supabase/supabase-js';
import type { Listing } from '../types/app';

const SUPABASE_URL = 'https://gxdigwtybutalkfododx.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_qxOjzTa-nuQmYxTcJwq0Eg_b0oDNIfb';

export { SUPABASE_URL, SUPABASE_ANON_KEY };

export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  realtime: {
    params: {
      eventsPerSecond: 10,
    },
  },
});

export interface SupabaseFetchResult {
  data: Listing[];
  source: 'supabase' | 'fallback';
  tableMissing: boolean;
  errorMessage?: string;
}

export interface NewListingInput {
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
}

export interface SupabaseInsertResult {
  listing: Listing;
  persistedToSupabase: boolean;
  tableMissing: boolean;
  errorMessage?: string;
}

export const LISTINGS_SQL_SCHEMA = `-- 인하공전 마켓 (InhaTC Market) listings 테이블 생성 SQL
create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  price_krw integer not null,
  category text not null,
  seller_name text not null,
  seller_dept text not null,
  campus_zone text not null,
  condition_status text not null,
  urgency_badge text,
  free_period_slot text not null,
  safe_pay_enabled boolean not null default true,
  image_url text not null,
  created_at timestamptz not null default now()
);

alter table public.listings enable row level security;

create policy "Anyone can read listings"
  on public.listings for select
  using (true);

create policy "Anyone can insert listings"
  on public.listings for insert
  with check (true);

create policy "Anyone can update listings"
  on public.listings for update
  using (true);

alter publication supabase_realtime add table public.listings;`;

export async function fetchListingsFromSupabase(): Promise<SupabaseFetchResult> {
  try {
    const { data, error } = await supabase
      .from('listings')
      .select(
        'id, title, price_krw, category, seller_name, seller_dept, campus_zone, condition_status, urgency_badge, free_period_slot, safe_pay_enabled, image_url, created_at'
      )
      .order('created_at', { ascending: false });

    if (error) {
      const isTableMissing =
        error.code === 'PGRST205' ||
        error.message.includes('Could not find the table') ||
        error.message.includes('does not exist');
      return {
        data: [],
        source: 'fallback',
        tableMissing: isTableMissing,
        errorMessage: error.message,
      };
    }

    const normalized: Listing[] = (data ?? []).map((row) => ({
      id: String(row.id),
      title: String(row.title),
      price_krw: Number(row.price_krw ?? 0),
      category: String(row.category ?? '전공서적'),
      seller_name: String(row.seller_name ?? '인하학우'),
      seller_dept: String(row.seller_dept ?? '인하공전'),
      campus_zone: String(row.campus_zone ?? '7호관 1층 로비'),
      condition_status: String(row.condition_status ?? '필기/사용감 없음'),
      urgency_badge: row.urgency_badge ? String(row.urgency_badge) : null,
      free_period_slot: String(row.free_period_slot ?? '12:00 ~ 13:00'),
      safe_pay_enabled: Boolean(row.safe_pay_enabled ?? true),
      image_url: String(row.image_url ?? ''),
      created_at: String(row.created_at ?? new Date().toISOString()),
    }));

    return {
      data: normalized,
      source: 'supabase',
      tableMissing: false,
    };
  } catch (err) {
    return {
      data: [],
      source: 'fallback',
      tableMissing: false,
      errorMessage: err instanceof Error ? err.message : 'Network error',
    };
  }
}

export async function insertListingToSupabase(
  input: NewListingInput,
  extras?: Partial<Listing>
): Promise<SupabaseInsertResult> {
  const createdAt = new Date().toISOString();
  const payload = {
    title: input.title,
    price_krw: input.price_krw,
    category: input.category,
    seller_name: input.seller_name,
    seller_dept: input.seller_dept,
    campus_zone: input.campus_zone,
    condition_status: input.condition_status,
    urgency_badge: input.urgency_badge,
    free_period_slot: input.free_period_slot,
    safe_pay_enabled: input.safe_pay_enabled,
    image_url: input.image_url,
    created_at: createdAt,
  };

  try {
    const { data, error } = await supabase
      .from('listings')
      .insert([payload])
      .select(
        'id, title, price_krw, category, seller_name, seller_dept, campus_zone, condition_status, urgency_badge, free_period_slot, safe_pay_enabled, image_url, created_at'
      )
      .single();

    if (error || !data) {
      const isTableMissing =
        error?.code === 'PGRST205' ||
        Boolean(error?.message?.includes('Could not find the table'));
      const localListing: Listing = {
        ...payload,
        ...extras,
        id: `local-${Date.now()}`,
      };
      return {
        listing: localListing,
        persistedToSupabase: false,
        tableMissing: isTableMissing,
        errorMessage: error?.message,
      };
    }

    const inserted: Listing = {
      ...extras,
      id: String(data.id),
      title: String(data.title),
      price_krw: Number(data.price_krw),
      category: String(data.category),
      seller_name: String(data.seller_name),
      seller_dept: String(data.seller_dept),
      campus_zone: String(data.campus_zone),
      condition_status: String(data.condition_status),
      urgency_badge: data.urgency_badge ? String(data.urgency_badge) : null,
      free_period_slot: String(data.free_period_slot),
      safe_pay_enabled: Boolean(data.safe_pay_enabled),
      image_url: String(data.image_url),
      created_at: String(data.created_at),
    };

    return {
      listing: inserted,
      persistedToSupabase: true,
      tableMissing: false,
    };
  } catch (err) {
    return {
      listing: {
        ...payload,
        ...extras,
        id: `local-${Date.now()}`,
      },
      persistedToSupabase: false,
      tableMissing: false,
      errorMessage: err instanceof Error ? err.message : 'Insert error',
    };
  }
}

export function subscribeListingsRealtime(
  onInsert: (listing: Listing) => void,
  onStatus?: (connected: boolean) => void
): () => void {
  const channel: RealtimeChannel = supabase
    .channel('listings-realtime-feed')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: 'listings' },
      (payload) => {
        const row = payload.new as Record<string, unknown>;
        if (!row || !row.id) return;
        onInsert({
          id: String(row.id),
          title: String(row.title ?? ''),
          price_krw: Number(row.price_krw ?? 0),
          category: String(row.category ?? '전공서적'),
          seller_name: String(row.seller_name ?? '인하학우'),
          seller_dept: String(row.seller_dept ?? '인하공전'),
          campus_zone: String(row.campus_zone ?? '7호관 1층 로비'),
          condition_status: String(row.condition_status ?? '필기/사용감 없음'),
          urgency_badge: row.urgency_badge ? String(row.urgency_badge) : null,
          free_period_slot: String(row.free_period_slot ?? '12:00 ~ 13:00'),
          safe_pay_enabled: Boolean(row.safe_pay_enabled ?? true),
          image_url: String(row.image_url ?? ''),
          created_at: String(row.created_at ?? new Date().toISOString()),
        });
      }
    )
    .subscribe((status) => {
      onStatus?.(status === 'SUBSCRIBED');
    });

  return () => {
    void supabase.removeChannel(channel);
  };
}
