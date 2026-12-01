import React, { memo } from 'react';
import { GoodsItem, Language, UserItemRecord } from '../types/goods';
import { CHARACTERS } from '../data/characters';
import { getCharacterName, t } from '../utils/i18n';
import { Star, Check, Heart, Edit3, CheckSquare, Square } from 'lucide-react';

interface GoodsCardProps {
  item: GoodsItem;
  record: UserItemRecord;
  currentLang: Language;
  isAdmin: boolean;
  isBatchMode: boolean;
  isSelected: boolean;
  onOpenDetail: (item: GoodsItem) => void;
  onOpenEdit?: (item: GoodsItem) => void;
  onToggleOwned: (goodsId: string) => void;
  onToggleWishlist: (goodsId: string) => void;
  onToggleFavorite: (goodsId: string) => void;
  onToggleSelect: (goodsId: string) => void;
}

const GoodsCardComponent: React.FC<GoodsCardProps> = ({
  item,
  record,
  currentLang,
  isAdmin,
  isBatchMode,
  isSelected,
  onOpenDetail,
  onOpenEdit,
  onToggleOwned,
  onToggleWishlist,
  onToggleFavorite,
  onToggleSelect,
}) => {
  const character = CHARACTERS[item.characterId] || CHARACTERS.all;

  const isOwned = record.owned;
  const isWishlist = record.wishlist;
  const isFavorite = record.favorite;

  // Chinese name prioritized when language is not Korean
  const displayName = currentLang !== 'ko' && item.nameZh ? item.nameZh : item.name;

  // Format Price: if pure digits -> ¥69, if special benefit string -> '구매 특전'
  const isNumericPrice =
    typeof item.priceCny === 'number' || /^\d+(\.\d+)?$/.test(String(item.priceCny).trim());

  const displayPrice = (price: number | string): string => {
    if (typeof price === 'number') return `¥${price}`;
    const clean = String(price).trim();
    if (/^\d+(\.\d+)?$/.test(clean)) return `¥${clean}`;
    return clean;
  };

  const handleCardClick = () => {
    if (isBatchMode) {
      onToggleSelect(item.id);
    } else {
      onOpenDetail(item);
    }
  };

  return (
    <div
      onClick={handleCardClick}
      className={`group relative flex flex-col bg-white/90 backdrop-blur-md rounded-2xl border transition-[transform,box-shadow,border-color] duration-150 hover:-translate-y-0.5 hover:shadow-[0_12px_28px_rgba(0,0,0,0.06)] overflow-hidden cursor-pointer ${
        isBatchMode && isSelected
          ? 'ring-2 ring-purple-600 border-purple-500 shadow-md bg-purple-50/20'
          : isOwned
          ? 'border-emerald-300/80 shadow-[0_4px_16px_rgba(16,185,129,0.08)]'
          : isWishlist
          ? 'border-rose-300/80 shadow-[0_4px_16px_rgba(244,63,94,0.08)]'
          : 'border-slate-200/70 hover:border-slate-300'
      }`}
    >
      {/* Product Image Container */}
      <div className="relative aspect-square w-full bg-slate-50/60 overflow-hidden">
        <img
          src={item.imageUrl}
          alt={displayName}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-104"
          loading="lazy"
          decoding="async"
        />

        {/* Batch Selection Checkbox */}
        {isBatchMode ? (
          <div className="absolute top-2 left-2 z-20">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleSelect(item.id);
              }}
              className={`p-1.5 rounded-xl shadow-md transition-colors duration-100 cursor-pointer ${
                isSelected
                  ? 'bg-purple-600 text-white'
                  : 'bg-white/90 text-slate-400 hover:text-slate-700'
              }`}
            >
              {isSelected ? (
                <CheckSquare className="w-4 h-4 stroke-[2.5]" />
              ) : (
                <Square className="w-4 h-4" />
              )}
            </button>
          </div>
        ) : (
          /* Character Tag */
          <div className="absolute top-2 left-2 pointer-events-none z-10">
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-white/90 backdrop-blur-md shadow-xs border border-white/90 text-slate-800 text-[10px] sm:text-[11px] font-bold tracking-tight">
              <span
                className="w-2 h-2 rounded-full flex-shrink-0 shadow-2xs"
                style={{ backgroundColor: character.primaryColor }}
              />
              <span className="truncate max-w-[80px] sm:max-w-none">
                {getCharacterName(item.characterId, currentLang)}
              </span>
            </span>
          </div>
        )}

        {/* Top Right Buttons: Edit (if admin & not batch) + Star */}
        {!isBatchMode && (
          <div className="absolute top-2 right-2 flex items-center gap-1">
            {isAdmin && onOpenEdit && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenEdit(item);
                }}
                className="p-1.5 rounded-full backdrop-blur-md bg-white/85 border border-white/70 text-slate-500 hover:text-purple-700 hover:bg-white shadow-xs cursor-pointer transition-colors duration-100"
                title="굿즈 정보 수정"
              >
                <Edit3 className="w-3 sm:w-3.5 h-3 sm:h-3.5" />
              </button>
            )}

            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleFavorite(item.id);
              }}
              className={`p-1.5 rounded-full backdrop-blur-md transition-colors duration-100 cursor-pointer shadow-xs border ${
                isFavorite
                  ? 'bg-amber-400 text-white border-amber-300 scale-105'
                  : 'bg-white/85 border-white/70 text-slate-400 hover:text-amber-500 hover:bg-white'
              }`}
              title={isFavorite ? t('favoriteAdded', currentLang) : t('favoriteAdd', currentLang)}
            >
              <Star className={`w-3 sm:w-3.5 h-3 sm:h-3.5 ${isFavorite ? 'fill-current' : ''}`} />
            </button>
          </div>
        )}

        {/* Subtle Owned Tag */}
        {isOwned && !isBatchMode && (
          <div className="absolute bottom-2 left-2 bg-emerald-600/90 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 rounded-full shadow-xs flex items-center gap-1 border border-emerald-400/50">
            <Check className="w-2.5 h-2.5 stroke-[3]" />
            <span>{t('ownedTag', currentLang)}{record.ownedCount > 1 ? ` · ${record.ownedCount}` : ''}</span>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-2 sm:p-3.5 flex flex-col flex-1">
        <div className="flex flex-col gap-1">
          <div className="text-[10px] sm:text-[11px] text-slate-400 line-clamp-1 font-light leading-[1.35]">
            {item.series}
          </div>
          <h3 className="text-[13px] sm:text-[15px] font-semibold text-slate-900 group-hover:text-purple-900 transition-colors duration-100 line-clamp-2 leading-snug break-keep">
            {displayName}
          </h3>
          <div>
            {isNumericPrice ? (
              <span className="text-xs sm:text-sm font-bold text-slate-900 font-mono tracking-tight leading-snug block">
                {displayPrice(item.priceCny)}
              </span>
            ) : (
              <span className="inline-flex items-center text-[10px] sm:text-xs font-semibold text-purple-900 bg-purple-50/90 border border-purple-200/80 px-1.5 py-0.5 rounded-md font-sans leading-tight">
                {displayPrice(item.priceCny)}
              </span>
            )}
          </div>
        </div>

        {/* Vertically Centered Divider */}
        {!isBatchMode && (
          <div className="flex-1 flex items-center py-2 sm:py-2.5">
            <div className="w-full border-t border-slate-200/70" />
          </div>
        )}

        {/* Action Buttons: Owned & Wishlist */}
        {!isBatchMode && (
          <div className="grid grid-cols-2 gap-1 sm:gap-1.5">
            {/* 1. Owned Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleOwned(item.id);
              }}
              className={`flex items-center justify-center gap-0.5 sm:gap-1 py-1 sm:py-1.5 px-0.5 sm:px-2 rounded-lg sm:rounded-xl text-[10px] sm:text-xs tracking-tighter sm:tracking-normal font-semibold transition-colors duration-75 cursor-pointer border ${
                isOwned
                  ? 'bg-gradient-to-r from-emerald-500/15 to-teal-500/15 text-emerald-800 border-emerald-300/80 shadow-xs'
                  : 'bg-transparent hover:bg-emerald-50/50 text-slate-600 hover:text-emerald-700 border-slate-200/90 hover:border-emerald-300/80'
              }`}
            >
              <Check className={`w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 flex-shrink-0 ${isOwned ? 'stroke-[2.5]' : ''}`} />
              <span className="break-keep whitespace-nowrap">
                {isOwned ? t('ownedCompleted', currentLang) : t('markOwned', currentLang)}
              </span>
            </button>

            {/* 2. Wishlist Button */}
            <button
              onClick={(e) => {
                e.stopPropagation();
                onToggleWishlist(item.id);
              }}
              className={`flex items-center justify-center gap-0.5 sm:gap-1 py-1 sm:py-1.5 px-0.5 sm:px-2 rounded-lg sm:rounded-xl text-[10px] sm:text-xs tracking-tighter sm:tracking-normal font-semibold transition-colors duration-75 cursor-pointer border ${
                isWishlist
                  ? 'bg-gradient-to-r from-rose-500/15 to-pink-500/15 text-rose-800 border-rose-300/80 shadow-xs'
                  : 'bg-transparent hover:bg-rose-50/50 text-slate-600 hover:text-rose-700 border-slate-200/90 hover:border-rose-300/80'
              }`}
            >
              <Heart className={`w-2.5 h-2.5 sm:w-3.5 sm:h-3.5 flex-shrink-0 ${isWishlist ? 'fill-rose-500 text-rose-500' : ''}`} />
              <span className="break-keep whitespace-nowrap truncate">
                {isWishlist ? t('wishlistAdded', currentLang) : t('wishlist', currentLang)}
              </span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export const GoodsCard = memo(GoodsCardComponent);
