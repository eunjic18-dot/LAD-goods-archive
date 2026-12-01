import React, { useState } from 'react';
import { useGoodsStorage } from '../context/GoodsStorageContext';
import { CHARACTER_LIST, CHARACTERS } from '../data/characters';
import { CharacterId } from '../types/goods';
import { UNIFIED_CATEGORIES, getCharacterName, getCategoryName, t } from '../utils/i18n';
import { X, Heart, Check, Sparkles } from 'lucide-react';

const CATEGORY_ORDER: Record<string, number> = Object.fromEntries(
  UNIFIED_CATEGORIES.map((cat, idx) => [cat.id, idx])
);

interface CollectionStatsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const CollectionStatsModal: React.FC<CollectionStatsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { stats, currentLang, allGoods, records } = useGoodsStorage();

  // Active preview state for clicked character and type (click-only toggle)
  const [activePreview, setActivePreview] = useState<{
    charId: CharacterId;
    type: 'owned' | 'wishlist';
  } | null>(null);

  if (!isOpen) return null;

  const isPurchaseBenefit = (priceCny: number | string, name: string): boolean => {
    const priceStr = String(priceCny ?? '').trim();
    const isNumeric = typeof priceCny === 'number' || /^\d+(\.\d+)?$/.test(priceStr);
    if (!isNumeric && priceStr.length > 0) return true;
    if (/구매\s*특전/.test(name || '')) return true;
    if ((priceCny === 0 || priceStr === '0') && /특전|증정|사은품|비매품/.test(name || '')) {
      return true;
    }
    return false;
  };

  const previewItems = activePreview
    ? allGoods
        .filter((item) => {
          if (item.characterId !== activePreview.charId) return false;
          const rec = records[item.id];
          return activePreview.type === 'owned' ? rec?.owned : rec?.wishlist;
        })
        .sort((a, b) => {
          const dateDiff = (b.releaseDate || '').localeCompare(a.releaseDate || '');
          if (dateDiff !== 0) return dateDiff;
          const seriesDiff = (a.series || '').trim().localeCompare((b.series || '').trim(), 'ko', {
            numeric: true,
            sensitivity: 'base',
          });
          if (seriesDiff !== 0) return seriesDiff;
          const aBenefit = isPurchaseBenefit(a.priceCny, a.name) ? 1 : 0;
          const bBenefit = isPurchaseBenefit(b.priceCny, b.name) ? 1 : 0;
          if (aBenefit !== bBenefit) return aBenefit - bBenefit;
          const catDiff = (CATEGORY_ORDER[a.category] ?? 999) - (CATEGORY_ORDER[b.category] ?? 999);
          if (catDiff !== 0) return catDiff;
          return (a.name || '').trim().localeCompare((b.name || '').trim(), 'ko', {
            numeric: true,
            sensitivity: 'base',
          });
        })
    : [];

  const handleToggleItem = (charId: CharacterId, type: 'owned' | 'wishlist', count: number) => {
    if (count <= 0) return;
    setActivePreview((prev) =>
      prev?.charId === charId && prev?.type === type ? null : { charId, type }
    );
  };

  const activeChar = activePreview ? CHARACTERS[activePreview.charId] : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/45 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-sm sm:max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-purple-100/80 my-auto flex flex-col h-[540px] max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100 flex-shrink-0">
          <div className="flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-purple-600" />
            <h2 className="text-sm font-bold text-slate-900">{t('statsTitle', currentLang)}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Top Summary Row: ALWAYS visible at the top, never covered by the drawer */}
        <div className="px-4 sm:px-5 pt-4 pb-2.5 flex-shrink-0 bg-white">
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3 rounded-2xl bg-emerald-50/60 border border-emerald-100 text-center">
              <div className="text-[11px] text-emerald-800 mb-0.5 flex items-center justify-center gap-1 font-semibold">
                <Check className="w-3.5 h-3.5 text-emerald-600 stroke-[2.5]" />
                <span className="break-keep">{t('ownedGoods', currentLang)}</span>
              </div>
              <div className="text-lg font-bold text-slate-900">
                <span className="font-mono">{stats.totalOwned}</span>
                <span className="text-xs font-semibold text-slate-500 ml-1 font-sans">
                  {currentLang === 'ko' ? '개' : currentLang === 'ja' ? '個' : currentLang === 'zh' ? '件' : 'items'}
                </span>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-rose-50/60 border border-rose-100 text-center">
              <div className="text-[11px] text-rose-800 mb-0.5 flex items-center justify-center gap-1 font-semibold">
                <Heart className="w-3.5 h-3.5 fill-rose-500 text-rose-500" />
                <span className="break-keep">{t('wishlistEstimated', currentLang)}</span>
              </div>
              <div className="text-lg font-bold text-rose-900 font-mono">
                ¥{stats.wishlistEstimatedCny.toLocaleString()}
              </div>
            </div>
          </div>
        </div>

        {/* Lower Section (Character Breakdown List OR Drawer) */}
        <div className="relative flex-1 px-4 sm:px-5 pb-3 overflow-hidden flex flex-col min-h-0">
          <div className="border-t border-slate-100/90 pt-3.5 sm:pt-4 space-y-2.5 flex-1 overflow-y-auto">
            <div className="flex items-center justify-between pb-1">
              <h3 className="font-semibold text-slate-700 text-xs break-keep">
                {t('charStatsTitle', currentLang)}
              </h3>
              <span className="text-[10px] text-slate-400 font-normal">
                숫자를 클릭하면 목록이 펼쳐집니다
              </span>
            </div>

            <div className="space-y-1.5 pb-2">
              {CHARACTER_LIST.filter((c) => c.id !== 'all').map((char) => {
                const charStat = stats.charStats[char.id] || { total: 0, owned: 0, wishlist: 0 };
                const isOwnedActive =
                  activePreview?.charId === char.id && activePreview?.type === 'owned';
                const isWishActive =
                  activePreview?.charId === char.id && activePreview?.type === 'wishlist';

                return (
                  <div
                    key={char.id}
                    className={`p-2.5 rounded-2xl border transition-all duration-150 flex items-center justify-between text-xs ${
                      isOwnedActive || isWishActive
                        ? 'bg-purple-50/50 border-purple-200 shadow-2xs'
                        : 'bg-slate-50/70 border-slate-100 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0 shadow-2xs"
                        style={{ backgroundColor: char.accentColor }}
                      />
                      <span className="font-bold text-slate-800">
                        {getCharacterName(char.id, currentLang)}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs">
                      {/* Owned Pill Button (Click to toggle) */}
                      <button
                        type="button"
                        onClick={() => handleToggleItem(char.id, 'owned', charStat.owned)}
                        disabled={charStat.owned === 0}
                        className={`px-2 py-1 rounded-xl flex items-center gap-1 transition-all ${
                          charStat.owned === 0
                            ? 'text-slate-300 cursor-default'
                            : isOwnedActive
                            ? 'bg-emerald-600 text-white font-bold shadow-xs scale-102 cursor-pointer'
                            : 'text-slate-700 hover:bg-emerald-50 hover:text-emerald-800 cursor-pointer font-medium'
                        }`}
                        title={charStat.owned > 0 ? '보유 목록 보기' : '보유 굿즈 없음'}
                      >
                        <span className="text-[11px]">{t('ownedShort', currentLang)}</span>
                        <strong className="text-xs font-bold">
                          <span className="font-mono">{charStat.owned}</span>
                          <span className="text-[11px] font-normal ml-0.5 font-sans">
                            {currentLang === 'ko' ? '개' : currentLang === 'ja' ? '個' : currentLang === 'zh' ? '件' : ''}
                          </span>
                        </strong>
                      </button>

                      <span className="text-slate-300 font-light">|</span>

                      {/* Wishlist Pill Button (Click to toggle) */}
                      <button
                        type="button"
                        onClick={() => handleToggleItem(char.id, 'wishlist', charStat.wishlist)}
                        disabled={charStat.wishlist === 0}
                        className={`px-2 py-1 rounded-xl flex items-center gap-1 transition-all ${
                          charStat.wishlist === 0
                            ? 'text-slate-300 cursor-default'
                            : isWishActive
                            ? 'bg-rose-500 text-white font-bold shadow-xs scale-102 cursor-pointer'
                            : 'text-rose-600 hover:bg-rose-50 cursor-pointer font-medium'
                        }`}
                        title={charStat.wishlist > 0 ? '위시 목록 보기' : '위시 굿즈 없음'}
                      >
                        <span className="text-[11px]">{t('wishShort', currentLang)}</span>
                        <strong className="text-xs font-bold">
                          <span className="font-mono">{charStat.wishlist}</span>
                          <span className="text-[11px] font-normal ml-0.5 font-sans">
                            {currentLang === 'ko' ? '개' : currentLang === 'ja' ? '個' : currentLang === 'zh' ? '件' : ''}
                          </span>
                        </strong>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Drawer: Positioned ABSOLUTELY inside this lower section!
              It covers ONLY the character breakdown list and NEVER covers the Summary Row! */}
          {activePreview && (
            <div className="absolute inset-0 bg-white/98 backdrop-blur-xl border border-purple-200/90 shadow-2xl z-20 flex flex-col rounded-2xl animate-in fade-in slide-in-from-bottom-2 duration-150">
              {/* Drawer Header */}
              <div className="px-4 py-2 border-b border-slate-100 flex items-center justify-between bg-slate-50/70 rounded-t-2xl flex-shrink-0">
                <div className="flex items-center gap-2">
                  <span
                    className="w-2.5 h-2.5 rounded-full flex-shrink-0 shadow-2xs"
                    style={{ backgroundColor: activeChar?.accentColor }}
                  />
                  <span className="text-xs font-bold text-slate-800">
                    {getCharacterName(activePreview.charId, currentLang)} ·{' '}
                    {activePreview.type === 'owned'
                      ? t('ownedGoods', currentLang)
                      : t('wishlist', currentLang)}
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700">
                    <span className="font-mono">{previewItems.length}</span>
                    <span className="font-sans ml-0.5">개</span>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setActivePreview(null)}
                  className="w-6 h-6 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 flex items-center justify-center cursor-pointer transition-colors"
                  title="닫기"
                >
                  <X className="w-3.5 h-3.5 stroke-[2.5]" />
                </button>
              </div>

              {/* Drawer Items List: Fully scrollable! */}
              <div className="p-3 overflow-y-auto space-y-1.5 flex-1 min-h-0">
                {previewItems.length === 0 ? (
                  <p className="text-[11px] text-slate-400 py-6 text-center">
                    등록된 굿즈가 없습니다.
                  </p>
                ) : (
                  previewItems.map((item) => (
                    <div
                      key={item.id}
                      className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-50/80 hover:bg-purple-50/50 border border-slate-100 transition-colors"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.name}
                        className="w-9 h-9 rounded-lg object-contain bg-white border border-slate-200/70 p-0.5 flex-shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-semibold text-slate-900 truncate">
                          {currentLang !== 'ko' && item.nameZh ? item.nameZh : item.name}
                        </div>
                        <div className="text-[10px] text-slate-400 truncate flex items-center gap-1 mt-0.5">
                          <span>{item.series}</span>
                          <span>·</span>
                          {/* Requirement #2: Correct localized category name instead of raw English */}
                          <span className="text-slate-600 font-medium">{getCategoryName(item.category, currentLang)}</span>
                        </div>
                      </div>
                      <div className="flex-shrink-0 pl-1 text-right">
                        {typeof item.priceCny === 'number' || /^\d+(\.\d+)?$/.test(String(item.priceCny).trim()) ? (
                          <span className="text-xs font-bold text-slate-800 font-mono">
                            ¥{item.priceCny}
                          </span>
                        ) : (
                          <span className="inline-block text-[10px] font-bold text-purple-800 bg-purple-100/90 border border-purple-200/80 px-1.5 py-0.5 rounded-md font-sans">
                            {String(item.priceCny)}
                          </span>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-2.5 border-t border-slate-100 bg-slate-50/50 flex justify-end flex-shrink-0">
          <button
            onClick={onClose}
            className="px-4 py-1.5 rounded-xl text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {t('close', currentLang)}
          </button>
        </div>
      </div>
    </div>
  );
};
