import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { GoodsStorageProvider, useGoodsStorage, DEFAULT_RECORD } from './context/GoodsStorageContext';
import { CHARACTERS } from './data/characters';
import { GoodsItem } from './types/goods';
import { Header } from './components/Header';
import { CharacterNav } from './components/CharacterNav';
import { FilterBar } from './components/FilterBar';
import { GoodsCard } from './components/GoodsCard';
import { GoodsDetailModal } from './components/GoodsDetailModal';
import { CollectionStatsModal } from './components/CollectionStatsModal';
import { AddCustomGoodsModal } from './components/AddCustomGoodsModal';
import { BatchEditModal } from './components/BatchEditModal';
import { AuthModal } from './components/AuthModal';
import { RulesModal } from './components/RulesModal';
import { PackageOpen, Trash2, CheckSquare, X, AlertTriangle, Edit3, LogIn, BookOpen } from 'lucide-react';
import { t } from './utils/i18n';

const INTRO_GUIDE_KEY = 'lads_v3_seen_intro_guide_v1';
const INITIAL_VISIBLE_COUNT = 12;
const LOAD_MORE_STEP = 8;

const MainContent: React.FC = () => {
  const {
    isCatalogLoading,
    filteredGoods,
    selectedCharacter,
    statusFilter,
    categoryFilter,
    searchQuery,
    sortOption,
    setStatusFilter,
    setCategoryFilter,
    setSearchQuery,
    currentUser,
    isAdmin,
    records,
    toggleOwned,
    toggleWishlist,
    toggleFavorite,
    toggleSelectGoods,
    currentLang,
    isBatchMode,
    setIsBatchMode,
    selectedGoodsIds,
    selectAllFilteredGoods,
    clearSelectedGoods,
    deleteSelectedGoods,
  } = useGoodsStorage();

  const currentChar = CHARACTERS[selectedCharacter] || CHARACTERS.all;

  // Modals state
  const [selectedItemForDetail, setSelectedItemForDetail] = useState<GoodsItem | null>(null);
  const [editingItem, setEditingItem] = useState<GoodsItem | null>(null);
  const [isStatsOpen, setIsStatsOpen] = useState(false);
  const [isRulesOpen, setIsRulesOpen] = useState(false);
  const [isAddCustomOpen, setIsAddCustomOpen] = useState(false);
  const [isBatchEditOpen, setIsBatchEditOpen] = useState(false);
  const [addCustomTab, setAddCustomTab] = useState<'single' | 'spreadsheet' | 'backup'>('single');
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isGuestBannerDismissed, setIsGuestBannerDismissed] = useState(false);

  // Batch delete confirmation dialog
  const [showBatchDeleteConfirm, setShowBatchDeleteConfirm] = useState(false);

  // Show Rules/Login guide once on very first guest visit after catalog finishes loading
  useEffect(() => {
    if (isCatalogLoading) return;
    if (currentUser.type !== 'guest') return;
    try {
      const hasSeen = localStorage.getItem(INTRO_GUIDE_KEY);
      if (!hasSeen) {
        setIsRulesOpen(true);
        localStorage.setItem(INTRO_GUIDE_KEY, '1');
      }
    } catch {}
  }, [isCatalogLoading, currentUser.type]);

  const guestSavedCount = useMemo(() => {
    if (currentUser.type !== 'guest') return 0;
    return Object.values(records).filter(
      (r) => r && (r.owned || r.wishlist || r.favorite)
    ).length;
  }, [currentUser.type, records]);

  const selectedGoodsSet = useMemo(() => new Set(selectedGoodsIds), [selectedGoodsIds]);

  // Progressive rendering (render initial batch first, load more on scroll)
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);
  const loadMoreRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE_COUNT);
  }, [selectedCharacter, statusFilter, categoryFilter, searchQuery, sortOption]);

  const hasMoreGoods = visibleCount < filteredGoods.length;

  useEffect(() => {
    if (!hasMoreGoods || isCatalogLoading) return;
    const sentinel = loadMoreRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) => Math.min(prev + LOAD_MORE_STEP, filteredGoods.length));
        }
      },
      { rootMargin: '450px 0px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasMoreGoods, filteredGoods.length, visibleCount, isCatalogLoading]);

  const visibleGoods = useMemo(
    () => filteredGoods.slice(0, visibleCount),
    [filteredGoods, visibleCount]
  );

  const handleOpenDetail = useCallback((target: GoodsItem) => {
    setSelectedItemForDetail(target);
  }, []);

  const handleOpenEdit = useCallback((target: GoodsItem) => {
    setEditingItem(target);
    setIsAddCustomOpen(true);
  }, []);

  const handleExecuteBatchDelete = () => {
    deleteSelectedGoods();
    setShowBatchDeleteConfirm(false);
  };

  return (
    <div
      className="min-h-screen text-slate-800 transition-colors duration-500 selection:bg-purple-100"
      style={{
        background: currentChar.gradientBg,
      }}
    >
      {/* Top Header */}
      <Header
        onOpenStats={() => setIsStatsOpen(true)}
        onOpenRules={() => setIsRulesOpen(true)}
        onOpenAddCustom={() => {
          setEditingItem(null);
          setAddCustomTab('single');
          setIsAddCustomOpen(true);
        }}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenBatchEdit={() => setIsBatchEditOpen(true)}
      />

      {/* Initial Catalog Loading Screen */}
      {isCatalogLoading ? (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
          <div className="min-h-[60vh] flex flex-col items-center justify-center text-center">
            <div className="bg-white/85 backdrop-blur-xl border border-slate-200/75 rounded-3xl px-7 py-9 shadow-[0_12px_36px_rgba(15,23,42,0.06)] flex flex-col items-center gap-4 max-w-sm w-full">
              <div className="relative flex items-center justify-center w-12 h-12">
                <div className="w-12 h-12 rounded-full border-[3px] border-purple-100 border-t-purple-600 animate-spin" />
                <span
                  className="absolute w-2.5 h-2.5 rounded-full transition-colors"
                  style={{ backgroundColor: currentChar.primaryColor }}
                />
              </div>
              <div className="space-y-1.5">
                <p className="text-xs sm:text-sm font-bold tracking-tight text-slate-900">
                  Love and Deepspace Goods Archive loading...
                </p>
                <p className="text-[11px] text-slate-500 break-keep">
                  최신 굿즈 목록을 불러오는 중입니다. 잠시만 기다려 주세요.
                </p>
              </div>
            </div>
          </div>
        </main>
      ) : (
        /* Main Container */
        <main className="max-w-7xl mx-auto px-4 sm:px-6 py-5 space-y-4">
          {/* Guest Login Reminder Banner */}
          {currentUser.type === 'guest' && !isGuestBannerDismissed && (
            <div className="rounded-2xl bg-white/85 backdrop-blur-md border border-purple-200/80 shadow-xs px-3.5 py-2.5 sm:px-4 sm:py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
              <div className="flex items-start sm:items-center gap-2.5 min-w-0">
                <div className="w-7 h-7 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center flex-shrink-0 mt-0.5 sm:mt-0">
                  <LogIn className="w-3.5 h-3.5" />
                </div>
                <div className="text-xs leading-snug break-keep">
                  <div className="font-bold text-slate-900 flex flex-wrap items-center gap-1.5">
                    <span>{t('guestBannerTitle', currentLang)}</span>
                    {guestSavedCount > 0 && (
                      <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-amber-100 text-amber-800">
                        임시 체크 {guestSavedCount}개
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-600 mt-0.5">
                    {t('guestBannerDesc', currentLang)}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-end gap-1.5 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => setIsRulesOpen(true)}
                  className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200/80 text-slate-700 text-[11px] font-semibold flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <BookOpen className="w-3 h-3 text-purple-600" />
                  <span>{t('rules', currentLang)}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsAuthOpen(true)}
                  className="px-3 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-700 text-white text-[11px] font-bold cursor-pointer transition-colors shadow-2xs"
                >
                  {t('submitLogin', currentLang)}
                </button>
                <button
                  type="button"
                  onClick={() => setIsGuestBannerDismissed(true)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer transition-colors"
                  aria-label={t('close', currentLang)}
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col md:flex-row items-start gap-6">
            {/* Left Vertical Character Navigation */}
            <aside className="w-full md:w-48 flex-shrink-0 md:sticky md:top-20">
              <CharacterNav />
            </aside>

            {/* Right Main Content Area */}
            <section className="flex-1 w-full space-y-4">
              {/* Status & Search Filter */}
              <FilterBar />

              {/* Goods Grid */}
              {visibleGoods.length > 0 ? (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 pt-1">
                    {visibleGoods.map((item) => (
                      <GoodsCard
                        key={item.id}
                        item={item}
                        record={records[item.id] || DEFAULT_RECORD}
                        currentLang={currentLang}
                        isAdmin={isAdmin}
                        isBatchMode={isBatchMode}
                        isSelected={isBatchMode && selectedGoodsSet.has(item.id)}
                        onOpenDetail={handleOpenDetail}
                        onOpenEdit={handleOpenEdit}
                        onToggleOwned={toggleOwned}
                        onToggleWishlist={toggleWishlist}
                        onToggleFavorite={toggleFavorite}
                        onToggleSelect={toggleSelectGoods}
                      />
                    ))}
                  </div>

                  {hasMoreGoods && (
                    <div ref={loadMoreRef} className="py-6 flex justify-center">
                      <div className="w-5 h-5 rounded-full border-2 border-purple-200 border-t-purple-600 animate-spin" />
                    </div>
                  )}
                </>
              ) : (
                /* Empty State */
                <div className="py-16 text-center rounded-2xl bg-white/60 backdrop-blur-md border border-slate-200/60 space-y-2.5 my-6">
                  <PackageOpen className="w-10 h-10 text-slate-300 mx-auto" />
                  <h3 className="text-sm font-bold text-slate-700">
                    {t('noGoodsFound', currentLang)}
                  </h3>
                  <p className="text-xs text-slate-400">
                    선택한 캐릭터나 필터 조건에 맞는 굿즈가 없습니다.
                  </p>
                  <div className="pt-2">
                    <button
                      onClick={() => {
                        setStatusFilter('all');
                        setCategoryFilter('all');
                        setSearchQuery('');
                      }}
                      className="px-3.5 py-1.5 rounded-full text-xs font-semibold bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 transition-colors shadow-xs cursor-pointer"
                    >
                      {t('resetFilters', currentLang)}
                    </button>
                  </div>
                </div>
              )}
            </section>
          </div>
        </main>
      )}

      {/* Floating Action Bar for Batch Management (Requirement #8) */}
      {isBatchMode && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-40 w-11/12 max-w-xl bg-slate-950/90 text-white backdrop-blur-xl border border-white/20 rounded-2xl shadow-2xl p-3 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom-4 duration-200">
          <div className="flex items-center gap-2">
            <CheckSquare className="w-4 h-4 text-purple-400 flex-shrink-0" />
            <span className="text-xs font-bold">
              {selectedGoodsIds.length}
              {t('selectedCountSuffix', currentLang)}
            </span>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-end">
            <button
              type="button"
              onClick={selectAllFilteredGoods}
              className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[11px] font-semibold cursor-pointer transition-colors"
            >
              {t('selectAll', currentLang)}
            </button>
            <button
              type="button"
              onClick={clearSelectedGoods}
              className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/20 text-white text-[11px] font-semibold cursor-pointer transition-colors"
            >
              {t('deselectAll', currentLang)}
            </button>
            <button
              type="button"
              disabled={selectedGoodsIds.length === 0}
              onClick={() => setIsBatchEditOpen(true)}
              className="px-3 py-1 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:opacity-40 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors shadow-xs"
              title="선택한 상품들을 한 번에 일괄 수정합니다"
            >
              <Edit3 className="w-3.5 h-3.5" />
              <span>선택 편집 ({selectedGoodsIds.length})</span>
            </button>
            <button
              type="button"
              disabled={selectedGoodsIds.length === 0}
              onClick={() => setShowBatchDeleteConfirm(true)}
              className="px-3 py-1 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-40 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors shadow-xs"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>{t('batchDelete', currentLang)} ({selectedGoodsIds.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                clearSelectedGoods();
                setIsBatchMode(false);
              }}
              className="p-1 text-white/60 hover:text-white rounded-lg cursor-pointer transition-colors ml-1"
              title={t('exitBatch', currentLang)}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Batch Delete Confirmation Dialog */}
      {showBatchDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs">
          <div className="w-full max-w-sm bg-white rounded-3xl p-5 shadow-2xl border border-slate-200 space-y-3">
            <div className="flex items-center gap-2 text-rose-600">
              <AlertTriangle className="w-5 h-5 flex-shrink-0" />
              <h3 className="font-bold text-sm text-slate-900">
                {t('batchDeleteConfirm', currentLang)}
              </h3>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed break-keep">
              선택하신 {selectedGoodsIds.length}개의 굿즈가 카탈로그에서 영구적으로 삭제되며, 다른 사용자들의 목록에서도 제거됩니다.
            </p>
            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowBatchDeleteConfirm(false)}
                className="flex-1 py-2 rounded-xl border border-slate-200 text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
              >
                {t('cancel', currentLang)}
              </button>
              <button
                type="button"
                onClick={handleExecuteBatchDelete}
                className="flex-1 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer shadow-xs"
              >
                {t('confirmDeleteBtn', currentLang)}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Clean Minimal Footer */}
      <footer className="mt-16 border-t border-slate-200/50 py-6 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>{t('appTitle', currentLang)}</span>
          <span className="text-[11px] text-slate-400">
            {t('currencyNote', currentLang)}
          </span>
        </div>
      </footer>

      {/* Detail Modal */}
      {selectedItemForDetail && (
        <GoodsDetailModal
          item={selectedItemForDetail}
          onClose={() => setSelectedItemForDetail(null)}
          onOpenEdit={(item) => {
            setEditingItem(item);
            setIsAddCustomOpen(true);
          }}
        />
      )}

      {/* Stats Modal */}
      <CollectionStatsModal
        isOpen={isStatsOpen}
        onClose={() => setIsStatsOpen(false)}
      />

      {/* Rules Modal (Requirement #10) */}
      <RulesModal
        isOpen={isRulesOpen}
        onClose={() => setIsRulesOpen(false)}
      />

      {/* Add / Edit Goods Modal */}
      <AddCustomGoodsModal
        isOpen={isAddCustomOpen}
        editingItem={editingItem}
        initialTab={addCustomTab}
        onClose={() => {
          setIsAddCustomOpen(false);
          setEditingItem(null);
        }}
        onOpenBatchEdit={() => setIsBatchEditOpen(true)}
      />

      {/* Batch Edit Modal (Requirement #3) */}
      <BatchEditModal
        isOpen={isBatchEditOpen}
        onClose={() => setIsBatchEditOpen(false)}
        targetGoodsIds={selectedGoodsIds}
      />

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />
    </div>
  );
};

export default function App() {
  return (
    <GoodsStorageProvider>
      <MainContent />
    </GoodsStorageProvider>
  );
}
