import React from 'react';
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

  return (
    <header className="sticky top-0 z-40 bg-white/85 backdrop-blur-xl border-b border-slate-200/50 transition-colors duration-500">
      <div className="max-w-7xl mx-auto px-3 sm:px-6 py-2 sm:py-2.5 flex flex-col md:flex-row md:items-center justify-between gap-2">
        {/* Left: Title & Language Selector (한국어 / EN / 日本語 / 中文) */}
        <div className="flex items-center justify-between md:justify-start gap-2 sm:gap-3">
          <div className="flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full transition-colors duration-500 shadow-xs flex-shrink-0"
              style={{ backgroundColor: currentChar.primaryColor }}
            />
            <h1 className="text-xs sm:text-base font-bold text-slate-900 tracking-tight break-keep">
              {t('appTitle', currentLang)}
            </h1>
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center justify-end gap-1.5 sm:gap-2 flex-wrap">
          {/* Quick Counter */}
          <button
            onClick={onOpenStats}
            className="flex items-center gap-1.5 sm:gap-2 px-2 sm:px-2.5 py-1 sm:py-1.5 rounded-full bg-slate-500/5 hover:bg-slate-500/10 border border-slate-200/50 text-[11px] sm:text-xs text-slate-700 transition-all backdrop-blur-xs cursor-pointer"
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


          {/* Rules / Guide Button (Requirement #10) */}
          <button
            onClick={onOpenRules}
            className="p-1.5 sm:px-2.5 sm:py-1.5 rounded-full text-slate-600 hover:text-slate-900 hover:bg-slate-500/5 text-xs font-medium transition-all flex items-center gap-1 cursor-pointer"
            title={t('rules', currentLang)}
          >
            <BookOpen className="w-3.5 sm:w-4 h-3.5 sm:h-4 text-purple-600" />
            <span className="hidden sm:inline">{t('rules', currentLang)}</span>
          </button>

          {/* User Account / Admin Login Button */}
          <button
            onClick={onOpenAuth}
            className={`flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 rounded-full text-[11px] sm:text-xs font-medium transition-all cursor-pointer border ${
              isAdmin
                ? 'bg-purple-500/10 border-purple-300/60 text-purple-900 hover:bg-purple-500/20'
                : currentUser.type === 'general' || currentUser.type === 'twitter'
                ? 'bg-purple-50 border-purple-200 text-purple-900 hover:bg-purple-100 shadow-2xs'
                : 'bg-slate-500/5 border-slate-200/50 text-slate-700 hover:bg-slate-500/10'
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
