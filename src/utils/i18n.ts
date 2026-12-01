import { CharacterId, GoodsCategory, Language } from '../types/goods';

export const LANGUAGE_LABELS: Record<Language, string> = {
  ko: '한국어',
  en: 'EN',
  ja: '日本語',
  zh: '中文',
};

// Character Names in 4 languages
export const CHARACTER_NAMES_I18N: Record<CharacterId, Record<Language, string>> = {
  all: {
    ko: '전체',
    en: 'All',
    ja: '全て',
    zh: '全部',
  },
  xavier: {
    ko: '심성훈',
    en: 'Xavier',
    ja: 'セイヤ',
    zh: '沈星回',
  },
  zayne: {
    ko: '이서언',
    en: 'Zayne',
    ja: 'レイ',
    zh: '黎深',
  },
  rafayel: {
    ko: '기욱',
    en: 'Rafayel',
    ja: 'ホムラ',
    zh: '祁煜',
  },
  sylus: {
    ko: '진운',
    en: 'Sylus',
    ja: 'シン',
    zh: '秦彻',
  },
  caleb: {
    ko: '하우주',
    en: 'Caleb',
    ja: 'マヒル',
    zh: '夏以昼',
  },
};

// Unified Category Names in 4 languages
export const CATEGORY_NAMES_I18N: Record<GoodsCategory, Record<Language, string>> = {
  acrylic: {
    ko: '아크릴',
    en: 'Acrylic',
    ja: 'アクリル',
    zh: '亚克力',
  },
  badge: {
    ko: '뱃지',
    en: 'Badge',
    ja: '缶バッジ',
    zh: '徽章',
  },
  card: {
    ko: '포토카드/지류',
    en: 'Photocards & Paper',
    ja: 'トレカ・紙類',
    zh: '色纸·小卡',
  },
  keyring: {
    ko: '키링',
    en: 'Keychain',
    ja: 'キーホルダー',
    zh: '钥匙扣',
  },
  plush: {
    ko: '인형',
    en: 'Plush',
    ja: 'ぬいぐるみ',
    zh: '毛绒玩偶',
  },
  figure: {
    ko: '피규어',
    en: 'Figure',
    ja: 'フィギュア',
    zh: '手办·模型',
  },
  jewelry: {
    ko: '주얼리',
    en: 'Jewelry',
    ja: 'ジュエリー',
    zh: '珠宝饰品',
  },
  fragrance: {
    ko: '향수',
    en: 'Fragrance',
    ja: '香水',
    zh: '香水',
  },
  lifestyle: {
    ko: '생활/잡화',
    en: 'Lifestyle',
    ja: '生活雑貨',
    zh: '生活杂货',
  },
  stationery: {
    ko: '도서/음반',
    en: 'Books & Music',
    ja: '書籍・CD',
    zh: '图书音乐',
  },
  other: {
    ko: '기타',
    en: 'Other',
    ja: 'その他',
    zh: '其他',
  },
};

export const UNIFIED_CATEGORIES: { id: GoodsCategory; key: string }[] = [
  { id: 'acrylic', key: 'acrylic' },
  { id: 'badge', key: 'badge' },
  { id: 'card', key: 'card' },
  { id: 'keyring', key: 'keyring' },
  { id: 'plush', key: 'plush' },
  { id: 'figure', key: 'figure' },
  { id: 'jewelry', key: 'jewelry' },
  { id: 'fragrance', key: 'fragrance' },
  { id: 'lifestyle', key: 'lifestyle' },
  { id: 'stationery', key: 'stationery' },
  { id: 'other', key: 'other' },
];

// UI Translations
export const UI_STRINGS: Record<string, Record<Language, string>> = {
  appTitle: {
    ko: '러브앤딥스페이스 굿즈 아카이브',
    en: 'Love and Deepspace Goods Archive',
    ja: '恋と深空 グッズアーカイブ',
    zh: '恋与深空 周边档案库',
  },
  currencyNote: {
    ko: '위안화(¥) 기준 · 계정별 독립 저장',
    en: 'Prices in CNY(¥) · Saved per account',
    ja: '人民元（¥）基準 · アカウント別保存',
    zh: '以人民币(¥)为准 · 账号独立保存',
  },
  all: {
    ko: '전체',
    en: 'All',
    ja: '全て',
    zh: '全部',
  },
  ownedGoods: {
    ko: '구매한 굿즈',
    en: 'Owned',
    ja: '所持グッズ',
    zh: '已购周边',
  },
  markOwned: {
    ko: '구매 전',
    en: 'Not Owned',
    ja: '未所持',
    zh: '未购',
  },
  ownedCompleted: {
    ko: '구매 완료',
    en: 'Owned',
    ja: '所持済み',
    zh: '已拥有',
  },
  ownedTag: {
    ko: '보유',
    en: 'Owned',
    ja: '所持',
    zh: '已拥',
  },
  wishlist: {
    ko: '위시리스트',
    en: 'Wishlist',
    ja: 'ウィッシュリスト',
    zh: '心愿单',
  },
  wishlistAdded: {
    ko: '위시리스트에 담김',
    en: 'In Wishlist',
    ja: 'ウィッシュリスト入り',
    zh: '已加入心愿单',
  },
  addToWishlist: {
    ko: '위시리스트 담기',
    en: 'Add to Wishlist',
    ja: 'ウィッシュリストに追加',
    zh: '加入心愿单',
  },
  wishShort: {
    ko: '위시',
    en: 'Wish',
    ja: 'ウィッシュ',
    zh: '心愿',
  },
  ownedShort: {
    ko: '보유',
    en: 'Owned',
    ja: '所持',
    zh: '拥有',
  },
  itemCountUnit: {
    ko: '개',
    en: '',
    ja: '個',
    zh: '件',
  },
  favorites: {
    ko: '즐겨찾기',
    en: 'Favorites',
    ja: 'お気に入り',
    zh: '收藏夹',
  },
  favoriteAdded: {
    ko: '즐겨찾기 해제',
    en: 'Remove Favorite',
    ja: 'お気に入り解除',
    zh: '取消收藏',
  },
  favoriteAdd: {
    ko: '즐겨찾기 추가',
    en: 'Add to Favorites',
    ja: 'お気に入り追加',
    zh: '加入收藏',
  },
  stats: {
    ko: '통계',
    en: 'Stats',
    ja: '統計',
    zh: '统计',
  },
  statsTitle: {
    ko: '수집 현황 & 위시 예산',
    en: 'Collection Stats & Wish Budget',
    ja: '収集状況 ＆ ウィッシュ予算',
    zh: '收集统计 & 心愿预算',
  },
  charStatsTitle: {
    ko: '캐릭터별 수집 현황',
    en: 'Collection by Character',
    ja: 'キャラクター別所持状況',
    zh: '各角色收集情况',
  },
  wishlistEstimated: {
    ko: '위시리스트 예상액',
    en: 'Wishlist Estimate',
    ja: 'ウィッシュリスト予定額',
    zh: '心愿单预估金额',
  },
  searchPlaceholder: {
    ko: '굿즈명, 시리즈명 검색...',
    en: 'Search goods, series...',
    ja: 'グッズ名、シリーズを検索...',
    zh: '搜索周边、系列名称...',
  },
  rules: {
    ko: '이용 규칙',
    en: 'Guide',
    ja: '利用規約',
    zh: '使用指南',
  },
  rulesTitle: {
    ko: '아카이브 이용 규칙 & 안내',
    en: 'Archive Guide & Rules',
    ja: 'アーカイブ利用規約 ＆ ご案内',
    zh: '周边档案库使用指南与说明',
  },
  batchManage: {
    ko: '선택 관리',
    en: 'Batch Manage',
    ja: '一括管理',
    zh: '批量管理',
  },
  batchDelete: {
    ko: '선택 삭제',
    en: 'Delete Selected',
    ja: '選択削除',
    zh: '批量删除',
  },
  selectAll: {
    ko: '전체 선택',
    en: 'Select All',
    ja: '全選択',
    zh: '全选',
  },
  deselectAll: {
    ko: '선택 해제',
    en: 'Deselect All',
    ja: '選択解除',
    zh: '取消全选',
  },
  exitBatch: {
    ko: '관리 종료',
    en: 'Done',
    ja: '完了',
    zh: '完成',
  },
  selectedCountSuffix: {
    ko: '개 선택됨',
    en: ' selected',
    ja: '個選択中',
    zh: '项已选',
  },
  batchDeleteConfirm: {
    ko: '선택한 굿즈를 카탈로그에서 모두 삭제하시겠습니까?',
    en: 'Delete all selected goods from the catalog?',
    ja: '選択したグッズをカタログからすべて削除しますか？',
    zh: '确定将选中的周边从档案库中全部删除吗？',
  },
  twitterOfficialPopupBtn: {
    ko: 'X (트위터) 계정 로그인',
    en: 'Sign in with X (Twitter)',
    ja: 'X（Twitter）アカウントでログイン',
    zh: '使用 X（Twitter）账号登录',
  },
  allCategories: {
    ko: '전체 카테고리',
    en: 'All Categories',
    ja: '全てのカテゴリ',
    zh: '全部分类',
  },
  sortNewest: {
    ko: '최신순',
    en: 'Newest',
    ja: '最新順',
    zh: '最新',
  },
  sortOldest: {
    ko: '오래된순',
    en: 'Oldest',
    ja: '古い順',
    zh: '最早',
  },
  sortPriceAsc: {
    ko: '가격 낮은순',
    en: 'Price: Low to High',
    ja: '価格が低い順',
    zh: '价格从低到高',
  },
  sortPriceDesc: {
    ko: '가격 높은순',
    en: 'Price: High to Low',
    ja: '価格が高い順',
    zh: '价格从高到低',
  },
  sortName: {
    ko: '이름순',
    en: 'Name',
    ja: '名前順',
    zh: '名称',
  },
  login: {
    ko: '로그인',
    en: 'Login',
    ja: 'ログイン',
    zh: '登录',
  },
  logout: {
    ko: '로그아웃',
    en: 'Logout',
    ja: 'ログアウト',
    zh: '退出',
  },
  account: {
    ko: '계정',
    en: 'Account',
    ja: 'アカウント',
    zh: '账号',
  },
  admin: {
    ko: '관리자',
    en: 'Admin',
    ja: '管理者',
    zh: '管理员',
  },
  addGoods: {
    ko: '굿즈 등록',
    en: 'Add Goods',
    ja: 'グッズ登録',
    zh: '登记周边',
  },
  bulkUpload: {
    ko: '대량 등록',
    en: 'Bulk Import',
    ja: '一括登録',
    zh: '批量导入',
  },
  series: {
    ko: '시리즈',
    en: 'Series',
    ja: 'シリーズ',
    zh: '系列',
  },
  category: {
    ko: '카테고리',
    en: 'Category',
    ja: 'カテゴリー',
    zh: '类别',
  },
  releaseDate: {
    ko: '발매일',
    en: 'Release Date',
    ja: '発売日',
    zh: '发售日',
  },
  officialPrice: {
    ko: '공식 가격',
    en: 'Official Price',
    ja: '公式価格',
    zh: '官方售价',
  },
  externalLink: {
    ko: '참고 / 구매 링크',
    en: 'Official / Store Link',
    ja: '参考・購入リンク',
    zh: '官方/购买链接',
  },
  openExternal: {
    ko: '샤오홍슈·타오바오 열기',
    en: 'Open Xiaohongshu / Taobao',
    ja: '小紅書・タオバオを開く',
    zh: '打开小红书/淘宝',
  },
  ownedCount: {
    ko: '보유 수량',
    en: 'Quantity',
    ja: '所持数',
    zh: '拥有数量',
  },
  orderPlace: {
    ko: '구매처',
    en: 'Purchased At',
    ja: '購入場所',
    zh: '购买渠道',
  },
  memo: {
    ko: '메모',
    en: 'Notes',
    ja: 'メモ',
    zh: '备注',
  },
  save: {
    ko: '저장',
    en: 'Save',
    ja: '保存',
    zh: '保存',
  },
  close: {
    ko: '닫기',
    en: 'Close',
    ja: '閉じる',
    zh: '关闭',
  },
  delete: {
    ko: '굿즈 삭제',
    en: 'Delete Goods',
    ja: 'グッズ削除',
    zh: '删除周边',
  },
  edit: {
    ko: '수정',
    en: 'Edit',
    ja: '修正',
    zh: '编辑',
  },
  viewLargePhoto: {
    ko: '사진 크게 보기',
    en: 'Zoom Photo',
    ja: '写真を拡大',
    zh: '查看大图',
  },
  characterLabel: {
    ko: '캐릭터',
    en: 'Character',
    ja: 'キャラクター',
    zh: '角色',
  },
  noGoodsFound: {
    ko: '해당하는 굿즈가 없습니다',
    en: 'No goods found',
    ja: '該当するグッズがありません',
    zh: '未找到相关周边',
  },
  resetFilters: {
    ko: '필터 초기화',
    en: 'Reset Filters',
    ja: 'フィルタ解除',
    zh: '重置筛选',
  },
  // Auth Translations
  loginTitle: {
    ko: '계정 로그인',
    en: 'Account Sign In',
    ja: 'アカウントログイン',
    zh: '账号登录',
  },
  loginSubtitle: {
    ko: '계정별로 소장 목록과 위시리스트가 안전하게 분리 저장됩니다',
    en: 'Your collection and wishlist are safely saved per account',
    ja: 'アカウントごとに所持リストとウィッシュリストが安全に保存されます',
    zh: '每个账号的收集列表与心愿单均独立安全保存',
  },
  currentAccount: {
    ko: '현재 로그인 계정',
    en: 'Current Account',
    ja: '現在のアカウント',
    zh: '当前登录账号',
  },
  guestMode: {
    ko: '게스트 모드',
    en: 'Guest Mode',
    ja: 'ゲストモード',
    zh: '访客模式',
  },
  guestNotice: {
    ko: '로그인하면 여러 기기에서 소장 내역을 동기화하고 안전하게 보관할 수 있습니다.',
    en: 'Sign in to sync your collection across devices and keep it safe.',
    ja: 'ログインすると複数端末でデータを同期・保存できます。',
    zh: '登录后可在多设备间同步并安全保存数据。',
  },
  guestBannerTitle: {
    ko: '현재 비로그인(게스트) 상태입니다',
    en: 'You are currently in Guest Mode',
    ja: '現在ゲストモード（未ログイン）です',
    zh: '当前为访客模式（未登录）',
  },
  guestBannerDesc: {
    ko: '체크한 내역이 브라우저에 임시 저장됩니다. 로그인해야 기기 간 연동되고 안전하게 보관됩니다.',
    en: 'Your checks are only saved temporarily in this browser. Sign in to save and sync across devices.',
    ja: 'チェックした内容はブラウザに一時保存されます。データを安全に保存・同期するにはログインしてください。',
    zh: '当前记录仅临时保存在浏览器中，登录后方可永久保存并多端同步。',
  },
  googleLoginBtn: {
    ko: 'Google 계정 로그인',
    en: 'Sign in with Google',
    ja: 'Googleでログイン',
    zh: 'Google 账号登录',
  },
  googleLoginDesc: {
    ko: 'Google 계정으로 간편하게 로그인합니다',
    en: 'Fast and secure login with your Google Account',
    ja: 'Googleアカウントで素早くログイン',
    zh: '使用 Google 账号快捷登录',
  },
  twitterLoginBtn: {
    ko: 'X (트위터) 계정 로그인',
    en: 'Sign in with X (Twitter)',
    ja: 'X（Twitter）でログイン',
    zh: 'X（Twitter）账号登录',
  },
  twitterIdLabel: {
    ko: 'X (트위터) 아이디',
    en: 'X (Twitter) Username',
    ja: 'X（Twitter）ユーザー名',
    zh: 'X（Twitter）用户名',
  },
  twitterIdPlaceholder: {
    ko: '@아이디 입력 (예: hunter_love)',
    en: 'Enter username (e.g. hunter_love)',
    ja: 'ユーザー名を入力（例: hunter_love）',
    zh: '输入用户名（例: hunter_love）',
  },
  passwordLabel: {
    ko: '비밀번호 (도용 방지 보안)',
    en: 'Password (Account Security)',
    ja: 'パスワード（なりすまし防止）',
    zh: '密码（防冒用保护）',
  },
  passwordPlaceholder: {
    ko: '4자리 이상 입력 (처음 입력 시 등록)',
    en: '4+ characters (sets on first login)',
    ja: '4文字以上入力（初回時に設定）',
    zh: '4位以上（首次输入时绑定）',
  },
  submitLogin: {
    ko: '로그인하기',
    en: 'Sign In',
    ja: 'ログインする',
    zh: '登录',
  },
  logoutConfirm: {
    ko: '로그아웃',
    en: 'Log Out',
    ja: 'ログアウト',
    zh: '退出登录',
  },
  cancel: {
    ko: '취소',
    en: 'Cancel',
    ja: 'キャンセル',
    zh: '取消',
  },
  deleteConfirmTitle: {
    ko: '이 굿즈를 카탈로그에서 삭제하시겠습니까?',
    en: 'Delete this item from the catalog?',
    ja: 'このグッズをカタログから削除しますか？',
    zh: '确定从目录中删除该周边吗？',
  },
  deleteConfirmDesc: {
    ko: '삭제하면 전체 사용자 목록에서도 완전히 제거됩니다.',
    en: 'This will permanently remove the item from all users.',
    ja: '削除すると全ユーザーのリストからも完全に削除されます。',
    zh: '删除后将从所有用户的列表中永久移除。',
  },
  confirmDeleteBtn: {
    ko: '네, 삭제합니다',
    en: 'Yes, Delete',
    ja: 'はい、削除します',
    zh: '确认删除',
  },
  searchTagsLabel: {
    ko: '검색용 태그 (일반 화면에는 노출되지 않음)',
    en: 'Search Tags (Hidden from UI)',
    ja: '検索用タグ（画面には表示されません）',
    zh: '搜索用标签（不在界面公开展示）',
  },
  searchTagsPlaceholder: {
    ko: '쉼표(,)로 구분 (예: 웨딩, 서약, 가챠, 발렌타인)',
    en: 'Comma separated (e.g. wedding, gacha, valentine)',
    ja: 'カンマ区切り（例: ウェディング, ガチャ, バレンタイン）',
    zh: '用逗号隔开（例: 婚卡, 誓约, 抽卡, 情人节）',
  },
  prevPhoto: {
    ko: '이전 사진',
    en: 'Previous',
    ja: '前の画像',
    zh: '上一张',
  },
  nextPhoto: {
    ko: '다음 사진',
    en: 'Next',
    ja: '次の画像',
    zh: '下一张',
  },
  zoomHelp: {
    ko: '휠로 확대 · 드래그로 위치 이동',
    en: 'Wheel to zoom · Drag to pan',
    ja: 'ホイールで拡大 · ドラッグで移動',
    zh: '滚轮缩放 · 拖拽移动',
  },
  touchZoomHelp: {
    ko: '두 손가락으로 확대/축소 · 드래그로 이동',
    en: 'Pinch to zoom · Drag to pan',
    ja: 'ピンチで拡大縮小 · ドラッグで移動',
    zh: '双指缩放 · 拖拽移动',
  },
};

export function t(key: string, lang: Language): string {
  return UI_STRINGS[key]?.[lang] || UI_STRINGS[key]?.ko || key;
}

export function getCharacterName(charId: CharacterId, lang: Language): string {
  return CHARACTER_NAMES_I18N[charId]?.[lang] || CHARACTER_NAMES_I18N[charId]?.ko || charId;
}

export function getCategoryName(category: GoodsCategory, lang: Language): string {
  return CATEGORY_NAMES_I18N[category]?.[lang] || CATEGORY_NAMES_I18N[category]?.ko || category;
}

export function formatCount(count: number, lang: Language): string {
  const unit = UI_STRINGS.itemCountUnit?.[lang] ?? '개';
  if (!unit) return String(count);
  return `${count}${unit}`;
}
