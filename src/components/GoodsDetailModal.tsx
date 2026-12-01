import React, { useState, useEffect, useRef } from 'react';
import { GoodsItem } from '../types/goods';
import { useGoodsStorage } from '../context/GoodsStorageContext';
import { CHARACTERS } from '../data/characters';
import { getCategoryName, getCharacterName, t } from '../utils/i18n';
import {
  X,
  Star,
  Check,
  Heart,
  Trash2,
  Edit3,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface GoodsDetailModalProps {
  item: GoodsItem;
  onClose: () => void;
  onOpenEdit?: (item: GoodsItem) => void;
}

export const GoodsDetailModal: React.FC<GoodsDetailModalProps> = ({
  item,
  onClose,
  onOpenEdit,
}) => {
  const {
    getRecord,
    updateRecord,
    toggleFavorite,
    deleteGoods,
    isAdmin,
    currentLang,
  } = useGoodsStorage();

  const record = getRecord(item.id);
  const character = CHARACTERS[item.characterId] || CHARACTERS.all;

  // Prioritize Chinese name when language is not Korean (Question #1)
  const displayName = currentLang !== 'ko' && item.nameZh ? item.nameZh : item.name;

  // Multiple photos support
  const images = item.images && item.images.length > 0 ? item.images : [item.imageUrl];
  const [activeImgIndex, setActiveImgIndex] = useState(0);

  // User collection record state
  const [owned, setOwned] = useState(record.owned);
  const [ownedCount, setOwnedCount] = useState(record.ownedCount || 1);
  const [orderPlace, setOrderPlace] = useState(record.orderPlace || '');
  const [wishlist, setWishlist] = useState(record.wishlist);
  const [userNote, setUserNote] = useState(record.userNote || '');

  // Delete Confirmation state
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Lightbox Zoom & Pan State (Requirements #1 & #2)
  const [isLightboxOpen, setIsLightboxOpen] = useState(false);
  const [zoomScale, setZoomScale] = useState(1);
  const [zoomPos, setZoomPos] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);

  // Drag tracking refs to avoid state closures and prevent click reset on drag
  const dragStartRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragMovedRef = useRef<boolean>(false);

  // Touch gesture tracking for mobile/tablet pinch and swipe
  const touchStartDistRef = useRef<number | null>(null);
  const touchStartScaleRef = useRef<number>(1);
  const touchStartXRef = useRef<number>(0);

  useEffect(() => {
    const currentRec = getRecord(item.id);
    setOwned(currentRec.owned);
    setOwnedCount(currentRec.ownedCount || 1);
    setOrderPlace(currentRec.orderPlace || '');
    setWishlist(currentRec.wishlist);
    setUserNote(currentRec.userNote || '');
    setShowDeleteConfirm(false);
    setActiveImgIndex(0);
  }, [item.id]);

  // Reset zoom when switching images or opening/closing lightbox
  useEffect(() => {
    setZoomScale(1);
    setZoomPos({ x: 0, y: 0 });
    setIsDragging(false);
    dragMovedRef.current = false;
  }, [isLightboxOpen, activeImgIndex]);

  // Keyboard navigation: Escape to close, Left/Right arrows to flip images
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isLightboxOpen) {
          setIsLightboxOpen(false);
        } else {
          onClose();
        }
      } else if (e.key === 'ArrowLeft' && images.length > 1) {
        setActiveImgIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
      } else if (e.key === 'ArrowRight' && images.length > 1) {
        setActiveImgIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLightboxOpen, onClose, images.length]);

  const handleSave = () => {
    updateRecord(item.id, {
      owned,
      ownedCount: owned ? Math.max(1, ownedCount) : 0,
      orderPlace: orderPlace.trim() || undefined,
      wishlist,
      userNote: userNote.trim() || undefined,
    });
    onClose();
  };

  const handleConfirmDelete = () => {
    deleteGoods(item.id);
    onClose();
  };

  const displayPrice = (price: number | string): string => {
    if (typeof price === 'number') return `¥${price}`;
    const clean = String(price).trim();
    if (/^\d+$/.test(clean)) return `¥${clean}`;
    return clean;
  };

  const goToPrevImage = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setActiveImgIndex((prev) => (prev > 0 ? prev - 1 : images.length - 1));
  };

  const goToNextImage = (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    setActiveImgIndex((prev) => (prev < images.length - 1 ? prev + 1 : 0));
  };

  // Pointer drag for mouse
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (zoomScale <= 1.05) return;
    e.stopPropagation();
    setIsDragging(true);
    dragMovedRef.current = false;
    dragStartRef.current = {
      x: e.clientX - zoomPos.x,
      y: e.clientY - zoomPos.y,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || zoomScale <= 1.05) return;
    e.stopPropagation();
    const newX = e.clientX - dragStartRef.current.x;
    const newY = e.clientY - dragStartRef.current.y;
    if (Math.abs(newX - zoomPos.x) > 3 || Math.abs(newY - zoomPos.y) > 3) {
      dragMovedRef.current = true;
    }
    setZoomPos({ x: newX, y: newY });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
  };

  // Wheel handling: Wheel zooms in / zooms out (Requirement #2)
  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.stopPropagation();
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.25 : 0.8;
    setZoomScale((prev) => {
      const next = Math.min(5, Math.max(1, +(prev * zoomFactor).toFixed(2)));
      if (next <= 1.05) {
        setZoomPos({ x: 0, y: 0 });
        return 1;
      }
      return next;
    });
  };

  // Requirement #1: Single click immediately zooms to 2.5x (and single click resets to 100% if not dragging)
  const handleSingleClickZoom = (e: React.MouseEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (dragMovedRef.current) {
      dragMovedRef.current = false;
      return;
    }

    if (zoomScale > 1.05) {
      setZoomScale(1);
      setZoomPos({ x: 0, y: 0 });
    } else {
      const rect = e.currentTarget.getBoundingClientRect();
      const clickX = e.clientX - rect.left - rect.width / 2;
      const clickY = e.clientY - rect.top - rect.height / 2;
      setZoomScale(2.5);
      setZoomPos({ x: -clickX * 1.5, y: -clickY * 1.5 });
    }
  };

  // Mobile / Tablet Touch Events
  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2) {
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const dist = Math.hypot(touch1.clientX - touch2.clientX, touch1.clientY - touch2.clientY);
      touchStartDistRef.current = dist;
      touchStartScaleRef.current = zoomScale;
    } else if (e.touches.length === 1) {
      touchStartXRef.current = e.touches[0].clientX;
      dragMovedRef.current = false;
      if (zoomScale > 1.05) {
        setIsDragging(true);
        dragStartRef.current = {
          x: e.touches[0].clientX - zoomPos.x,
          y: e.touches[0].clientY - zoomPos.y,
        };
      }
    }
  };

  const handleTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length === 2 && touchStartDistRef.current !== null) {
      e.preventDefault();
      const touch1 = e.touches[0];
      const touch2 = e.touches[1];
      const currentDist = Math.hypot(touch1.clientX - touch2.clientX, touch1.clientY - touch2.clientY);
      const scaleFactor = currentDist / touchStartDistRef.current;
      const newScale = Math.min(4.5, Math.max(1, touchStartScaleRef.current * scaleFactor));
      setZoomScale(newScale);
      if (newScale <= 1.05) {
        setZoomPos({ x: 0, y: 0 });
      }
    } else if (e.touches.length === 1 && isDragging && zoomScale > 1.05) {
      e.preventDefault();
      dragMovedRef.current = true;
      setZoomPos({
        x: e.touches[0].clientX - dragStartRef.current.x,
        y: e.touches[0].clientY - dragStartRef.current.y,
      });
    }
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (e.touches.length < 2) {
      touchStartDistRef.current = null;
    }
    if (e.touches.length === 0) {
      setIsDragging(false);
      if (dragMovedRef.current) {
        dragMovedRef.current = false;
        return;
      }
      if (zoomScale <= 1.05 && images.length > 1 && e.changedTouches.length === 1) {
        const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
        if (deltaX > 45) {
          goToPrevImage();
          return;
        } else if (deltaX < -45) {
          goToNextImage();
          return;
        }
      }
    }
  };

  const currentPhotoUrl = images[activeImgIndex] || item.imageUrl;

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/45 backdrop-blur-xs overflow-y-auto"
        onClick={onClose}
      >
        <div
          className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200/90 my-auto flex flex-col"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-5 py-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <span
                className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                style={{ backgroundColor: character.accentColor }}
              />
              <span className="text-xs font-bold text-slate-800">
                {getCharacterName(item.characterId, currentLang)}
              </span>
            </div>

            <div className="flex items-center gap-1">
              {isAdmin && onOpenEdit && (
                <button
                  onClick={() => {
                    onClose();
                    onOpenEdit(item);
                  }}
                  className="p-1.5 rounded-lg text-slate-500 hover:text-purple-700 hover:bg-purple-50 transition-colors cursor-pointer flex items-center gap-1 text-xs font-semibold"
                  title="굿즈 정보 수정"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  <span>{t('edit', currentLang)}</span>
                </button>
              )}
              <button
                onClick={() => toggleFavorite(item.id)}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  record.favorite
                    ? 'text-amber-500 bg-amber-50'
                    : 'text-slate-300 hover:text-amber-500 hover:bg-slate-50'
                }`}
                title="즐겨찾기"
              >
                <Star className={`w-4 h-4 ${record.favorite ? 'fill-current' : ''}`} />
              </button>
              <button
                onClick={onClose}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer flex-shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-4 sm:p-5 overflow-y-auto space-y-4 max-h-[78vh]">
            {/* Product Photo Carousel & Viewer */}
            <div className="relative w-full aspect-[4/3] rounded-2xl overflow-hidden border border-slate-100 bg-slate-50/80 group shadow-xs select-none">
              <img
                src={currentPhotoUrl}
                alt={displayName}
                className="w-full h-full object-contain p-2 cursor-pointer transition-transform duration-300 group-hover:scale-102"
                onClick={() => setIsLightboxOpen(true)}
              />

              {/* Multi-image Left / Right Navigation Buttons */}
              {images.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={goToPrevImage}
                    className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/85 hover:bg-white text-slate-800 shadow-md flex items-center justify-center transition-all cursor-pointer backdrop-blur-xs z-10"
                    title={t('prevPhoto', currentLang)}
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={goToNextImage}
                    className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-white/85 hover:bg-white text-slate-800 shadow-md flex items-center justify-center transition-all cursor-pointer backdrop-blur-xs z-10"
                    title={t('nextPhoto', currentLang)}
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>

                  <div className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-white text-[10px] font-mono font-medium shadow-xs">
                    {activeImgIndex + 1} / {images.length}
                  </div>
                </>
              )}

              {/* Enlarge Photo Button */}
              <button
                type="button"
                onClick={() => setIsLightboxOpen(true)}
                className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-full bg-white/95 hover:bg-white text-slate-800 text-[11px] font-semibold flex items-center gap-1 shadow-md border border-slate-200/60 backdrop-blur-md transition-all cursor-pointer z-10"
              >
                <ZoomIn className="w-3.5 h-3.5 text-slate-600" />
                <span>{t('viewLargePhoto', currentLang)}</span>
              </button>
            </div>

            {/* Multiple Photos Thumbnail Strip */}
            {images.length > 1 && (
              <div className="flex items-center gap-2 overflow-x-auto pb-1 pt-0.5">
                {images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveImgIndex(idx)}
                    className={`relative w-12 h-12 rounded-xl border-2 overflow-hidden flex-shrink-0 transition-all cursor-pointer ${
                      activeImgIndex === idx
                        ? 'border-purple-600 shadow-xs scale-105'
                        : 'border-slate-200 opacity-60 hover:opacity-100'
                    }`}
                  >
                    <img src={img} alt="thumb" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}

            {/* Product Title & Price (Requirements #3 & #4: Identical spacing, clean natural slate price, no extra label) */}
            <div className="flex flex-col gap-1.5 pt-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs text-slate-400 font-medium truncate">
                  {item.series}
                </span>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 flex-shrink-0">
                  {getCategoryName(item.category, currentLang)}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-slate-900 leading-snug break-keep">
                {displayName}
              </h2>
              <div className="pt-0.5">
                {typeof item.priceCny === 'number' || /^\d+(\.\d+)?$/.test(String(item.priceCny).trim()) ? (
                  <span className="text-base sm:text-lg font-bold text-slate-900 font-mono tracking-tight">
                    {displayPrice(item.priceCny)}
                  </span>
                ) : (
                  <span className="inline-flex items-center text-xs sm:text-sm font-semibold text-purple-900 bg-purple-50/90 border border-purple-200/80 px-2 py-0.5 rounded-lg font-sans tracking-tight">
                    {displayPrice(item.priceCny)}
                  </span>
                )}
              </div>
            </div>

            {/* Structured Spec Sheet */}
            <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3.5 space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-400">{t('category', currentLang)}</span>
                <span className="font-semibold text-slate-800">
                  {getCategoryName(item.category, currentLang)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">{t('series', currentLang)}</span>
                <span className="font-semibold text-slate-800">{item.series}</span>
              </div>
              {item.releaseDate && (
                <div className="flex justify-between">
                  <span className="text-slate-400">{t('releaseDate', currentLang)}</span>
                  <span className="font-semibold text-slate-800 font-mono">
                    {item.releaseDate}
                  </span>
                </div>
              )}
              <div className="flex justify-between items-center">
                <span className="text-slate-400">{t('officialPrice', currentLang)}</span>
                <span className={`font-bold ${typeof item.priceCny === 'number' || /^\d+(\.\d+)?$/.test(String(item.priceCny).trim()) ? 'text-slate-900 font-mono text-sm' : 'text-purple-900 font-sans text-xs'}`}>
                  {displayPrice(item.priceCny)}
                </span>
              </div>

              {item.externalUrl && (
                <div className="flex justify-between items-center pt-1.5 border-t border-slate-200/60">
                  <span className="text-slate-400">{t('externalLink', currentLang)}</span>
                  <a
                    href={item.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-purple-600 hover:text-purple-800 flex items-center gap-1 font-semibold"
                  >
                    <span>{t('openExternal', currentLang)}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>

            {/* Quick Status Buttons: Owned & Wishlist */}
            <div className="grid grid-cols-2 gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const nextOwned = !owned;
                  setOwned(nextOwned);
                  if (nextOwned) {
                    setWishlist(false);
                    if (ownedCount < 1) setOwnedCount(1);
                  }
                }}
                className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl text-xs font-semibold transition-all duration-200 border cursor-pointer ${
                  owned
                    ? 'bg-emerald-500/12 border-emerald-400/60 text-emerald-800 shadow-xs'
                    : 'bg-transparent border-slate-200/90 text-slate-600 hover:border-emerald-300/80 hover:text-emerald-700 hover:bg-emerald-50/40'
                }`}
              >
                <Check className={`w-4 h-4 ${owned ? 'stroke-[2.5]' : ''}`} />
                <span className="break-keep">
                  {owned ? t('ownedCompleted', currentLang) : t('markOwned', currentLang)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setWishlist(!wishlist)}
                className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl text-xs font-semibold transition-all duration-200 border cursor-pointer ${
                  wishlist
                    ? 'bg-rose-500/12 border-rose-400/60 text-rose-800 shadow-xs'
                    : 'bg-transparent border-slate-200/90 text-slate-600 hover:border-rose-300/80 hover:text-rose-700 hover:bg-rose-50/40'
                }`}
              >
                <Heart className={`w-4 h-4 ${wishlist ? 'fill-rose-500 text-rose-500' : ''}`} />
                <span className="break-keep">
                  {wishlist ? t('wishlistAdded', currentLang) : t('wishlist', currentLang)}
                </span>
              </button>
            </div>

            {/* Detailed User Inputs (Owned count, place, memo) */}
            {owned && (
              <div className="space-y-3 pt-2 border-t border-slate-100 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-slate-500 mb-1 block font-medium">
                      {t('ownedCount', currentLang)}
                    </label>
                    <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                      <button
                        type="button"
                        onClick={() => setOwnedCount(Math.max(1, ownedCount - 1))}
                        className="px-2.5 py-1.5 text-slate-500 hover:bg-slate-200 cursor-pointer font-bold"
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min="1"
                        value={ownedCount}
                        onChange={(e) => setOwnedCount(Math.max(1, parseInt(e.target.value) || 1))}
                        className="w-full text-center bg-transparent text-slate-900 font-bold focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => setOwnedCount(ownedCount + 1)}
                        className="px-2.5 py-1.5 text-slate-500 hover:bg-slate-200 cursor-pointer font-bold"
                      >
                        +
                      </button>
                    </div>
                  </div>

                  {/* Requirement #5: Remove placeholder text */}
                  <div>
                    <label className="text-slate-500 mb-1 block font-medium">
                      {t('orderPlace', currentLang)}
                    </label>
                    <input
                      type="text"
                      value={orderPlace}
                      onChange={(e) => setOrderPlace(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-slate-900 focus:outline-none focus:border-slate-800"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* User Note */}
            <div className="space-y-1 text-xs">
              <label className="text-slate-500 font-medium block">
                {t('memo', currentLang)}
              </label>
              <textarea
                rows={2}
                placeholder="굿즈 보관 위치, 소장 후기 등을 자유롭게 적어보세요"
                value={userNote}
                onChange={(e) => setUserNote(e.target.value)}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs text-slate-900 focus:outline-none focus:border-slate-800 resize-none"
              />
            </div>

            {/* Admin Delete Section */}
            {isAdmin && showDeleteConfirm && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 space-y-2 text-xs">
                <div className="flex items-center gap-1.5 text-rose-800 font-bold">
                  <AlertTriangle className="w-4 h-4 text-rose-600 flex-shrink-0" />
                  <span>{t('deleteConfirmTitle', currentLang)}</span>
                </div>
                <p className="text-[11px] text-rose-700">
                  {t('deleteConfirmDesc', currentLang)}
                </p>
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(false)}
                    className="flex-1 py-1.5 rounded-xl border border-slate-300 bg-white text-slate-700 text-xs font-semibold hover:bg-slate-50 cursor-pointer"
                  >
                    {t('cancel', currentLang)}
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmDelete}
                    className="flex-1 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold cursor-pointer shadow-xs"
                  >
                    {t('confirmDeleteBtn', currentLang)}
                  </button>
                </div>
              </div>
            )}

            {/* Bottom Actions */}
            {!showDeleteConfirm && (
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                {isAdmin ? (
                  <button
                    type="button"
                    onClick={() => setShowDeleteConfirm(true)}
                    className="text-xs text-rose-600 hover:text-rose-700 flex items-center gap-1 px-2 py-1.5 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer font-medium"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>{t('delete', currentLang)}</span>
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-medium text-slate-500 hover:bg-slate-100 transition-colors cursor-pointer"
                  >
                    {t('close', currentLang)}
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    className="px-4 py-1.5 rounded-xl text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors shadow-xs cursor-pointer"
                  >
                    {t('save', currentLang)}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ================= LIGHTBOX MODAL WITH SINGLE-CLICK ZOOM & DRAG/WHEEL PAN ================= */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-60 bg-black/92 backdrop-blur-md flex flex-col items-center justify-center p-2 sm:p-4 select-none cursor-default"
          onClick={() => setIsLightboxOpen(false)}
        >
          {/* Top Bar with Controls */}
          <div
            className="w-full max-w-4xl flex items-center justify-between pb-2 sm:pb-3 px-2 text-white z-10"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-2 truncate pr-2 sm:pr-4">
              <span className="text-xs sm:text-sm font-bold truncate max-w-[180px] sm:max-w-md drop-shadow">
                {displayName}
              </span>
              {images.length > 1 && (
                <span className="text-[10px] text-white/80 bg-white/20 px-2 py-0.5 rounded-full font-mono">
                  {activeImgIndex + 1}/{images.length}
                </span>
              )}
              <span className="text-[10px] text-white/60 bg-white/10 px-2 py-0.5 rounded-full font-mono">
                {Math.round(zoomScale * 100)}%
              </span>
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center gap-1 bg-black/60 backdrop-blur-md border border-white/20 rounded-full px-2 py-1 shadow-lg">
              <button
                type="button"
                onClick={() => setZoomScale((prev) => Math.min(4.5, prev + 0.5))}
                className="p-1 text-white/80 hover:text-white hover:bg-white/10 rounded-full cursor-pointer transition-colors"
                title="확대 (+)"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setZoomScale((prev) => {
                    const next = Math.max(1, prev - 0.5);
                    if (next <= 1) setZoomPos({ x: 0, y: 0 });
                    return next;
                  })
                }
                className="p-1 text-white/80 hover:text-white hover:bg-white/10 rounded-full cursor-pointer transition-colors"
                title="축소 (-)"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoomScale(1);
                  setZoomPos({ x: 0, y: 0 });
                }}
                className="px-2 py-0.5 text-[11px] font-semibold text-white/80 hover:text-white hover:bg-white/10 rounded-full cursor-pointer transition-colors flex items-center gap-1"
                title="100% 원본 비율 리셋"
              >
                <RotateCcw className="w-3 h-3" />
                <span>100%</span>
              </button>
              <div className="w-px h-3.5 bg-white/20 mx-1" />
              <button
                type="button"
                onClick={() => setIsLightboxOpen(false)}
                className="p-1 text-white/80 hover:text-white hover:bg-white/10 rounded-full cursor-pointer transition-colors"
                title="닫기 (ESC)"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Zoomable Image Container: Single Click Immediately Zooms! (Requirement #1) */}
          <div
            className="relative w-full max-w-4xl max-h-[82vh] flex-1 flex items-center justify-center overflow-hidden rounded-2xl bg-slate-950/70 border border-white/15"
            onClick={handleSingleClickZoom}
            onWheel={handleWheel}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
            style={{
              touchAction: 'none',
              cursor:
                zoomScale > 1.05
                  ? isDragging
                    ? 'grabbing'
                    : 'grab'
                  : 'zoom-in',
            }}
          >
            <img
              src={currentPhotoUrl}
              alt={displayName}
              draggable={false}
              className="max-w-full max-h-[76vh] object-contain transition-transform duration-75 ease-out select-none pointer-events-none"
              style={{
                transform: `scale(${zoomScale}) translate(${zoomPos.x / zoomScale}px, ${zoomPos.y / zoomScale}px)`,
                transformOrigin: 'center center',
              }}
            />

            {/* Left/Right Buttons in Lightbox */}
            {images.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={goToPrevImage}
                  className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 shadow-lg flex items-center justify-center transition-all cursor-pointer z-20 backdrop-blur-md"
                  title={t('prevPhoto', currentLang)}
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={goToNextImage}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/60 hover:bg-black/90 text-white border border-white/20 shadow-lg flex items-center justify-center transition-all cursor-pointer z-20 backdrop-blur-md"
                  title={t('nextPhoto', currentLang)}
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </>
            )}
          </div>

          {/* Bottom Bar Thumbnail Strip in Lightbox if multiple */}
          {images.length > 1 && (
            <div
              className="mt-2.5 flex items-center gap-2 overflow-x-auto p-1 bg-black/50 backdrop-blur-md rounded-2xl border border-white/10 z-10"
              onClick={(e) => e.stopPropagation()}
            >
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImgIndex(idx)}
                  className={`w-9 h-9 rounded-lg border-2 overflow-hidden flex-shrink-0 transition-all cursor-pointer ${
                    activeImgIndex === idx
                      ? 'border-purple-400 scale-105'
                      : 'border-white/30 opacity-60 hover:opacity-100'
                  }`}
                >
                  <img src={img} alt="thumb" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );
};
