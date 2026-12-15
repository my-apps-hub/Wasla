import { LiveComment, LiveProduct, LiveShopState, SocialPlatform } from '../types';
import { DEMO_LIVE_COMMENTS, DEMO_LIVE_PRODUCTS } from './demoData';

export const LIVESTREAM_HOST_IMAGE =
  '/src/assets/images/livestream_host_studio_1797186972800.jpg';

const LIVE_SHOP_STORAGE_KEY = 'wasla_live_shop_v2';

export const INITIAL_LIVE_PRODUCTS: LiveProduct[] = DEMO_LIVE_PRODUCTS;
export const INITIAL_LIVE_COMMENTS: LiveComment[] = DEMO_LIVE_COMMENTS;

export const PLATFORM_CHANNELS: {
  id: SocialPlatform;
  label: string;
  handle: string;
  baseViewers: number;
  baseItemsCount: number;
  accentHex: string;
}[] = [
  {
    id: 'TikTok',
    label: 'TikTok',
    handle: '@wasla.demo',
    baseViewers: 5620,
    baseItemsCount: 15,
    accentHex: '#0F172A',
  },
  {
    id: 'Instagram',
    label: 'Instagram',
    handle: '@wasla.demo',
    baseViewers: 3840,
    baseItemsCount: 28,
    accentHex: '#E11D48',
  },
  {
    id: 'WhatsApp',
    label: 'WhatsApp',
    handle: 'WhatsApp Catalog',
    baseViewers: 1490,
    baseItemsCount: 22,
    accentHex: '#16A34A',
  },
  {
    id: 'Facebook',
    label: 'Facebook',
    handle: 'Demo Storefront',
    baseViewers: 980,
    baseItemsCount: 14,
    accentHex: '#1D63ED',
  },
];

export const DEFAULT_LIVE_SHOP_STATE: LiveShopState = {
  isLive: true,
  activePlatform: 'TikTok',
  pinnedProductId: 'prod-carafe',
  viewerCount: 5620,
  likesCount: 25400,
  products: INITIAL_LIVE_PRODUCTS,
  comments: INITIAL_LIVE_COMMENTS,
};

export const EMPTY_LIVE_SHOP_STATE: LiveShopState = {
  isLive: false,
  activePlatform: 'TikTok',
  pinnedProductId: '',
  viewerCount: 0,
  likesCount: 0,
  products: [],
  comments: [],
};

export function loadLiveShopState(): LiveShopState {
  if (typeof window === 'undefined') return DEFAULT_LIVE_SHOP_STATE;
  try {
    const raw = window.localStorage.getItem(LIVE_SHOP_STORAGE_KEY);
    if (!raw) {
      window.localStorage.setItem(
        LIVE_SHOP_STORAGE_KEY,
        JSON.stringify(DEFAULT_LIVE_SHOP_STATE)
      );
      return DEFAULT_LIVE_SHOP_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<LiveShopState>;
    if (
      parsed &&
      Array.isArray(parsed.products) &&
      parsed.products.length > 0 &&
      Array.isArray(parsed.comments)
    ) {
      return {
        isLive: typeof parsed.isLive === 'boolean' ? parsed.isLive : true,
        activePlatform: parsed.activePlatform || 'TikTok',
        pinnedProductId: parsed.pinnedProductId || parsed.products[0].id,
        viewerCount:
          typeof parsed.viewerCount === 'number' ? parsed.viewerCount : 5620,
        likesCount:
          typeof parsed.likesCount === 'number' ? parsed.likesCount : 25400,
        products: parsed.products,
        comments: parsed.comments,
      };
    }
  } catch (err) {
    console.warn('Could not read Wasla Live Shop state:', err);
  }
  return DEFAULT_LIVE_SHOP_STATE;
}

export function saveLiveShopState(state: LiveShopState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LIVE_SHOP_STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Could not persist Wasla Live Shop state:', err);
  }
}

export function loadUserLiveShopState(uid: string): LiveShopState {
  if (typeof window === 'undefined' || !uid) return EMPTY_LIVE_SHOP_STATE;
  try {
    const raw = window.localStorage.getItem(`wasla_live_shop_user_${uid}`);
    if (!raw) {
      return EMPTY_LIVE_SHOP_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<LiveShopState>;
    const products = Array.isArray(parsed.products) ? parsed.products : [];
    const comments = Array.isArray(parsed.comments) ? parsed.comments : [];
    return {
      isLive: typeof parsed.isLive === 'boolean' ? parsed.isLive : false,
      activePlatform: parsed.activePlatform || 'TikTok',
      pinnedProductId: parsed.pinnedProductId || products[0]?.id || '',
      viewerCount: typeof parsed.viewerCount === 'number' ? parsed.viewerCount : 0,
      likesCount: typeof parsed.likesCount === 'number' ? parsed.likesCount : 0,
      products,
      comments,
    };
  } catch {
    return EMPTY_LIVE_SHOP_STATE;
  }
}

export function saveUserLiveShopState(uid: string, state: LiveShopState): void {
  if (typeof window === 'undefined' || !uid) return;
  try {
    window.localStorage.setItem(`wasla_live_shop_user_${uid}`, JSON.stringify(state));
  } catch (err) {
    console.warn('Could not persist user Live Shop state:', err);
  }
}
