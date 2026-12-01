import React from 'react';
import { useGoodsStorage } from '../context/GoodsStorageContext';
import { CHARACTERS } from '../data/characters';
import { StatusFilter, SortOption } from '../types/goods';
import { UNIFIED_CATEGORIES, getCategoryName, t } from '../utils/i18n';
import { Search, X } from 'lucide-react';

export const FilterBar: React.FC = () => {
  const {
    statusFilter,
    setStatusFilter,
    categoryFilter,
    setCategoryFilter,
    searchQuery,
    setSearchQuery,
    sortOption,
    setSortOption,
    currentCharCounts,
    selectedCharacter,
    currentLang,
  } = useGoodsStorage();

  const currentChar = CHARACTERS[selectedCharacter] || CHARACTERS.all;

  const STATUS_TABS: { id: StatusFilter; label: string; count: number }[] = [
    { id: 'all', label: t('all', currentLang), count: currentCharCounts.all },
    { id: 'owned', label: t('ownedGoods', currentLang), count: currentCharCounts.owned },
    { id: 'wishlist', label: t('wishlist', currentLang), count: currentCharCounts.wishlist },
    { id: 'favorite', label: t('favorites', currentLang), count: currentCharCounts.favorite },
  ];

  return (
    <div className="space-y-3">
      {/* Dynamic Status Tabs (Scored per selected character) */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
        {STATUS_TABS.map((tab) => {
          const isActive = statusFilter === tab.id;

          return (
            <button
              key={tab.id}
              onClick={() => setStatusFilter(tab.id)}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium transition-all duration-200 whitespace-nowrap cursor-pointer border ${
                isActive
                  ? 'bg-white/95 text-slate-900 font-bold shadow-xs border-slate-200/90'
                  : 'bg-white/40 hover:bg-white/70 text-slate-600 border-transparent hover:border-slate-200/40'
              }`}
            >
              <span>{tab.label}</span>
              <span
                className={`text-[11px] px-1.5 py-0.2 rounded-full font-bold transition-colors ${
                  isActive ? 'bg-slate-100 text-slate-900' : 'text-slate-400'
                }`}
                style={{
                  color: isActive ? currentChar.primaryColor : undefined,
                }}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search & Filter Row */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
        <div className="relative flex-1">
          <input
            type="text"
            placeholder={t('searchPlaceholder', currentLang)}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full bg-white/70 backdrop-blur-md border border-slate-200/70 rounded-full pl-3.5 sm:pl-4 ${
              searchQuery ? 'pr-14' : 'pr-9'
            } py-1.5 text-xs sm:text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:border-slate-400 focus:bg-white transition-all shadow-xs`}
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-8 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-600 cursor-pointer"
              aria-label="검색어 지우기"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
          <Search className="w-3.5 h-3.5 text-slate-400 absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
        </div>

        {/* Category & Sort */}
        <div className="flex items-center gap-1.5 w-full sm:w-auto">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="flex-1 sm:flex-none min-w-0 bg-white/70 backdrop-blur-md border border-slate-200/70 rounded-full px-3 py-1.5 text-xs text-slate-700 outline-none cursor-pointer hover:bg-white transition-all font-medium"
          >
            <option value="all">{t('allCategories', currentLang)}</option>
            {UNIFIED_CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {getCategoryName(cat.id, currentLang)}
              </option>
            ))}
          </select>

          <select
            value={sortOption}
            onChange={(e) => setSortOption(e.target.value as SortOption)}
            className="flex-1 sm:flex-none min-w-0 bg-white/70 backdrop-blur-md border border-slate-200/70 rounded-full px-3 py-1.5 text-xs text-slate-700 outline-none cursor-pointer hover:bg-white transition-all font-medium"
          >
            <option value="newest">{t('sortNewest', currentLang)}</option>
            <option value="oldest">{t('sortOldest', currentLang)}</option>
            <option value="price-asc">{t('sortPriceAsc', currentLang)}</option>
            <option value="price-desc">{t('sortPriceDesc', currentLang)}</option>
            <option value="name">{t('sortName', currentLang)}</option>
          </select>
        </div>
      </div>
    </div>
  );
};
