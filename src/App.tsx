import React, { useState } from 'react';
import { GoodsStorageProvider, useGoodsStorage } from './context/GoodsStorageContext';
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
import { PackageOpen, Trash2, CheckSquare, X, AlertTriangle, Edit3 } from 'lucide-react';
import { t } from './utils/i18n';

const MainContent: React.FC = () => {
  const {
    filteredGoods,
    selectedCharacter,
    setStatusFilter,
    setCategoryFilter,
    setSearchQuery,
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

  // Batch delete confirmation dialog
  const [showBatchDeleteConfirm, setShowBatchDeleteConfirm] = useState(false);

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

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-5">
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
            {filteredGoods.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 pt-1">
                {filteredGoods.map((item) => (
                  <GoodsCard
                    key={item.id}
                    item={item}
                    onOpenDetail={(target) => setSelectedItemForDetail(target)}
                    onOpenEdit={(target) => {
                      setEditingItem(target);
                      setIsAddCustomOpen(true);
                    }}
                  />
                ))}
              </div>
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
