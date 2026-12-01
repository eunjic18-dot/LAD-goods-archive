import React, { createContext, useContext, useState, useEffect, useMemo, useRef, useCallback } from 'react';
import confetti from 'canvas-confetti';
import {
  CharacterId,
  GoodsItem,
  SortOption,
  StatusFilter,
  UserItemRecord,
  UserAccount,
  Language,
} from '../types/goods';
import { INITIAL_GOODS } from '../data/goodsCatalog';
import { OFFICIAL_EXPANSION_PACK } from '../data/officialPresets';
import {
  auth,
  googleProvider,
  twitterProvider,
  signInWithPopup,
  firebaseSignOut,
  onAuthStateChanged,
  db,
  doc,
  getDoc,
  setDoc,
} from '../firebase';
import { UNIFIED_CATEGORIES } from '../utils/i18n';

const CATEGORY_ORDER: Record<string, number> = Object.fromEntries(
  UNIFIED_CATEGORIES.map((cat, idx) => [cat.id, idx])
);

const KO_COLLATOR = new Intl.Collator('ko', { numeric: true, sensitivity: 'base' });

const ADMIN_EMAIL = 'ceunji1218@gmail.com';
const STORAGE_PREFIX = 'lads_v3_';

// Default master admin password
const DEFAULT_ADMIN_PASS = 'lads1218!';

interface GoodsStorageContextType {
  // Multi-Language State
  currentLang: Language;
  setCurrentLang: (lang: Language) => void;

  // Auth & Admin
  currentUser: UserAccount;
  loginWithGoogleOfficial: () => Promise<{ success: boolean; message?: string; cancelled?: boolean }>;
  loginWithTwitterOfficial: () => Promise<{
    success: boolean;
    message?: string;
    isOperationNotAllowed?: boolean;
    cancelled?: boolean;
  }>;
  loginWithGoogleOAuth: (
    email: string,
    password?: string,
    displayName?: string,
    avatarUrl?: string
  ) => { success: boolean; message?: string };
  loginWithTwitterOAuth: (
    handle: string,
    password?: string,
    displayName?: string,
    avatarUrl?: string
  ) => { success: boolean; message?: string; isNewUser?: boolean };
  loginWithGeneralAccount: (
    username: string,
    password: string,
    options?: { confirmCreate?: boolean }
  ) => Promise<{
    success: boolean;
    message?: string;
    isNewUser?: boolean;
    requiresRegistrationConfirm?: boolean;
  }>;
  changeAdminPassword: (newPass: string) => void;
  logout: () => Promise<void>;
  isAdmin: boolean;

  // Catalog & Records
  isCatalogLoading: boolean;
  allGoods: GoodsItem[];
  records: Record<string, UserItemRecord>;
  getRecord: (goodsId: string) => UserItemRecord;
  toggleOwned: (goodsId: string) => void;
  toggleWishlist: (goodsId: string) => void;
  toggleFavorite: (goodsId: string) => void;
  updateRecord: (goodsId: string, partial: Partial<UserItemRecord>) => void;

  // Goods Management (Admin edit/create/delete/bulk import)
  addGoods: (item: Omit<GoodsItem, 'id'>) => void;
  bulkAddGoods: (items: Array<Omit<GoodsItem, 'id'>>) => number;
  importGoodsCatalog: (items: GoodsItem[], mode?: 'append' | 'replace') => number;
  loadOfficialExpansionPack: () => number;
  editGoods: (id: string, item: Partial<GoodsItem>) => void;
  batchUpdateGoods: (updatedItems: GoodsItem[]) => number;
  deleteGoods: (goodsId: string) => void;
  syncAllGoodsToCloud: () => Promise<number>;

  // Filters & State
  selectedCharacter: CharacterId;
  setSelectedCharacter: (charId: CharacterId) => void;
  statusFilter: StatusFilter;
  setStatusFilter: (filter: StatusFilter) => void;
  categoryFilter: string;
  setCategoryFilter: (cat: string) => void;
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  sortOption: SortOption;
  setSortOption: (opt: SortOption) => void;

  // Filtered Goods
  filteredGoods: GoodsItem[];

  // Dynamic counts for current character
  currentCharCounts: {
    all: number;
    owned: number;
    wishlist: number;
    favorite: number;
  };

  // Admin Batch Selection & Management (Requirement #8)
  isBatchMode: boolean;
  setIsBatchMode: (val: boolean) => void;
  selectedGoodsIds: string[];
  toggleSelectGoods: (goodsId: string) => void;
  selectAllFilteredGoods: () => void;
  clearSelectedGoods: () => void;
  deleteSelectedGoods: () => number;

  // Stats
  stats: {
    totalCatalog: number;
    totalOwned: number;
    totalWishlist: number;
    totalFavorite: number;
    wishlistEstimatedCny: number;
    charStats: Record<CharacterId, { total: number; owned: number; wishlist: number }>;
  };
}

export const DEFAULT_RECORD: UserItemRecord = {
  owned: false,
  ownedCount: 0,
  wishlist: false,
  favorite: false,
};

const GoodsStorageContext = createContext<GoodsStorageContextType | null>(null);

export const GoodsStorageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Multi-Language State (ko, en, ja, zh)
  const [currentLang, setCurrentLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_PREFIX}lang`);
      if (saved === 'ko' || saved === 'en' || saved === 'ja' || saved === 'zh') {
        return saved;
      }
    } catch {}
    return 'ko';
  });

  const setCurrentLang = (lang: Language) => {
    setCurrentLangState(lang);
    try {
      localStorage.setItem(`${STORAGE_PREFIX}lang`, lang);
    } catch {}
  };

  // 1. Current User State
  const [currentUser, setCurrentUser] = useState<UserAccount>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_PREFIX}user_account`);
      if (saved) return JSON.parse(saved);
    } catch {}
    // Default guest session
    return {
      type: 'guest',
      identifier: 'guest@deepspace.kr',
      displayName: '게스트',
      isAdmin: false,
    };
  });

  const isAdmin = currentUser.isAdmin;

  const getAdminPassword = (): string => {
    try {
      return localStorage.getItem(`${STORAGE_PREFIX}admin_password`) || DEFAULT_ADMIN_PASS;
    } catch {
      return DEFAULT_ADMIN_PASS;
    }
  };

  const changeAdminPassword = (newPass: string) => {
    try {
      localStorage.setItem(`${STORAGE_PREFIX}admin_password`, newPass);
    } catch {}
  };

  // 2. Real Official Firebase Auth Listeners (Google & Twitter)
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const isUserAdmin = fbUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();
        const account: UserAccount = {
          type: fbUser.providerData[0]?.providerId.includes('twitter') ? 'twitter' : 'google',
          identifier: fbUser.email || fbUser.displayName || fbUser.uid,
          displayName:
            fbUser.displayName || (isUserAdmin ? '관리자 (은지)' : fbUser.email?.split('@')[0] || '사용자'),
          avatarUrl:
            fbUser.photoURL ||
            `https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(fbUser.uid)}`,
          isAdmin: isUserAdmin,
        };
        setCurrentUser(account);
        try {
          localStorage.setItem(`${STORAGE_PREFIX}user_account`, JSON.stringify(account));
        } catch {}

        // Load synced user records from Firestore if exists, preserving unsaved guest checks
        try {
          const guestKey = `${STORAGE_PREFIX}records_guest@deepspace.kr`;
          let guestRecords: Record<string, UserItemRecord> = {};
          try {
            const rawGuest = localStorage.getItem(guestKey);
            if (rawGuest) {
              const parsed = JSON.parse(rawGuest);
              if (parsed && typeof parsed === 'object') guestRecords = parsed;
            }
          } catch {}

          const userDocRef = doc(db, 'user_records', fbUser.uid);
          const snap = await getDoc(userDocRef);
          const cloudRecords: Record<string, UserItemRecord> =
            snap.exists() && snap.data()?.records ? snap.data()!.records : {};

          const hasGuestEntries = Object.values(guestRecords).some(
            (r) => r && (r.owned || r.wishlist || r.favorite || r.userNote)
          );

          if (hasGuestEntries || Object.keys(cloudRecords).length > 0) {
            const merged = sanitizeForFirestore({ ...guestRecords, ...cloudRecords });
            setRecords((prev) => ({ ...guestRecords, ...prev, ...merged }));
            if (hasGuestEntries) {
              try {
                localStorage.removeItem(guestKey);
              } catch {}
            }
          }
        } catch (e) {
          console.warn('Firestore sync note:', e);
        }
      }
    });

    return () => unsubscribe();
  }, []);

  // Real Official Google Sign-in Popup
  const loginWithGoogleOfficial = async (): Promise<{
    success: boolean;
    message?: string;
    cancelled?: boolean;
  }> => {
    try {
      const res = await signInWithPopup(auth, googleProvider);
      const fbUser = res.user;
      const isUserAdmin = fbUser.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase();

      const account: UserAccount = {
        type: 'google',
        identifier: fbUser.email || fbUser.uid,
        displayName:
          fbUser.displayName || (isUserAdmin ? '관리자' : fbUser.email?.split('@')[0] || 'Google 사용자'),
        avatarUrl:
          fbUser.photoURL ||
          `https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(fbUser.uid)}`,
        isAdmin: isUserAdmin,
      };

      setCurrentUser(account);
      try {
        localStorage.setItem(`${STORAGE_PREFIX}user_account`, JSON.stringify(account));
      } catch {}

      return { success: true };
    } catch (err: any) {
      // User closed the popup or cancelled the request - silent return without error
      if (
        err?.code === 'auth/popup-closed-by-user' ||
        err?.code === 'auth/cancelled-popup-request'
      ) {
        return { success: false, cancelled: true };
      }

      console.warn('Google Sign-in status:', err?.code, err?.message);
      const currentHost = typeof window !== 'undefined' ? window.location.hostname : '';

      if (err?.code === 'auth/unauthorized-domain') {
        return {
          success: false,
          message: `현재 도메인(${currentHost})이 Firebase 승인된 도메인에 등록되어 있지 않습니다. Firebase 콘솔 > Authentication > 설정 > 승인된 도메인에 '${currentHost}'를 추가해 주세요.`,
        };
      }

      if (err?.code === 'auth/popup-blocked') {
        return {
          success: false,
          message: '브라우저 팝업이 차단되었습니다. 팝업 허용 후 다시 시도해주세요.',
        };
      }

      if (err?.code === 'auth/network-request-failed') {
        return {
          success: false,
          message: '네트워크 연결 오류로 Google 로그인에 실패했습니다. 잠시 후 다시 시도해주세요.',
        };
      }

      return {
        success: false,
        message: `Google 로그인 창에서 로그인을 다시 시도해주세요.${err?.code ? ` (${err.code})` : ''}`,
      };
    }
  };

  // Real Official Twitter Sign-in Popup
  const loginWithTwitterOfficial = async (): Promise<{
    success: boolean;
    message?: string;
    isOperationNotAllowed?: boolean;
    cancelled?: boolean;
  }> => {
    try {
      const res = await signInWithPopup(auth, twitterProvider);
      const fbUser = res.user;

      const rawScreenName =
        (fbUser as any).reloadUserInfo?.screenName || fbUser.displayName || 'x_user';
      const cleanHandle = rawScreenName.replace(/^@/, '');
      const account: UserAccount = {
        type: 'twitter',
        identifier: `@${cleanHandle}`,
        displayName: `@${cleanHandle}`,
        avatarUrl:
          fbUser.photoURL ||
          `https://api.dicebear.com/7.x/bottts/svg?seed=${encodeURIComponent(fbUser.uid)}`,
        isAdmin: false,
      };

      setCurrentUser(account);
      try {
        localStorage.setItem(`${STORAGE_PREFIX}user_account`, JSON.stringify(account));
      } catch {}

      return { success: true };
    } catch (err: any) {
      console.warn('Twitter Sign-in status:', err?.code, err?.message);
      if (
        err?.code === 'auth/popup-closed-by-user' ||
        err?.code === 'auth/cancelled-popup-request'
      ) {
        return { success: false, cancelled: true };
      }
      if (err?.code === 'auth/operation-not-allowed') {
        return {
          success: false,
          isOperationNotAllowed: true,
          message:
            'Firebase 콘솔에서 Twitter(X) 로그인이 아직 활성화되지 않았습니다. 공식 Google 로그인을 이용해 주세요.',
        };
      }
      return {
        success: false,
        message:
          err.code === 'auth/popup-blocked'
            ? '브라우저 팝업이 차단되었습니다. 팝업 허용 후 다시 시도해주세요.'
            : 'X (트위터) 로그인 창에서 로그인을 다시 시도해주세요.',
      };
    }
  };

  // In-app fallback OAuth handlers (with Admin password check)
  const loginWithGoogleOAuth = (
    email: string,
    password?: string,
    displayName?: string,
    avatarUrl?: string
  ): { success: boolean; message?: string } => {
    const trimmed = email.trim();
    if (!trimmed) {
      return { success: false, message: 'Google 이메일을 입력해주세요.' };
    }

    const isUserAdmin = trimmed.toLowerCase() === ADMIN_EMAIL.toLowerCase();

    // If attempting to login as Admin, verify administrator password
    if (isUserAdmin) {
      const correctPass = getAdminPassword();
      if (!password || password.trim() !== correctPass) {
        return {
          success: false,
          message: '비밀번호가 일치하지 않습니다. 관리자 권한을 인증할 수 없습니다.',
        };
      }
    }

    const account: UserAccount = {
      type: 'google',
      identifier: trimmed,
      displayName: displayName || (isUserAdmin ? '관리자' : trimmed.split('@')[0]),
      avatarUrl:
        avatarUrl ||
        `https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(trimmed)}`,
      isAdmin: isUserAdmin,
    };

    setCurrentUser(account);
    try {
      localStorage.setItem(`${STORAGE_PREFIX}user_account`, JSON.stringify(account));
    } catch {}

    return { success: true };
  };

  // Strip undefined properties deeply because Firestore rejects undefined values inside arrays/objects
  const sanitizeForFirestore = <T,>(value: T): T => {
    return JSON.parse(JSON.stringify(value));
  };

  // General Account Login with Firestore Cloud Verification & Duplicate Prevention
  const loginWithGeneralAccount = async (
    username: string,
    password: string,
    options?: { confirmCreate?: boolean }
  ): Promise<{
    success: boolean;
    message?: string;
    isNewUser?: boolean;
    requiresRegistrationConfirm?: boolean;
  }> => {
    const cleanUsername = username.trim().toLowerCase().replace(/^@/, '');
    if (!cleanUsername) {
      return { success: false, message: '아이디를 입력해주세요.' };
    }

    const trimmedPass = (password || '').trim();
    if (!trimmedPass || trimmedPass.length < 4) {
      return {
        success: false,
        message: '계정 보안 및 데이터 보호를 위해 비밀번호를 4자리 이상 입력해주세요.',
      };
    }

    try {
      // Ensure any active Firebase Google session does not intercept general account record writes
      if (auth.currentUser) {
        await firebaseSignOut(auth).catch(() => {});
      }

      // 1. Check in Cloud Firestore archive_accounts
      const accountRef = doc(db, 'archive_accounts', cleanUsername);
      const snap = await getDoc(accountRef);

      if (snap.exists()) {
        const accountData = snap.data();
        if (accountData?.passwordHash !== trimmedPass) {
          return {
            success: false,
            message: '비밀번호가 일치하지 않습니다. 다른 사람이 이미 등록한 아이디이거나 비밀번호가 틀렸습니다.',
          };
        }

        // Update last login timestamp
        await setDoc(
          accountRef,
          { lastLoginAt: new Date().toISOString() },
          { merge: true }
        ).catch(() => {});

        // Fetch cloud user records for this username
        let loadedCloudRecords: Record<string, UserItemRecord> | null = null;
        try {
          const recSnap = await getDoc(doc(db, 'archive_user_records', cleanUsername));
          if (recSnap.exists()) {
            const rData = recSnap.data();
            if (rData?.records) {
              loadedCloudRecords = rData.records;
              localStorage.setItem(`${STORAGE_PREFIX}records_${cleanUsername}`, JSON.stringify(rData.records));
            }
          }
        } catch (e) {
          console.warn('Failed to load user records from cloud:', e);
        }

        // Merge any unsaved guest checks with cloud records so nothing is lost on login
        let mergedRecords: Record<string, UserItemRecord> = loadedCloudRecords || {};
        if (currentUser.type === 'guest') {
          const guestNonEmpty = Object.fromEntries(
            Object.entries(records).filter(
              ([, r]) => r && (r.owned || r.wishlist || r.favorite || r.userNote)
            )
          );
          if (Object.keys(guestNonEmpty).length > 0) {
            mergedRecords = sanitizeForFirestore({ ...guestNonEmpty, ...mergedRecords });
            try {
              localStorage.setItem(
                `${STORAGE_PREFIX}records_${cleanUsername}`,
                JSON.stringify(mergedRecords)
              );
              localStorage.removeItem(`${STORAGE_PREFIX}records_guest@deepspace.kr`);
            } catch {}
          }
        }

        const isUserAdmin = cleanUsername === 'admin' || cleanUsername === 'ceunji' || cleanUsername === 'eunji';
        const account: UserAccount = {
          type: 'general',
          identifier: cleanUsername,
          displayName: cleanUsername,
          avatarUrl: `https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(cleanUsername)}`,
          isAdmin: isUserAdmin,
        };

        if (Object.keys(mergedRecords).length > 0) {
          setRecordsState({ owner: cleanUsername, data: mergedRecords });
        }
        setCurrentUser(account);
        try {
          localStorage.setItem(`${STORAGE_PREFIX}user_account`, JSON.stringify(account));
        } catch {}

        return {
          success: true,
          isNewUser: false,
        };
      } else {
        // 2. New account registration: Check if user exists in local storage cache
        let localUsers: Record<string, { passwordHash: string; createdAt: string }> = {};
        try {
          const saved = localStorage.getItem(`${STORAGE_PREFIX}archive_auth_users`);
          if (saved) localUsers = JSON.parse(saved);
        } catch {}

        if (localUsers[cleanUsername] && localUsers[cleanUsername].passwordHash !== trimmedPass) {
          return {
            success: false,
            message: '비밀번호가 일치하지 않습니다. 다른 사람의 아이디는 사용할 수 없습니다.',
          };
        }

        if (!localUsers[cleanUsername] && !options?.confirmCreate) {
          return {
            success: false,
            requiresRegistrationConfirm: true,
          };
        }

        // Create new account in Firestore
        const now = new Date().toISOString();
        await setDoc(accountRef, {
          username: cleanUsername,
          passwordHash: trimmedPass,
          createdAt: now,
          lastLoginAt: now,
        });

        // Only carry over unsaved guest checks into a brand-new account
        const initialNewRecords =
          currentUser.type === 'guest' ? sanitizeForFirestore(records) : {};

        await setDoc(doc(db, 'archive_user_records', cleanUsername), {
          username: cleanUsername,
          records: initialNewRecords,
          updatedAt: now,
        }).catch(() => {});

        try {
          localStorage.setItem(
            `${STORAGE_PREFIX}records_${cleanUsername}`,
            JSON.stringify(initialNewRecords)
          );
        } catch {}

        // Save local cache
        localUsers[cleanUsername] = { passwordHash: trimmedPass, createdAt: now };
        try {
          localStorage.setItem(`${STORAGE_PREFIX}archive_auth_users`, JSON.stringify(localUsers));
        } catch {}

        const isUserAdmin = cleanUsername === 'admin' || cleanUsername === 'ceunji' || cleanUsername === 'eunji';
        const account: UserAccount = {
          type: 'general',
          identifier: cleanUsername,
          displayName: cleanUsername,
          avatarUrl: `https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(cleanUsername)}`,
          isAdmin: isUserAdmin,
        };

        setCurrentUser(account);
        try {
          localStorage.setItem(`${STORAGE_PREFIX}user_account`, JSON.stringify(account));
        } catch {}

        return {
          success: true,
          isNewUser: true,
          message: `'${cleanUsername}' 아이디로 계정이 등록되었습니다. 비밀번호를 꼭 기억해 주세요!`,
        };
      }
    } catch (err: any) {
      console.warn('Firestore general login note:', err);
      // Fallback to local storage if Firestore connection has issue
      let localUsers: Record<string, { passwordHash: string; createdAt: string }> = {};
      try {
        const saved = localStorage.getItem(`${STORAGE_PREFIX}archive_auth_users`);
        if (saved) localUsers = JSON.parse(saved);
      } catch {}

      const existing = localUsers[cleanUsername];
      if (existing && existing.passwordHash !== trimmedPass) {
        return {
          success: false,
          message: '비밀번호가 일치하지 않습니다. 다른 사람의 아이디는 사용할 수 없습니다.',
        };
      }

      if (!existing && !options?.confirmCreate) {
        return {
          success: false,
          requiresRegistrationConfirm: true,
        };
      }

      if (!existing) {
        localUsers[cleanUsername] = {
          passwordHash: trimmedPass,
          createdAt: new Date().toISOString(),
        };
        try {
          localStorage.setItem(`${STORAGE_PREFIX}archive_auth_users`, JSON.stringify(localUsers));
        } catch {}
      }

      const account: UserAccount = {
        type: 'general',
        identifier: cleanUsername,
        displayName: cleanUsername,
        avatarUrl: `https://api.dicebear.com/7.x/notionists/svg?seed=${encodeURIComponent(cleanUsername)}`,
        isAdmin: cleanUsername === 'admin' || cleanUsername === 'ceunji' || cleanUsername === 'eunji',
      };
      setCurrentUser(account);
      try {
        localStorage.setItem(`${STORAGE_PREFIX}user_account`, JSON.stringify(account));
      } catch {}

      return {
        success: true,
        isNewUser: !existing,
      };
    }
  };

  const loginWithTwitterOAuth = (
    handle: string,
    password?: string,
    displayName?: string,
    avatarUrl?: string
  ): { success: boolean; message?: string; isNewUser?: boolean } => {
    loginWithGeneralAccount(handle, password || '');
    return { success: true };
  };

  const logout = async () => {
    try {
      await firebaseSignOut(auth);
    } catch {}
    const guestUser: UserAccount = {
      type: 'guest',
      identifier: 'guest@deepspace.kr',
      displayName: '게스트',
      isAdmin: false,
    };
    setCurrentUser(guestUser);
    try {
      localStorage.setItem(`${STORAGE_PREFIX}user_account`, JSON.stringify(guestUser));
    } catch {}
  };

  // 3. User-Scoped Records (Owned, Wishlist, Notes)
  const userRecordKey = `${STORAGE_PREFIX}records_${currentUser.identifier}`;

  const [recordsState, setRecordsState] = useState<{
    owner: string;
    data: Record<string, UserItemRecord>;
  }>(() => {
    try {
      const saved = localStorage.getItem(userRecordKey);
      return {
        owner: currentUser.identifier,
        data: saved ? JSON.parse(saved) : {},
      };
    } catch {
      return { owner: currentUser.identifier, data: {} };
    }
  });

  const records = recordsState.owner === currentUser.identifier ? recordsState.data : {};

  const setRecords = useCallback(
    (
      updater:
        | Record<string, UserItemRecord>
        | ((prev: Record<string, UserItemRecord>) => Record<string, UserItemRecord>)
    ) => {
      setRecordsState((prev) => {
        const baseData = prev.owner === currentUser.identifier ? prev.data : {};
        const nextData = typeof updater === 'function' ? updater(baseData) : updater;
        return {
          owner: currentUser.identifier,
          data: nextData,
        };
      });
    },
    [currentUser.identifier]
  );

  useEffect(() => {
    const targetIdentifier = currentUser.identifier;
    let localParsed: Record<string, UserItemRecord> = {};
    try {
      const saved = localStorage.getItem(`${STORAGE_PREFIX}records_${targetIdentifier}`);
      localParsed = saved ? JSON.parse(saved) : {};
    } catch {
      localParsed = {};
    }
    setRecordsState({ owner: targetIdentifier, data: localParsed });

    // Cross-device sync: If general or twitter account, pull from cloud Firestore
    if (currentUser.type === 'general') {
      const cleanUsername = targetIdentifier.toLowerCase();
      getDoc(doc(db, 'archive_user_records', cleanUsername))
        .then((snap) => {
          if (snap.exists()) {
            const data = snap.data();
            if (data?.records && Object.keys(data.records).length > 0) {
              setRecordsState((prev) => {
                if (prev.owner !== targetIdentifier) return prev;
                return { owner: targetIdentifier, data: { ...prev.data, ...data.records } };
              });
            }
          }
        })
        .catch(() => {});
    } else if (currentUser.type === 'twitter') {
      const cleanHandle = targetIdentifier.replace(/^@/, '').toLowerCase();
      getDoc(doc(db, 'twitter_user_records', cleanHandle))
        .then((snap) => {
          if (snap.exists()) {
            const data = snap.data();
            if (data?.records && Object.keys(data.records).length > 0) {
              setRecordsState((prev) => {
                if (prev.owner !== targetIdentifier) return prev;
                return { owner: targetIdentifier, data: { ...prev.data, ...data.records } };
              });
            }
          }
        })
        .catch(() => {});
    }
  }, [currentUser.identifier, currentUser.type]);

  // Synchronize records to LocalStorage and Firestore (deferred after paint for instant click responsiveness)
  useEffect(() => {
    // Prevent writing stale records from a previous account under a newly switched user's key
    if (recordsState.owner !== currentUser.identifier) return;

    const ownerIdentifier = currentUser.identifier;
    const ownerType = currentUser.type;
    const recordData = recordsState.data;
    const targetStorageKey = userRecordKey;

    const persistLocalTimer = window.setTimeout(() => {
      try {
        localStorage.setItem(targetStorageKey, JSON.stringify(recordData));
      } catch (e) {
        console.error('Failed to save local records', e);
      }
    }, 0);

    const syncCloudTimer = window.setTimeout(() => {
      try {
        const sanitizedRecords = sanitizeForFirestore(recordData);
        if (ownerType === 'google' && auth.currentUser && auth.currentUser.uid) {
          setDoc(
            doc(db, 'user_records', auth.currentUser.uid),
            {
              userId: auth.currentUser.uid,
              records: sanitizedRecords,
              updatedAt: new Date().toISOString(),
            },
            { merge: true }
          ).catch(() => {});
        } else if (ownerType === 'general') {
          const cleanUsername = ownerIdentifier.toLowerCase();
          setDoc(
            doc(db, 'archive_user_records', cleanUsername),
            {
              username: cleanUsername,
              records: sanitizedRecords,
              updatedAt: new Date().toISOString(),
            },
            { merge: true }
          ).catch(() => {});
        } else if (ownerType === 'twitter') {
          const cleanHandle = ownerIdentifier.replace(/^@/, '').toLowerCase();
          setDoc(
            doc(db, 'twitter_user_records', cleanHandle),
            {
              handle: cleanHandle,
              records: sanitizedRecords,
              updatedAt: new Date().toISOString(),
            },
            { merge: true }
          ).catch(() => {});
        }
      } catch (e) {
        console.error('Failed to save cloud records', e);
      }
    }, 150);

    return () => {
      window.clearTimeout(persistLocalTimer);
      window.clearTimeout(syncCloudTimer);
    };
  }, [recordsState, userRecordKey, currentUser.type, currentUser.identifier]);

  // 4. Goods Catalog State (Synced with LocalStorage & Firestore for multi-device / publish URL persistence)
  const initialCachedCatalog = useMemo<GoodsItem[] | null>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_PREFIX}goods_catalog`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return null;
  }, []);

  const [allGoods, setAllGoods] = useState<GoodsItem[]>(() => initialCachedCatalog || []);
  const [isCatalogLoading, setIsCatalogLoading] = useState<boolean>(() => !initialCachedCatalog);

  const isCloudCatalogLoaded = useRef(false);
  const deletedIdsRef = useRef<string[]>(
    (() => {
      try {
        const saved = localStorage.getItem(`${STORAGE_PREFIX}deleted_goods_ids`);
        const parsed = saved ? JSON.parse(saved) : [];
        return Array.isArray(parsed) ? parsed : [];
      } catch {
        return [];
      }
    })()
  );

  const persistDeletedIdsLocal = (ids: string[]) => {
    deletedIdsRef.current = ids;
    try {
      localStorage.setItem(`${STORAGE_PREFIX}deleted_goods_ids`, JSON.stringify(ids));
    } catch {}
  };

  // Directly push given items & deletedIds to Firestore global_catalog
  const syncToCloud = async (
    items: GoodsItem[],
    deletedIds: string[] = deletedIdsRef.current
  ): Promise<number> => {
    const sanitizedItems = sanitizeForFirestore(items);
    const cleanDeletedIds = Array.from(new Set(deletedIds.filter(Boolean)));
    try {
      localStorage.setItem(`${STORAGE_PREFIX}goods_catalog`, JSON.stringify(sanitizedItems));
    } catch {}
    try {
      await setDoc(
        doc(db, 'global_catalog', 'all'),
        {
          items: sanitizedItems,
          deletedIds: cleanDeletedIds,
          totalCount: sanitizedItems.length,
          updatedAt: new Date().toISOString(),
        },
        { merge: true }
      );
      return sanitizedItems.length;
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e);
      if (msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('insufficient')) {
        const errInfo = {
          error: msg,
          operationType: 'write',
          path: 'global_catalog/all',
          authInfo: {
            userId: auth.currentUser?.uid,
            email: auth.currentUser?.email,
          },
        };
        console.error('Firestore Error: ', JSON.stringify(errInfo));
      } else {
        console.warn('Cloud catalog sync note:', e);
      }
      return sanitizedItems.length;
    }
  };

  const syncAllGoodsToCloud = async (): Promise<number> => {
    return await syncToCloud(allGoods, deletedIdsRef.current);
  };

  // Fetch cloud-registered catalog on mount so published URLs & other devices load real items without flashing dummy goods
  useEffect(() => {
    const fetchGlobalCatalog = async () => {
      try {
        const catSnap = await getDoc(doc(db, 'global_catalog', 'all'));
        if (catSnap.exists()) {
          const data = catSnap.data();
          const cloudDeletedIds: string[] = Array.isArray(data?.deletedIds) ? data.deletedIds : [];
          const mergedDeletedIds = Array.from(
            new Set([...deletedIdsRef.current, ...cloudDeletedIds])
          );
          const mergedDeletedSet = new Set(mergedDeletedIds);
          persistDeletedIdsLocal(mergedDeletedIds);

          if (Array.isArray(data?.items)) {
            const cloudItems: GoodsItem[] = data.items.filter(
              (i: GoodsItem) => !mergedDeletedSet.has(i.id)
            );
            const cloudIds = new Set(cloudItems.map((i) => i.id));
            // Only keep unsynced local custom items that were NOT deleted
            const localCustomItems = (initialCachedCatalog || []).filter(
              (item) => item.isCustom && !cloudIds.has(item.id) && !mergedDeletedSet.has(item.id)
            );

            const needsCloudUpdate =
              localCustomItems.length > 0 ||
              cloudItems.length !== data.items.length ||
              mergedDeletedIds.length !== cloudDeletedIds.length;

            if (needsCloudUpdate) {
              const merged = [...localCustomItems, ...cloudItems];
              setAllGoods(merged);
              await syncToCloud(merged, mergedDeletedIds);
            } else {
              setAllGoods(cloudItems);
              try {
                localStorage.setItem(`${STORAGE_PREFIX}goods_catalog`, JSON.stringify(cloudItems));
              } catch {}
            }
          }
        } else {
          // Only seed INITIAL_GOODS if Firestore catalog document does not exist at all
          const fallbackItems = initialCachedCatalog && initialCachedCatalog.length > 0 ? initialCachedCatalog : INITIAL_GOODS;
          setAllGoods(fallbackItems);
          await syncToCloud(fallbackItems, deletedIdsRef.current);
        }
      } catch (err) {
        console.warn('Global catalog cloud sync note:', err);
        setAllGoods((prev) => (prev.length > 0 ? prev : INITIAL_GOODS));
      } finally {
        isCloudCatalogLoaded.current = true;
        setIsCatalogLoading(false);
      }
    };
    fetchGlobalCatalog();
  }, [initialCachedCatalog]);

  useEffect(() => {
    if (allGoods.length === 0) return;
    try {
      localStorage.setItem(`${STORAGE_PREFIX}goods_catalog`, JSON.stringify(allGoods));
    } catch {}
  }, [allGoods]);

  const addGoods = (item: Omit<GoodsItem, 'id'>) => {
    const newId = `item-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`;
    const newItem: GoodsItem = {
      ...item,
      id: newId,
      isCustom: true,
    };
    const updated = [newItem, ...allGoods];
    setAllGoods(updated);
    syncToCloud(updated);
  };

  const bulkAddGoods = (items: Array<Omit<GoodsItem, 'id'>>): number => {
    if (!items || items.length === 0) return 0;
    const now = Date.now();
    const newItems: GoodsItem[] = items.map((item, index) => ({
      ...item,
      id: `item-${now}-${index}-${Math.random().toString(36).substring(2, 6)}`,
      isCustom: true,
    }));
    const updated = [...newItems, ...allGoods];
    setAllGoods(updated);
    syncToCloud(updated);
    return newItems.length;
  };

  const importGoodsCatalog = (items: GoodsItem[], mode: 'append' | 'replace' = 'append'): number => {
    if (!items || items.length === 0) return 0;
    let updated: GoodsItem[] = [];
    const importedIds = new Set(items.map((i) => i.id));
    const nextDeletedIds = deletedIdsRef.current.filter((id) => !importedIds.has(id));
    if (mode === 'replace') {
      updated = items;
    } else {
      const existingNames = new Set(allGoods.map((g) => g.name.trim().toLowerCase()));
      const toAdd = items.filter((item) => !existingNames.has(item.name.trim().toLowerCase()));
      updated = [...toAdd, ...allGoods];
    }
    persistDeletedIdsLocal(nextDeletedIds);
    setAllGoods(updated);
    syncToCloud(updated, nextDeletedIds);
    return items.length;
  };

  const loadOfficialExpansionPack = (): number => {
    const existingNames = new Set(allGoods.map((g) => g.name.trim().toLowerCase()));
    const toAddRaw = OFFICIAL_EXPANSION_PACK.filter(
      (item) => !existingNames.has(item.name.trim().toLowerCase())
    );
    if (toAddRaw.length === 0) return 0;
    return bulkAddGoods(toAddRaw);
  };

  const editGoods = (id: string, updatedFields: Partial<GoodsItem>) => {
    const updated = allGoods.map((item) => (item.id === id ? { ...item, ...updatedFields } : item));
    setAllGoods(updated);
    syncToCloud(updated);
  };

  const batchUpdateGoods = (updatedItems: GoodsItem[]): number => {
    if (!updatedItems || updatedItems.length === 0) return 0;
    const map = new Map<string, GoodsItem>(updatedItems.map((item) => [item.id, item]));
    const updated = allGoods.map((item) => (map.has(item.id) ? { ...item, ...map.get(item.id)! } : item));
    setAllGoods(updated);
    syncToCloud(updated);
    return updatedItems.length;
  };

  const deleteGoods = (goodsId: string) => {
    const next = allGoods.filter((item) => item.id !== goodsId);
    const nextDeletedIds = Array.from(new Set([...deletedIdsRef.current, goodsId]));
    persistDeletedIdsLocal(nextDeletedIds);
    setAllGoods(next);
    syncToCloud(next, nextDeletedIds);
    setRecords((prev) => {
      const copy = { ...prev };
      delete copy[goodsId];
      return copy;
    });
  };

  // Batch Selection & Deletion for Admin (Requirement #8)
  const [isBatchMode, setIsBatchMode] = useState(false);
  const [selectedGoodsIds, setSelectedGoodsIds] = useState<string[]>([]);

  const toggleSelectGoods = useCallback((goodsId: string) => {
    setSelectedGoodsIds((prev) =>
      prev.includes(goodsId) ? prev.filter((id) => id !== goodsId) : [...prev, goodsId]
    );
  }, []);

  const selectAllFilteredGoods = () => {
    const ids = filteredGoods.map((item) => item.id);
    setSelectedGoodsIds(ids);
  };

  const clearSelectedGoods = () => {
    setSelectedGoodsIds([]);
  };

  const deleteSelectedGoods = (): number => {
    if (selectedGoodsIds.length === 0) return 0;
    const count = selectedGoodsIds.length;
    const deleteSet = new Set(selectedGoodsIds);
    const next = allGoods.filter((item) => !deleteSet.has(item.id));
    const nextDeletedIds = Array.from(new Set([...deletedIdsRef.current, ...selectedGoodsIds]));
    persistDeletedIdsLocal(nextDeletedIds);
    setAllGoods(next);
    syncToCloud(next, nextDeletedIds);
    setRecords((prev) => {
      const copy = { ...prev };
      selectedGoodsIds.forEach((id) => {
        delete copy[id];
      });
      return copy;
    });
    setSelectedGoodsIds([]);
    setIsBatchMode(false);
    return count;
  };

  // 5. View Filters
  const [selectedCharacter, setSelectedCharacter] = useState<CharacterId>('all');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortOption, setSortOption] = useState<SortOption>('newest');

  const getRecord = useCallback(
    (goodsId: string): UserItemRecord => {
      return records[goodsId] || DEFAULT_RECORD;
    },
    [records]
  );

  const updateRecord = useCallback(
    (goodsId: string, partial: Partial<UserItemRecord>) => {
      setRecords((prev) => {
        const current = prev[goodsId] || DEFAULT_RECORD;
        const merged: UserItemRecord = { ...current, ...partial };
        const cleaned = Object.fromEntries(
          Object.entries(merged).filter(([, v]) => v !== undefined)
        ) as UserItemRecord;
        return {
          ...prev,
          [goodsId]: cleaned,
        };
      });
    },
    [setRecords]
  );

  const toggleOwned = useCallback(
    (goodsId: string) => {
      let shouldCelebrate = false;
      setRecords((prev) => {
        const current = prev[goodsId] || DEFAULT_RECORD;
        const willBeOwned = !current.owned;
        shouldCelebrate = willBeOwned;

        return {
          ...prev,
          [goodsId]: {
            ...current,
            owned: willBeOwned,
            ownedCount: willBeOwned ? (current.ownedCount > 0 ? current.ownedCount : 1) : 0,
            wishlist: willBeOwned ? false : current.wishlist,
          },
        };
      });

      if (shouldCelebrate) {
        window.requestAnimationFrame(() => {
          try {
            confetti({
              particleCount: 36,
              spread: 55,
              origin: { y: 0.85 },
              colors: ['#e11d48', '#8b5cf6', '#0284c7', '#dc2626', '#ea580c'],
            });
          } catch {}
        });
      }
    },
    [setRecords]
  );

  const toggleWishlist = useCallback(
    (goodsId: string) => {
      setRecords((prev) => {
        const current = prev[goodsId] || DEFAULT_RECORD;
        return {
          ...prev,
          [goodsId]: {
            ...current,
            wishlist: !current.wishlist,
          },
        };
      });
    },
    [setRecords]
  );

  const toggleFavorite = useCallback(
    (goodsId: string) => {
      setRecords((prev) => {
        const current = prev[goodsId] || DEFAULT_RECORD;
        return {
          ...prev,
          [goodsId]: {
            ...current,
            favorite: !current.favorite,
          },
        };
      });
    },
    [setRecords]
  );

  // Pre-sorted catalog independent of user records so toggling owned/wishlist never re-sorts the entire list
  const sortedBaseGoods = useMemo(() => {
    let list = [...allGoods];

    if (selectedCharacter !== 'all') {
      list = list.filter((item) => item.characterId === selectedCharacter);
    }

    if (categoryFilter !== 'all') {
      list = list.filter((item) => item.category === categoryFilter);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.series.toLowerCase().includes(q) ||
          item.tags?.some((t) => t.toLowerCase().includes(q))
      );
    }

    const getNumericPrice = (p: number | string): number => {
      if (typeof p === 'number') return p;
      const parsed = parseInt(String(p).replace(/[^0-9]/g, ''), 10);
      return isNaN(parsed) ? 0 : parsed;
    };

    const isPurchaseBenefit = (item: GoodsItem): boolean => {
      const priceStr = String(item.priceCny ?? '').trim();
      const isNumeric = typeof item.priceCny === 'number' || /^\d+(\.\d+)?$/.test(priceStr);
      if (!isNumeric && priceStr.length > 0) return true;
      if (/구매\s*특전/.test(item.name || '')) return true;
      if ((item.priceCny === 0 || priceStr === '0') && /특전|증정|사은품|비매품/.test(item.name || '')) {
        return true;
      }
      return false;
    };

    const compareSeriesAndName = (a: GoodsItem, b: GoodsItem) => {
      const seriesDiff = KO_COLLATOR.compare((a.series || '').trim(), (b.series || '').trim());
      if (seriesDiff !== 0) return seriesDiff;

      const aBenefit = isPurchaseBenefit(a) ? 1 : 0;
      const bBenefit = isPurchaseBenefit(b) ? 1 : 0;
      if (aBenefit !== bBenefit) return aBenefit - bBenefit;

      const catDiff = (CATEGORY_ORDER[a.category] ?? 999) - (CATEGORY_ORDER[b.category] ?? 999);
      if (catDiff !== 0) return catDiff;

      return KO_COLLATOR.compare((a.name || '').trim(), (b.name || '').trim());
    };

    list.sort((a, b) => {
      if (sortOption === 'newest') {
        const dateDiff = (b.releaseDate || '').localeCompare(a.releaseDate || '');
        if (dateDiff !== 0) return dateDiff;
        return compareSeriesAndName(a, b);
      }
      if (sortOption === 'oldest') {
        const dateDiff = (a.releaseDate || '').localeCompare(b.releaseDate || '');
        if (dateDiff !== 0) return dateDiff;
        return compareSeriesAndName(a, b);
      }
      if (sortOption === 'price-asc') {
        const priceDiff = getNumericPrice(a.priceCny) - getNumericPrice(b.priceCny);
        if (priceDiff !== 0) return priceDiff;
        return compareSeriesAndName(a, b);
      }
      if (sortOption === 'price-desc') {
        const priceDiff = getNumericPrice(b.priceCny) - getNumericPrice(a.priceCny);
        if (priceDiff !== 0) return priceDiff;
        return compareSeriesAndName(a, b);
      }
      if (sortOption === 'name') {
        const nameDiff = KO_COLLATOR.compare((a.name || '').trim(), (b.name || '').trim());
        if (nameDiff !== 0) return nameDiff;
        return KO_COLLATOR.compare((a.series || '').trim(), (b.series || '').trim());
      }
      return 0;
    });

    return list;
  }, [allGoods, selectedCharacter, categoryFilter, searchQuery, sortOption]);

  // Filtered Goods (only filters by status without re-sorting)
  const filteredGoods = useMemo(() => {
    if (statusFilter === 'all') return sortedBaseGoods;
    return sortedBaseGoods.filter((item) => {
      const rec = records[item.id] || DEFAULT_RECORD;
      if (statusFilter === 'owned') return rec.owned;
      if (statusFilter === 'wishlist') return rec.wishlist;
      if (statusFilter === 'favorite') return rec.favorite;
      return true;
    });
  }, [sortedBaseGoods, statusFilter, records]);

  // Dynamic counts for current character
  const currentCharCounts = useMemo(() => {
    const targetItems =
      selectedCharacter === 'all'
        ? allGoods
        : allGoods.filter((item) => item.characterId === selectedCharacter);

    let owned = 0;
    let wishlist = 0;
    let favorite = 0;

    targetItems.forEach((item) => {
      const rec = records[item.id] || DEFAULT_RECORD;
      if (rec.owned) owned += 1;
      if (rec.wishlist) wishlist += 1;
      if (rec.favorite) favorite += 1;
    });

    return {
      all: targetItems.length,
      owned,
      wishlist,
      favorite,
    };
  }, [allGoods, records, selectedCharacter]);

  // Overall Statistics
  const stats = useMemo(() => {
    let totalOwned = 0;
    let totalWishlist = 0;
    let totalFavorite = 0;
    let wishlistEstimatedCny = 0;

    const charStats: Record<CharacterId, { total: number; owned: number; wishlist: number }> = {
      all: { total: allGoods.length, owned: 0, wishlist: 0 },
      xavier: { total: 0, owned: 0, wishlist: 0 },
      zayne: { total: 0, owned: 0, wishlist: 0 },
      rafayel: { total: 0, owned: 0, wishlist: 0 },
      sylus: { total: 0, owned: 0, wishlist: 0 },
      caleb: { total: 0, owned: 0, wishlist: 0 },
    };

    allGoods.forEach((item) => {
      const rec = records[item.id] || DEFAULT_RECORD;

      if (charStats[item.characterId]) {
        charStats[item.characterId].total += 1;
      }

      if (rec.owned) {
        totalOwned += 1;
        if (charStats[item.characterId]) {
          charStats[item.characterId].owned += 1;
        }
      }

      if (rec.wishlist) {
        totalWishlist += 1;
        const numPrice =
          typeof item.priceCny === 'number'
            ? item.priceCny
            : parseInt(String(item.priceCny).replace(/[^0-9]/g, ''), 10) || 0;
        wishlistEstimatedCny += numPrice;
        if (charStats[item.characterId]) {
          charStats[item.characterId].wishlist += 1;
        }
      }

      if (rec.favorite) {
        totalFavorite += 1;
      }
    });

    charStats.all.total = allGoods.length;
    charStats.all.owned = totalOwned;
    charStats.all.wishlist = totalWishlist;

    return {
      totalCatalog: allGoods.length,
      totalOwned,
      totalWishlist,
      totalFavorite,
      wishlistEstimatedCny,
      charStats,
    };
  }, [allGoods, records]);

  return (
    <GoodsStorageContext.Provider
      value={{
        currentLang,
        setCurrentLang,
        currentUser,
        loginWithGoogleOfficial,
        loginWithTwitterOfficial,
        loginWithGoogleOAuth,
        loginWithTwitterOAuth,
        loginWithGeneralAccount,
        changeAdminPassword,
        logout,
        isAdmin,
        isCatalogLoading,
        allGoods,
        records,
        getRecord,
        toggleOwned,
        toggleWishlist,
        toggleFavorite,
        updateRecord,
        addGoods,
        bulkAddGoods,
        importGoodsCatalog,
        loadOfficialExpansionPack,
        editGoods,
        batchUpdateGoods,
        deleteGoods,
        selectedCharacter,
        setSelectedCharacter,
        statusFilter,
        setStatusFilter,
        categoryFilter,
        setCategoryFilter,
        searchQuery,
        setSearchQuery,
        sortOption,
        setSortOption,
        filteredGoods,
        currentCharCounts,
        isBatchMode,
        setIsBatchMode,
        selectedGoodsIds,
        toggleSelectGoods,
        selectAllFilteredGoods,
        clearSelectedGoods,
        deleteSelectedGoods,
        stats,
        syncAllGoodsToCloud,
      }}
    >
      {children}
    </GoodsStorageContext.Provider>
  );
};

export const useGoodsStorage = () => {
  const context = useContext(GoodsStorageContext);
  if (!context) {
    throw new Error('useGoodsStorage must be used within a GoodsStorageProvider');
  }
  return context;
};
