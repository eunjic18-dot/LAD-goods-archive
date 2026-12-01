import React, { useState, useEffect, useRef } from 'react';
import { useGoodsStorage } from '../context/GoodsStorageContext';
import { CHARACTERS } from '../data/characters';
import { Language } from '../types/goods';
import { t, LANGUAGE_LABELS } from '../utils/i18n';
import {
  Plus,
  Heart,
  Check,
  User,
  ShieldCheck,
  Globe,
  BookOpen,
  CheckSquare,
  Edit3,
} from 'lucide-react';

interface HeaderProps {
  onOpenStats: () => void;
  onOpenRules: () => void;
  onOpenAddCustom: () => void;
  onOpenAuth: () => void;
  onOpenBatchEdit?: () => void;
}

const LANGUAGES: Language[] = ['ko', 'en', 'ja', 'zh'];

export const Header: React.FC<HeaderProps> = ({
  onOpenStats,
  onOpenRules,
  onOpenAddCustom,
  onOpenAuth,
  onOpenBatchEdit,
}) => {
  const {
    currentCharCounts,
    selectedCharacter,
    currentUser,
    isAdmin,
    currentLang,
    setCurrentLang,
    isBatchMode,
    setIsBatchMode,
    selectedGoodsIds,
    clearSelectedGoods,
  } = useGoodsStorage();
  const currentChar = CHARACTERS[selectedCharacter] || CHARACTERS.all;

  const [isMobileHeaderHidden, setIsMobileHeaderHidden] = useState(false);
  const lastScrollYRef = useRef(0);

  useEffect(() => {
    const handleScroll = () => {
      if (window.innerWidth >= 768) {
        setIsMobileHeaderHidden(false);
        return;
      }

      const currentY = Math.max(0, window.scrollY || 0);
      if (currentY <= 48) {
        setIsMobileHeaderHidden(false);
        lastScrollYRef.current = currentY;
        return;
      }

      const delta = currentY - lastScrollYRef.current;
      if (delta > 8 && currentY > 72) {
        setIsMobileHeaderHidden(true);
        lastScrollYRef.current = currentY;
      } else if (delta < -6) {
        setIsMobileHeaderHidden(false);
        lastScrollYRef.current = currentY;
      }
    };

    const handleResize = () => {
      if (window.innerWidth >= 768) {
        setIsMobileHeaderHidden(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  return (
    <header
      className={`sticky top-0 z-40 px-2.5 pt-2 md:px-0 md:pt-0 transition-transform duration-300 ease-out will-change-transform ${
        isMobileHeaderHidden ? '-translate-y-full md:translate-y-0' : 'translate-y-0'
      }`}
    >
      <div className="max-w-7xl mx-auto rounded-2xl md:rounded-none bg-white/90 md:bg-white/85 backdrop-blur-xl border border-slate-200/75 md:border-x-0 md:border-t-0 md:border-b md:border-slate-200/50 shadow-[0_6px_22px_rgba(15,23,42,0.06)] md:shadow-none px-3 sm:px-6 py-2 md:py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-2 transition-colors duration-500">
        {/* Left: Title */}
        <div className="flex items-center justify-center md:justify-start gap-2 sm:gap-3">
          <div className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full transition-colors duration-500 shadow-xs flex-shrink-0"
              style={{ backgroundColor: currentChar.primaryColor }}
            />
            <h1 className="text-[13px] sm:text-base font-bold text-slate-900 tracking-tight break-keep">
              {t('appTitle', currentLang)}
            </h1>
          </div>
        </div>

        {/* Right Actions (Unified compact strip on mobile, open toolbar on desktop) */}
        <div className="flex items-center justify-between md:justify-end gap-1.5 sm:gap-2 flex-wrap bg-slate-50/90 md:bg-transparent border border-slate-200/60 md:border-transparent rounded-xl md:rounded-none px-2 py-1 md:p-0">
          {/* Quick Counter */}
          <button
            onClick={onOpenStats}
            className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-full bg-white md:bg-slate-500/5 hover:bg-slate-500/10 border border-slate-200/60 md:border-slate-200/50 text-[11px] sm:text-xs text-slate-700 transition-all backdrop-blur-xs cursor-pointer"
            title="수집 현황 요약"
          >
            <span className="flex items-center gap-1 font-semibold text-emerald-700">
              <Check className="w-3 sm:w-3.5 h-3 sm:h-3.5 stroke-[2.5]" />
              {currentCharCounts.owned}
            </span>
            <span className="text-slate-300 font-light">|</span>
            <span className="flex items-center gap-1 font-semibold text-rose-600">
              <Heart className="w-2.5 sm:w-3 h-2.5 sm:h-3 fill-rose-500 text-rose-500" />
              {currentCharCounts.wishlist}
            </span>
          </button>

          {/* Rules / Guide Button (Always visible text on mobile too) */}
          <button
            onClick={onOpenRules}
            className="px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-full text-slate-700 hover:text-slate-900 bg-white md:bg-transparent hover:bg-slate-500/5 border border-slate-200/60 md:border-transparent text-[11px] sm:text-xs font-medium transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap"
            title={t('rules', currentLang)}
          >
            <BookOpen className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-purple-600 flex-shrink-0" />
            <span>{t('rules', currentLang)}</span>
          </button>

          {/* User Account / Admin Login Button */}
          <button
            onClick={onOpenAuth}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-medium transition-all cursor-pointer border ${
              isAdmin
                ? 'bg-purple-500/10 border-purple-300/60 text-purple-900 hover:bg-purple-500/20'
                : currentUser.type === 'general' || currentUser.type === 'twitter'
                ? 'bg-purple-50 border-purple-200 text-purple-900 hover:bg-purple-100 shadow-2xs'
                : 'bg-white md:bg-slate-500/5 border-slate-200/70 md:border-slate-200/50 text-slate-700 hover:bg-slate-500/10'
            }`}
            title="로그인 / 계정 관리"
          >
            {isAdmin ? (
              <>
                <ShieldCheck className="w-3.5 h-3.5 text-purple-600" />
                <span className="font-semibold">{t('admin', currentLang)}</span>
              </>
            ) : currentUser.type === 'general' || currentUser.type === 'twitter' ? (
              <>
                <User className="w-3.5 h-3.5 text-purple-600" />
                <span className="font-bold truncate max-w-[80px] sm:max-w-[120px] text-purple-950">
                  {currentUser.displayName}
                </span>
              </>
            ) : currentUser.type === 'google' ? (
              <>
                <User className="w-3.5 h-3.5 text-slate-600" />
                <span className="truncate max-w-[70px] sm:max-w-[100px] font-medium">
                  {currentUser.displayName}
                </span>
              </>
            ) : (
              <>
                <User className="w-3.5 h-3.5 text-slate-500" />
                <span>{t('login', currentLang)}</span>
              </>
            )}
          </button>

          {/* Admin Batch Manage Button (Requirement #8) */}
          {isAdmin && (
            <button
              onClick={() => {
                if (isBatchMode) {
                  clearSelectedGoods();
                  setIsBatchMode(false);
                } else {
                  setIsBatchMode(true);
                }
              }}
              className={`flex items-center gap-1 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-semibold transition-all shadow-xs cursor-pointer flex-shrink-0 border ${
                isBatchMode
                  ? 'bg-purple-600 text-white border-purple-700'
                  : 'bg-white hover:bg-slate-100 text-purple-700 border-purple-200'
              }`}
              title={isBatchMode ? t('exitBatch', currentLang) : t('batchManage', currentLang)}
            >
              <CheckSquare className="w-3.5 h-3.5" />
              <span>{isBatchMode ? t('exitBatch', currentLang) : t('batchManage', currentLang)}</span>
            </button>
          )}

          {/* Admin Batch Edit Table Button */}
          {isAdmin && onOpenBatchEdit && (
            <button
              onClick={onOpenBatchEdit}
              className="flex items-center gap-1 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-800 text-[11px] sm:text-xs font-semibold transition-all shadow-xs cursor-pointer flex-shrink-0"
              title="굿즈 일괄 편집 센터 (중국어명, 시리즈 등 대량 수정)"
            >
              <Edit3 className="w-3.5 h-3.5 text-purple-600" />
              <span>대량 편집</span>
            </button>
          )}

          {/* Add Goods Button Only */}
          {isAdmin && (
            <button
              onClick={onOpenAddCustom}
              className="flex items-center gap-1 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full bg-slate-900 hover:bg-slate-800 text-white text-[11px] sm:text-xs font-semibold transition-all shadow-xs cursor-pointer flex-shrink-0"
              title={t('addGoods', currentLang)}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{t('addGoods', currentLang)}</span>
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
