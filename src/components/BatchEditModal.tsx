import React, { useState, useEffect, useMemo, useRef } from 'react';
import confetti from 'canvas-confetti';
import { useGoodsStorage } from '../context/GoodsStorageContext';
import { CharacterId, GoodsCategory, GoodsItem } from '../types/goods';
import { CHARACTER_LIST, CHARACTERS } from '../data/characters';
import { UNIFIED_CATEGORIES, getCategoryName, getCharacterName, t } from '../utils/i18n';
import {
  X,
  Save,
  Edit3,
  Search,
  Sparkles,
  Layers,
  CheckCircle2,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  ArrowLeftRight,
  ZoomIn,
  Tag,
} from 'lucide-react';

interface BatchEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetGoodsIds?: string[];
}

export const BatchEditModal: React.FC<BatchEditModalProps> = ({
  isOpen,
  onClose,
  targetGoodsIds = [],
}) => {
  const { allGoods, batchUpdateGoods, currentLang, clearSelectedGoods, setIsBatchMode } =
    useGoodsStorage();

  // Local copy of goods being edited
  const [items, setItems] = useState<GoodsItem[]>([]);
  const [originalMap, setOriginalMap] = useState<Record<string, GoodsItem>>({});
  const [searchFilter, setSearchFilter] = useState('');
  const [characterFilter, setCharacterFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Enlarged photo preview state
  const [previewImage, setPreviewImage] = useState<{ url: string; name: string } | null>(null);

  // Common batch applicator states
  const [batchSeries, setBatchSeries] = useState('');
  const [batchCategory, setBatchCategory] = useState<string>('');
  const [batchReleaseDate, setBatchReleaseDate] = useState('');
  const [batchPrice, setBatchPrice] = useState('');
  const [batchTags, setBatchTags] = useState('');

  // Table Horizontal Scroll ref & handler for Shift + Wheel (Requirement #2)
  const tableContainerRef = useRef<HTMLDivElement>(null);

  const handleTableWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (tableContainerRef.current && e.shiftKey) {
      tableContainerRef.current.scrollLeft += e.deltaY;
    }
  };

  const handleScrollLeft = () => {
    if (tableContainerRef.current) {
      tableContainerRef.current.scrollBy({ left: -320, behavior: 'smooth' });
    }
  };

  const handleScrollRight = () => {
    if (tableContainerRef.current) {
      tableContainerRef.current.scrollBy({ left: 320, behavior: 'smooth' });
    }
  };

  // Initialize items when modal opens
  useEffect(() => {
    if (!isOpen) return;

    let targetItems: GoodsItem[] = [];
    if (targetGoodsIds && targetGoodsIds.length > 0) {
      const idSet = new Set(targetGoodsIds);
      targetItems = allGoods.filter((g) => idSet.has(g.id));
    } else {
      targetItems = [...allGoods];
    }

    // Deep clone to prevent direct state mutation before saving
    const cloned: GoodsItem[] = targetItems.map((item) => ({ ...item, tags: [...(item.tags || [])] }));
    setItems(cloned);

    const orig: Record<string, GoodsItem> = {};
    targetItems.forEach((item) => {
      orig[item.id] = { ...item, tags: [...(item.tags || [])] };
    });
    setOriginalMap(orig);
    setStatusMessage(null);
  }, [isOpen, targetGoodsIds, allGoods]);

  // Compute modified count
  const modifiedCount = useMemo(() => {
    let count = 0;
    items.forEach((item) => {
      const orig = originalMap[item.id];
      if (!orig) return;
      if (
        item.name !== orig.name ||
        (item.nameZh || '') !== (orig.nameZh || '') ||
        item.characterId !== orig.characterId ||
        item.category !== orig.category ||
        item.series !== orig.series ||
        item.releaseDate !== orig.releaseDate ||
        String(item.priceCny) !== String(orig.priceCny) ||
        (item.externalUrl || '') !== (orig.externalUrl || '') ||
        item.imageUrl !== orig.imageUrl ||
        JSON.stringify(item.tags) !== JSON.stringify(orig.tags)
      ) {
        count++;
      }
    });
    return count;
  }, [items, originalMap]);

  // Filtered list for editing view
  const visibleItems = useMemo(() => {
    return items.filter((item) => {
      if (characterFilter !== 'all' && item.characterId !== characterFilter) return false;
      if (categoryFilter !== 'all' && item.category !== categoryFilter) return false;
      if (searchFilter.trim()) {
        const q = searchFilter.toLowerCase();
        const matchesName = item.name.toLowerCase().includes(q);
        const matchesZh = item.nameZh ? item.nameZh.toLowerCase().includes(q) : false;
        const matchesSeries = item.series.toLowerCase().includes(q);
        if (!matchesName && !matchesZh && !matchesSeries) return false;
      }
      return true;
    });
  }, [items, characterFilter, categoryFilter, searchFilter]);

  if (!isOpen) return null;

  // Update a single item field
  const handleFieldChange = (id: string, field: keyof GoodsItem, value: any) => {
    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, [field]: value } : item))
    );
  };

  // Revert single item to original
  const handleRevertItem = (id: string) => {
    const orig = originalMap[id];
    if (!orig) return;
    setItems((prev) => prev.map((item) => (item.id === id ? { ...orig } : item)));
  };

  // Apply common series to all visible items
  const handleApplyCommonSeries = () => {
    if (!batchSeries.trim()) return;
    const targetIds = new Set(visibleItems.map((i) => i.id));
    setItems((prev) =>
      prev.map((item) => (targetIds.has(item.id) ? { ...item, series: batchSeries.trim() } : item))
    );
    setStatusMessage(`표시된 ${targetIds.size}개 굿즈의 시리즈를 '${batchSeries.trim()}'(으)로 일괄 변경했습니다.`);
    setBatchSeries('');
  };

  // Apply common category to all visible items
  const handleApplyCommonCategory = () => {
    if (!batchCategory) return;
    const targetIds = new Set(visibleItems.map((i) => i.id));
    setItems((prev) =>
      prev.map((item) =>
        targetIds.has(item.id) ? { ...item, category: batchCategory as GoodsCategory } : item
      )
    );
    setStatusMessage(`표시된 ${targetIds.size}개 굿즈의 카테고리를 일괄 변경했습니다.`);
    setBatchCategory('');
  };

  // Apply common release date to all visible items
  const handleApplyCommonReleaseDate = () => {
    if (!batchReleaseDate.trim()) return;
    const targetIds = new Set(visibleItems.map((i) => i.id));
    setItems((prev) =>
      prev.map((item) =>
        targetIds.has(item.id) ? { ...item, releaseDate: batchReleaseDate.trim() } : item
      )
    );
    setStatusMessage(`표시된 ${targetIds.size}개 굿즈의 발매일을 '${batchReleaseDate.trim()}'(으)로 일괄 변경했습니다.`);
    setBatchReleaseDate('');
  };

  // Apply common price to all visible items
  const handleApplyCommonPrice = () => {
    if (!batchPrice.trim()) return;
    const clean = batchPrice.trim();
    const finalPrice = /^\d+$/.test(clean) ? parseInt(clean, 10) : clean;
    const targetIds = new Set(visibleItems.map((i) => i.id));
    setItems((prev) =>
      prev.map((item) => (targetIds.has(item.id) ? { ...item, priceCny: finalPrice } : item))
    );
    setStatusMessage(`표시된 ${targetIds.size}개 굿즈의 가격을 '${clean}'(으)로 일괄 변경했습니다.`);
    setBatchPrice('');
  };

  // Apply common tags to all visible items
  const handleApplyCommonTags = () => {
    if (!batchTags.trim()) return;
    const toAdd = batchTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
    if (toAdd.length === 0) return;

    const targetIds = new Set(visibleItems.map((i) => i.id));
    setItems((prev) =>
      prev.map((item) => {
        if (!targetIds.has(item.id)) return item;
        const currentTagSet = new Set(item.tags || []);
        toAdd.forEach((t) => currentTagSet.add(t));
        return { ...item, tags: Array.from(currentTagSet) };
      })
    );
    setStatusMessage(`표시된 ${targetIds.size}개 굿즈에 태그 [${toAdd.join(', ')}]을(를) 일괄 추가했습니다.`);
    setBatchTags('');
  };

  // Save all modified items
  const handleSaveAll = () => {
    const modifiedList = items.filter((item) => {
      const orig = originalMap[item.id];
      if (!orig) return false;
      return (
        item.name !== orig.name ||
        (item.nameZh || '') !== (orig.nameZh || '') ||
        item.characterId !== orig.characterId ||
        item.category !== orig.category ||
        item.series !== orig.series ||
        item.releaseDate !== orig.releaseDate ||
        String(item.priceCny) !== String(orig.priceCny) ||
        (item.externalUrl || '') !== (orig.externalUrl || '') ||
        item.imageUrl !== orig.imageUrl ||
        JSON.stringify(item.tags) !== JSON.stringify(orig.tags)
      );
    });

    if (modifiedList.length === 0) {
      onClose();
      return;
    }

    const count = batchUpdateGoods(modifiedList);
    confetti({
      particleCount: 40,
      spread: 60,
      origin: { y: 0.7 },
    });

    clearSelectedGoods();
    setIsBatchMode(false);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-black/60 backdrop-blur-sm overflow-hidden"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-6xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200 flex flex-col h-[92vh] max-h-[900px] animate-in fade-in zoom-in-95 duration-150"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200/80 bg-slate-900 text-white flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-purple-500/20 border border-purple-400/40 flex items-center justify-center text-purple-300">
              <Edit3 className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-bold tracking-tight">
                  굿즈 일괄 편집 센터 (대량 수정)
                </h2>
                <span className="text-[11px] bg-purple-500/20 text-purple-300 border border-purple-400/30 font-semibold px-2 py-0.5 rounded-full">
                  총 {items.length}개 굿즈
                </span>
                {modifiedCount > 0 && (
                  <span className="text-[11px] bg-amber-500/20 text-amber-300 border border-amber-400/30 font-bold px-2 py-0.5 rounded-full animate-pulse">
                    {modifiedCount}개 수정됨
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-300 mt-0.5">
                한국어명, 중국어명, 카테고리, 시리즈, 가격 등을 한 화면에서 엑셀 표처럼 편리하게 일괄 수정할 수 있습니다.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full text-slate-400 hover:text-white hover:bg-white/10 flex items-center justify-center cursor-pointer transition-colors"
          >
            <X className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>

        {/* Filter & Batch Common Applicator Toolbar */}
        <div className="p-3.5 bg-slate-50 border-b border-slate-200 flex-shrink-0 space-y-2.5 text-xs">
          {/* Row 1: Search & Filter */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative flex-1 min-w-[200px]">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="수정할 상품명, 중국어명, 시리즈 검색..."
                value={searchFilter}
                onChange={(e) => setSearchFilter(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-xl pl-8 pr-3 py-1.5 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-slate-800"
              />
            </div>

            <select
              value={characterFilter}
              onChange={(e) => setCharacterFilter(e.target.value)}
              className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 outline-none cursor-pointer"
            >
              <option value="all">전체 캐릭터 ({items.length})</option>
              {CHARACTER_LIST.map((char) => (
                <option key={char.id} value={char.id}>
                  {getCharacterName(char.id, currentLang)}
                </option>
              ))}
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="bg-white border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs text-slate-700 outline-none cursor-pointer"
            >
              <option value="all">전체 카테고리</option>
              {UNIFIED_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {getCategoryName(cat.id, currentLang)}
                </option>
              ))}
            </select>

            <span className="text-[11px] text-slate-500 font-medium ml-auto">
              현재 표시 중: <strong className="text-slate-900">{visibleItems.length}</strong>개
            </span>
          </div>

          {/* Row 2: Common Value Fast Batch Applicator */}
          <div className="flex flex-wrap items-center gap-2 p-2 rounded-xl bg-purple-50/70 border border-purple-200/80">
            <div className="flex items-center gap-1 text-[11px] font-bold text-purple-900 flex-shrink-0">
              <Layers className="w-3.5 h-3.5 text-purple-600" />
              <span>표시 항목 일괄 변경:</span>
            </div>

            {/* Batch Series */}
            <div className="flex items-center gap-1">
              <input
                type="text"
                placeholder="시리즈 일괄 입력"
                value={batchSeries}
                onChange={(e) => setBatchSeries(e.target.value)}
                className="bg-white border border-purple-200 rounded-lg px-2 py-1 text-[11px] text-slate-800 w-28 focus:outline-none focus:border-purple-600"
              />
              <button
                type="button"
                onClick={handleApplyCommonSeries}
                disabled={!batchSeries.trim()}
                className="px-2 py-1 bg-purple-700 hover:bg-purple-800 disabled:opacity-40 text-white font-semibold text-[10px] rounded-lg cursor-pointer"
              >
                적용
              </button>
            </div>

            {/* Batch Category */}
            <div className="flex items-center gap-1">
              <select
                value={batchCategory}
                onChange={(e) => setBatchCategory(e.target.value)}
                className="bg-white border border-purple-200 rounded-lg px-2 py-1 text-[11px] text-slate-800 outline-none cursor-pointer"
              >
                <option value="">카테고리 선택</option>
                {UNIFIED_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {getCategoryName(cat.id, currentLang)}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleApplyCommonCategory}
                disabled={!batchCategory}
                className="px-2 py-1 bg-purple-700 hover:bg-purple-800 disabled:opacity-40 text-white font-semibold text-[10px] rounded-lg cursor-pointer"
              >
                적용
              </button>
            </div>

            {/* Batch Release Date */}
            <div className="flex items-center gap-1">
              <input
                type="text"
                placeholder="2025.01"
                value={batchReleaseDate}
                onChange={(e) => setBatchReleaseDate(e.target.value)}
                className="bg-white border border-purple-200 rounded-lg px-2 py-1 text-[11px] text-slate-800 w-20 font-mono focus:outline-none focus:border-purple-600"
              />
              <button
                type="button"
                onClick={handleApplyCommonReleaseDate}
                disabled={!batchReleaseDate.trim()}
                className="px-2 py-1 bg-purple-700 hover:bg-purple-800 disabled:opacity-40 text-white font-semibold text-[10px] rounded-lg cursor-pointer"
              >
                적용
              </button>
            </div>

            {/* Batch Price */}
            <div className="flex items-center gap-1">
              <input
                type="text"
                placeholder="가격 or 구매 특전"
                value={batchPrice}
                onChange={(e) => setBatchPrice(e.target.value)}
                className="bg-white border border-purple-200 rounded-lg px-2 py-1 text-[11px] text-slate-800 w-28 focus:outline-none focus:border-purple-600"
              />
              <button
                type="button"
                onClick={handleApplyCommonPrice}
                disabled={!batchPrice.trim()}
                className="px-2 py-1 bg-purple-700 hover:bg-purple-800 disabled:opacity-40 text-white font-semibold text-[10px] rounded-lg cursor-pointer"
              >
                적용
              </button>
            </div>

            {/* Batch Tags */}
            <div className="flex items-center gap-1">
              <input
                type="text"
                placeholder="태그 일괄 추가 (쉼표)"
                value={batchTags}
                onChange={(e) => setBatchTags(e.target.value)}
                className="bg-white border border-purple-200 rounded-lg px-2 py-1 text-[11px] text-slate-800 w-32 focus:outline-none focus:border-purple-600"
              />
              <button
                type="button"
                onClick={handleApplyCommonTags}
                disabled={!batchTags.trim()}
                className="px-2 py-1 bg-purple-700 hover:bg-purple-800 disabled:opacity-40 text-white font-semibold text-[10px] rounded-lg cursor-pointer"
                title="표시된 굿즈들에 태그 일괄 추가"
              >
                추가
              </button>
            </div>

            {/* Quick Horizontal Scroll Nav Helpers & Notice */}
            <div className="flex items-center gap-1.5 ml-auto">
              <span className="hidden md:flex items-center gap-1 text-[10px] text-purple-900 bg-white border border-purple-200 px-2 py-0.5 rounded-lg shadow-2xs font-medium">
                <ArrowLeftRight className="w-3 h-3 text-purple-600" />
                <span>Shift + 휠로 가로 이동</span>
              </span>
              <button
                type="button"
                onClick={handleScrollLeft}
                className="p-1 rounded-lg bg-white border border-purple-200 hover:bg-purple-100 text-purple-800 cursor-pointer shadow-2xs transition-colors"
                title="좌측 열 보기"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={handleScrollRight}
                className="p-1 rounded-lg bg-white border border-purple-200 hover:bg-purple-100 text-purple-800 cursor-pointer shadow-2xs transition-colors"
                title="우측 열 보기"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {statusMessage && (
            <div className="p-2 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-[11px] font-medium flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
              <span>{statusMessage}</span>
            </div>
          )}
        </div>

        {/* Spreadsheet-like Editable Table Container */}
        <div
          ref={tableContainerRef}
          onWheel={handleTableWheel}
          className="flex-1 overflow-auto bg-slate-50 scroll-smooth touch-pan-x relative"
        >
          <div className="min-w-max bg-white">
            <table className="w-full text-left text-xs border-collapse">
              <thead className="bg-slate-100 border-b border-slate-200 text-slate-700 sticky top-0 z-20 shadow-xs font-semibold text-[11px]">
                <tr>
                  <th className="p-2.5 w-12 text-center bg-slate-100">#</th>
                  <th className="p-2.5 w-14 text-center bg-slate-100">사진</th>
                  <th className="p-2.5 min-w-[180px] bg-slate-100">굿즈 상품명 (한국어) *</th>
                  <th className="p-2.5 min-w-[180px] bg-amber-100/90 border-x border-amber-200/70">
                    <div className="flex items-center gap-1 text-amber-900">
                      <span>중국어 상품명</span>
                      <span className="text-[10px] font-normal text-amber-700">(외국어 모드 연동)</span>
                    </div>
                  </th>
                  <th className="p-2.5 min-w-[100px] bg-slate-100">캐릭터</th>
                  <th className="p-2.5 min-w-[110px] bg-slate-100">카테고리</th>
                  <th className="p-2.5 min-w-[120px] bg-slate-100">시리즈</th>
                  <th className="p-2.5 min-w-[90px] bg-slate-100">발매일</th>
                  <th className="p-2.5 min-w-[100px] bg-slate-100">가격 (위안/특전)</th>
                  <th className="p-2.5 min-w-[170px] bg-slate-100">
                    <div className="flex items-center gap-1 text-slate-800">
                      <Tag className="w-3 h-3 text-purple-600" />
                      <span>검색 태그 (쉼표)</span>
                    </div>
                  </th>
                  <th className="p-2.5 min-w-[140px] bg-slate-100">참고 링크</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {visibleItems.length === 0 ? (
                  <tr>
                    <td colSpan={11} className="p-8 text-center text-slate-400">
                      검색 조건에 맞는 굿즈가 없습니다.
                    </td>
                  </tr>
                ) : (
                  visibleItems.map((item, index) => {
                    const orig = originalMap[item.id];
                    const isItemModified =
                      orig &&
                      (item.name !== orig.name ||
                        (item.nameZh || '') !== (orig.nameZh || '') ||
                        item.characterId !== orig.characterId ||
                        item.category !== orig.category ||
                        item.series !== orig.series ||
                        item.releaseDate !== orig.releaseDate ||
                        String(item.priceCny) !== String(orig.priceCny) ||
                        (item.externalUrl || '') !== (orig.externalUrl || '') ||
                        item.imageUrl !== orig.imageUrl ||
                        JSON.stringify(item.tags || []) !== JSON.stringify(orig.tags || []));

                    return (
                      <tr
                        key={item.id}
                        className={`hover:bg-slate-50/80 transition-colors ${
                          isItemModified ? 'bg-amber-50/30' : ''
                        }`}
                      >
                        {/* Index */}
                        <td className="p-2 text-center text-slate-400 font-mono text-[11px]">
                          {index + 1}
                        </td>

                        {/* Thumbnail with Click to Enlarge */}
                        <td className="p-2 text-center">
                          <button
                            type="button"
                            onClick={() => setPreviewImage({ url: item.imageUrl, name: item.name })}
                            className="relative group/thumb cursor-pointer inline-block rounded-lg overflow-hidden border border-slate-200 bg-white hover:border-purple-400 transition-all p-0.5 shadow-2xs"
                            title="사진 크게 보기 (클릭)"
                          >
                            <img
                              src={item.imageUrl}
                              alt="preview"
                              className="w-10 h-10 rounded-md object-contain transition-transform group-hover/thumb:scale-105"
                            />
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover/thumb:opacity-100 flex items-center justify-center transition-opacity rounded-md">
                              <ZoomIn className="w-3.5 h-3.5 text-white stroke-[2.5]" />
                            </div>
                          </button>
                        </td>

                        {/* Korean Name */}
                        <td className="p-2">
                          <input
                            type="text"
                            required
                            value={item.name}
                            onChange={(e) => handleFieldChange(item.id, 'name', e.target.value)}
                            className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 focus:border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 transition-colors"
                          />
                        </td>

                        {/* Chinese Name (Priority for Requirement #3) */}
                        <td className="p-2 bg-amber-50/30 border-x border-amber-200/40">
                          <input
                            type="text"
                            placeholder="중국어 상품명 입력 (선택)"
                            value={item.nameZh || ''}
                            onChange={(e) => handleFieldChange(item.id, 'nameZh', e.target.value)}
                            className="w-full bg-white hover:bg-amber-50/40 focus:bg-white border border-amber-300 focus:border-amber-600 rounded-lg px-2.5 py-1.5 text-xs text-slate-900 placeholder-slate-400 font-medium transition-colors"
                          />
                        </td>

                        {/* Character */}
                        <td className="p-2">
                          <select
                            value={item.characterId}
                            onChange={(e) =>
                              handleFieldChange(item.id, 'characterId', e.target.value as CharacterId)
                            }
                            className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-800 outline-none cursor-pointer"
                          >
                            <option value="xavier">심성훈</option>
                            <option value="zayne">이서언</option>
                            <option value="rafayel">기욱</option>
                            <option value="sylus">진운</option>
                            <option value="caleb">하우주</option>
                            <option value="all">공통</option>
                          </select>
                        </td>

                        {/* Category */}
                        <td className="p-2">
                          <select
                            value={item.category}
                            onChange={(e) =>
                              handleFieldChange(item.id, 'category', e.target.value as GoodsCategory)
                            }
                            className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-800 outline-none cursor-pointer"
                          >
                            {UNIFIED_CATEGORIES.map((cat) => (
                              <option key={cat.id} value={cat.id}>
                                {getCategoryName(cat.id, currentLang)}
                              </option>
                            ))}
                          </select>
                        </td>

                        {/* Series */}
                        <td className="p-2">
                          <input
                            type="text"
                            value={item.series}
                            onChange={(e) => handleFieldChange(item.id, 'series', e.target.value)}
                            className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-800"
                          />
                        </td>

                        {/* Release Date */}
                        <td className="p-2">
                          <input
                            type="text"
                            value={item.releaseDate || ''}
                            onChange={(e) =>
                              handleFieldChange(item.id, 'releaseDate', e.target.value)
                            }
                            placeholder="2025.01"
                            className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-800 font-mono"
                          />
                        </td>

                        {/* Price */}
                        <td className="p-2">
                          <input
                            type="text"
                            value={item.priceCny !== undefined ? String(item.priceCny) : ''}
                            onChange={(e) => {
                              const v = e.target.value;
                              const finalVal = /^\d+$/.test(v.trim()) ? parseInt(v.trim(), 10) : v;
                              handleFieldChange(item.id, 'priceCny', finalVal);
                            }}
                            placeholder="69 또는 특전"
                            className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-xs text-slate-800 font-medium"
                          />
                        </td>

                        {/* Search Tags */}
                        <td className="p-2">
                          <input
                            type="text"
                            value={(item.tags || []).join(', ')}
                            onChange={(e) => {
                              const raw = e.target.value;
                              const tagList = raw
                                .split(',')
                                .map((t) => t.trim())
                                .filter(Boolean);
                              handleFieldChange(item.id, 'tags', tagList);
                            }}
                            placeholder="생일, 캔뱃지, 서명"
                            className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-800 placeholder-slate-300 font-normal transition-colors"
                          />
                        </td>

                        {/* External Link */}
                        <td className="p-2">
                          <input
                            type="url"
                            value={item.externalUrl || ''}
                            onChange={(e) =>
                              handleFieldChange(item.id, 'externalUrl', e.target.value)
                            }
                            placeholder="타오바오 링크 (선택)"
                            className="w-full bg-slate-50 hover:bg-white focus:bg-white border border-slate-200 rounded-lg px-2 py-1.5 text-[11px] text-slate-600 truncate"
                          />
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-slate-200 bg-white flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            {modifiedCount > 0 ? (
              <span className="text-amber-800 font-bold flex items-center gap-1.5 bg-amber-50 border border-amber-200 px-3 py-1 rounded-xl">
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                <span>총 {modifiedCount}개 굿즈의 내용이 변경되었습니다.</span>
              </span>
            ) : (
              <span>변경할 내용을 자유롭게 수정한 뒤 저장 버튼을 눌러주세요.</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium text-xs cursor-pointer transition-colors"
            >
              취소
            </button>
            <button
              type="button"
              onClick={handleSaveAll}
              disabled={modifiedCount === 0}
              className="px-5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white font-bold text-xs flex items-center gap-1.5 shadow-md cursor-pointer transition-all"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{modifiedCount > 0 ? `${modifiedCount}개 변경사항 일괄 저장` : '변경사항 저장'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Enlarged Photo Preview Lightbox on Photo Click */}
      {previewImage && (
        <div
          className="fixed inset-0 z-70 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center p-4 animate-in fade-in duration-150"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative max-w-sm sm:max-w-md w-full bg-white rounded-3xl p-5 shadow-2xl border border-slate-200 flex flex-col items-center gap-3 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between pb-2.5 border-b border-slate-100">
              <span className="text-xs sm:text-sm font-bold text-slate-800 truncate pr-3">
                {previewImage.name}
              </span>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="w-7 h-7 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 flex items-center justify-center cursor-pointer transition-colors"
                title="닫기"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="w-full aspect-square bg-slate-50 rounded-2xl flex items-center justify-center overflow-hidden border border-slate-100 p-4">
              <img
                src={previewImage.url}
                alt={previewImage.name}
                className="max-w-full max-h-full object-contain drop-shadow-md select-none"
              />
            </div>
            <div className="w-full flex justify-end pt-1">
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="px-4 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold cursor-pointer shadow-xs transition-colors"
              >
                확인
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
