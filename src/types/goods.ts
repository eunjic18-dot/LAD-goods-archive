export type CharacterId = 'all' | 'xavier' | 'zayne' | 'rafayel' | 'sylus' | 'caleb';

export interface CharacterInfo {
  id: CharacterId;
  nameKr: string;
  nameEn: string;
  nameCn: string;
  title: string;
  evol: string;
  quote: string;
  primaryColor: string;
  accentColor: string;
  gradientBg: string;
  glowColor: string;
  badgeClass: string;
  iconSymbol: string;
  avatarUrl: string;
  description: string;
}

export type GoodsCategory =
  | 'acrylic' // 아크릴 (스탠드/블록)
  | 'badge' // 뱃지 (캔뱃지/메탈)
  | 'card' // 포카/지류/색지
  | 'keyring' // 키링/참
  | 'plush' // 인형/누이
  | 'figure' // 피규어
  | 'jewelry' // 주얼리/반지
  | 'fragrance' // 향수/프래그런스
  | 'lifestyle' // 생활/잡화
  | 'stationery' // 도서/음반
  | 'other'; // 기타

export type Language = 'ko' | 'en' | 'ja' | 'zh';

export interface GoodsItem {
  id: string;
  name: string;
  nameZh?: string; // 중국어 상품명 (외국어 언어 모드 시 우선 노출)
  characterId: CharacterId;
  category: GoodsCategory;
  series: string;
  releaseDate?: string;
  priceCny: number | string; // 위안화 기준 (¥) 또는 '구매 특전', '콜라보 증정' 등
  specs?: string; // Optional
  tags: string[];
  imageUrl: string;
  images?: string[]; // Multiple photos support (Requirement #1)
  description?: string;
  externalUrl?: string; // 샤오홍슈, 타오바오 등 참고 링크 (Requirement #7)
  isCustom?: boolean;
}

export interface UserItemRecord {
  owned: boolean;
  ownedCount: number;
  actualPriceCny?: number | string;
  orderPlace?: string;
  wishlist: boolean;
  favorite: boolean;
  userNote?: string;
}

export type StatusFilter = 'all' | 'owned' | 'wishlist' | 'favorite';

export type SortOption = 'newest' | 'oldest' | 'price-asc' | 'price-desc' | 'name';

export interface UserAccount {
  type: 'google' | 'general' | 'twitter' | 'guest';
  identifier: string; // email or username
  displayName: string;
  avatarUrl?: string;
  isAdmin: boolean;
}

export interface UserProfile {
  nickname: string;
  email: string;
  mainCharacter: CharacterId;
  updatedAt: string;
}
