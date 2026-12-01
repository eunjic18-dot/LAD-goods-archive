import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import { useGoodsStorage } from '../context/GoodsStorageContext';
import { CharacterId, GoodsCategory, GoodsItem } from '../types/goods';
import { CHARACTERS } from '../data/characters';
import {
  X,
  Upload,
  FileSpreadsheet,
  Database,
  Download,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Image as ImageIcon,
  CloudUpload,
  RefreshCw,
  Edit3,
} from 'lucide-react';
import {
  ParsedGoodsPreview,
  parseSpreadsheetText,
  downloadSampleCsvTemplate,
  exportGoodsToJsonFile,
  exportGoodsToCsvFile,
  getFallbackImage,
} from '../utils/bulkGoodsParser';
import { getCategoryName, t } from '../utils/i18n';

interface AddCustomGoodsModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingItem?: GoodsItem | null;
  initialTab?: 'single' | 'spreadsheet' | 'backup';
  onOpenBatchEdit?: () => void;
}

type ModalTab = 'single' | 'spreadsheet' | 'backup';

export const AddCustomGoodsModal: React.FC<AddCustomGoodsModalProps> = ({
  isOpen,
  onClose,
  editingItem,
  initialTab = 'single',
  onOpenBatchEdit,
}) => {
  const {
    addGoods,
    editGoods,
    bulkAddGoods,
    importGoodsCatalog,
    allGoods,
    selectedCharacter,
    currentLang,
    syncAllGoodsToCloud,
  } = useGoodsStorage();

  const [activeTab, setActiveTab] = useState<ModalTab>(initialTab);
  const [isSyncingCloud, setIsSyncingCloud] = useState(false);

  // ================= 1. Single Item State =================
  const [name, setName] = useState('');
  const [nameZh, setNameZh] = useState('');
  const [characterId, setCharacterId] = useState<CharacterId>('rafayel');
  const [category, setCategory] = useState<GoodsCategory>('acrylic');
  const [series, setSeries] = useState('');
  const [releaseDate, setReleaseDate] = useState('2025.01');
  const [priceCny, setPriceCny] = useState('69');
  const [externalUrl, setExternalUrl] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  // Multiple images list (Requirement #1)
  const [extraImages, setExtraImages] = useState<string[]>([]);
  // Search tags input (Requirement #4: Hidden from UI display, used for search query matching)
  const [tagsInput, setTagsInput] = useState('');

  // ================= 2. Spreadsheet / CSV State =================
  const [spreadsheetText, setSpreadsheetText] = useState('');
  const [parsedItems, setParsedItems] = useState<ParsedGoodsPreview[]>([]);

  // Feedback notifications
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const handleForceSyncCloud = async () => {
    setIsSyncingCloud(true);
    setSuccessMessage('');
    setErrorMessage('');
    try {
      const count = await syncAllGoodsToCloud();
      setSuccessMessage(
        `Firebase 클라우드에 전체 ${count}개 굿즈가 성공적으로 동기화되었습니다! 이제 배포 URL(https://ldgoodsarchive.ai.studio) 및 모바일에서도 즉시 확인하실 수 있습니다.`
      );
      try {
        confetti({ particleCount: 70, spread: 60 });
      } catch {}
    } catch {
      setErrorMessage('클라우드 동기화 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.');
    } finally {
      setIsSyncingCloud(false);
    }
  };

  useEffect(() => {
    if (editingItem) {
      setActiveTab('single');
      setName(editingItem.name);
      setNameZh(editingItem.nameZh || '');
      setCharacterId(editingItem.characterId);
      setCategory(editingItem.category);
      setSeries(editingItem.series);
      setReleaseDate(editingItem.releaseDate || '2025.01');
      setPriceCny(String(editingItem.priceCny));
      setExternalUrl(editingItem.externalUrl || '');
      setImageUrl(editingItem.imageUrl || '');
      // Extra images
      if (editingItem.images && editingItem.images.length > 1) {
        setExtraImages(editingItem.images.slice(1));
      } else {
        setExtraImages([]);
      }
      // Tags
      setTagsInput(editingItem.tags ? editingItem.tags.join(', ') : '');
    } else {
      setActiveTab(initialTab);
      setName('');
      setNameZh('');
      setCharacterId(selectedCharacter !== 'all' ? selectedCharacter : 'rafayel');
      setCategory('acrylic');
      setSeries('');
      setReleaseDate('2025.01');
      setPriceCny('69');
      setExternalUrl('');
      setImageUrl('');
      setExtraImages([]);
      setTagsInput('');
    }
    setSuccessMessage('');
    setErrorMessage('');
  }, [editingItem, isOpen, selectedCharacter, initialTab]);

  // Real-time spreadsheet text parser
  useEffect(() => {
    if (!spreadsheetText.trim()) {
      setParsedItems([]);
      return;
    }
    const items = parseSpreadsheetText(spreadsheetText, selectedCharacter);
    setParsedItems(items);
  }, [spreadsheetText, selectedCharacter]);

  if (!isOpen) return null;

  // Single Item Submit
  const handleSingleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanPrice = priceCny.trim();
    const parsedPrice =
      cleanPrice.length > 0 && isNaN(Number(cleanPrice))
        ? cleanPrice
        : parseInt(cleanPrice.replace(/[^0-9]/g, ''), 10) || 0;

    // Parse tags (Requirement #4)
    const cleanTags = tagsInput
      .split(/[,，\s]+/)
      .map((t) => t.trim())
      .filter((t) => t.length > 0);
    const finalTags = cleanTags.length > 0 ? cleanTags : ['공식굿즈'];

    // Combine images (Requirement #1)
    const mainImg = imageUrl.trim() || getFallbackImage(category);
    const validExtraImgs = extraImages.map((img) => img.trim()).filter((img) => img.length > 0);
    const allImages = [mainImg, ...validExtraImgs];

    if (editingItem) {
      editGoods(editingItem.id, {
        name: name.trim(),
        nameZh: nameZh.trim() || undefined,
        characterId,
        category,
        series: series.trim() || '공식 컬렉션',
        releaseDate: releaseDate.trim() || '2025.01',
        priceCny: parsedPrice,
        tags: finalTags,
        externalUrl: externalUrl.trim() || undefined,
        imageUrl: mainImg,
        images: allImages,
      });
    } else {
      addGoods({
        name: name.trim(),
        nameZh: nameZh.trim() || undefined,
        characterId,
        category,
        series: series.trim() || '공식 컬렉션',
        releaseDate: releaseDate.trim() || '2025.01',
        priceCny: parsedPrice,
        tags: finalTags,
        externalUrl: externalUrl.trim() || undefined,
        imageUrl: mainImg,
        images: allImages,
        description: '등록된 굿즈입니다.',
      });
    }

    onClose();
  };

  // Extra image handlers
  const handleAddExtraImage = () => {
    setExtraImages((prev) => [...prev, '']);
  };

  const handleUpdateExtraImage = (index: number, val: string) => {
    setExtraImages((prev) => {
      const next = [...prev];
      next[index] = val;
      return next;
    });
  };

  const handleRemoveExtraImage = (index: number) => {
    setExtraImages((prev) => prev.filter((_, i) => i !== index));
  };

  // Bulk CSV File Upload with Auto-Encoding Detection
  const handleCsvFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const buffer = event.target?.result as ArrayBuffer;
      if (!buffer) return;

      const utf8Decoder = new TextDecoder('utf-8', { fatal: false });
      let text = utf8Decoder.decode(buffer);

      if (text.includes('\uFFFD') || /[\u0080-\u00FF]{2,}/.test(text)) {
        try {
          const eucKrDecoder = new TextDecoder('euc-kr');
          const eucText = eucKrDecoder.decode(buffer);
          if (!eucText.includes('\uFFFD') || /[가-힣]/.test(eucText)) {
            text = eucText;
          }
        } catch {}
      }

      setSpreadsheetText(text);
      setSuccessMessage('파일을 정상적으로 읽어왔습니다! 아래 미리보기에서 파싱 결과를 확인하세요.');
    };
    reader.readAsArrayBuffer(file);
  };

  // Commit Spreadsheet Bulk Import
  const handleCommitSpreadsheet = () => {
    if (parsedItems.length === 0) return;

    const count = bulkAddGoods(parsedItems);
    try {
      confetti({ particleCount: 70, spread: 60, origin: { y: 0.6 } });
    } catch {}

    setSuccessMessage(`${count}개의 굿즈가 성공적으로 일괄 등록되었습니다!`);
    setSpreadsheetText('');
    setParsedItems([]);
    setTimeout(() => {
      onClose();
    }, 1200);
  };

  // JSON Catalog File Upload
  const handleJsonCatalogUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const count = importGoodsCatalog(parsed, 'append');
          setSuccessMessage(`JSON 파일에서 ${count}개의 굿즈를 추가했습니다!`);
          try {
            confetti({ particleCount: 60, spread: 50 });
          } catch {}
        } else {
          setErrorMessage('올바른 굿즈 JSON 배열 형식이 아닙니다.');
        }
      } catch {
        setErrorMessage('JSON 파일 구문 분석에 실패했습니다.');
      }
    };
    reader.readAsText(file, 'utf-8');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/45 backdrop-blur-xs overflow-y-auto">
      <div className="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200/90 my-auto flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <span>{editingItem ? '굿즈 정보 수정' : '굿즈 등록 센터'}</span>
              <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-purple-100 text-purple-700 border border-purple-200">
                {t('admin', currentLang)}
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              1,000개 이상의 대량 굿즈도 엑셀 복사/붙여넣기로 손쉽게 일괄 등록할 수 있습니다
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Tab Bar (Only 3 tabs now: Single, Spreadsheet, Backup per Requirement #8) */}
        {!editingItem && (
          <div className="flex border-b border-slate-200 px-6 bg-slate-50/70 text-xs font-semibold overflow-x-auto">
            <button
              type="button"
              onClick={() => {
                setActiveTab('single');
                setSuccessMessage('');
                setErrorMessage('');
              }}
              className={`py-3 px-3 flex items-center gap-1.5 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'single'
                  ? 'border-slate-900 text-slate-900 bg-white'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>직접 등록 (단일)</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('spreadsheet');
                setSuccessMessage('');
                setErrorMessage('');
              }}
              className={`py-3 px-3 flex items-center gap-1.5 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'spreadsheet'
                  ? 'border-slate-900 text-slate-900 bg-white'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-600" />
              <span>엑셀 / 스프레드시트 일괄 등록</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActiveTab('backup');
                setSuccessMessage('');
                setErrorMessage('');
              }}
              className={`py-3 px-3 flex items-center gap-1.5 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'backup'
                  ? 'border-slate-900 text-slate-900 bg-white'
                  : 'border-transparent text-slate-500 hover:text-slate-800'
              }`}
            >
              <Database className="w-3.5 h-3.5 text-sky-600" />
              <span>데이터 백업 / 복원</span>
            </button>

            {onOpenBatchEdit && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenBatchEdit();
                }}
                className="py-1.5 px-3 ml-auto my-auto rounded-xl bg-purple-50 hover:bg-purple-100 border border-purple-200 text-purple-900 font-bold text-xs flex items-center gap-1.5 cursor-pointer shadow-2xs transition-all whitespace-nowrap"
                title="등록된 굿즈들을 엑셀 표처럼 한 번에 일괄 수정합니다"
              >
                <Edit3 className="w-3.5 h-3.5 text-purple-700" />
                <span>굿즈 일괄 편집 창 열기</span>
              </button>
            )}
          </div>
        )}

        {/* Feedback Messages */}
        {successMessage && (
          <div className="m-6 mb-0 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span className="font-medium">{successMessage}</span>
          </div>
        )}

        {errorMessage && (
          <div className="m-6 mb-0 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span className="font-medium">{errorMessage}</span>
          </div>
        )}

        {/* Content Area */}
        <div className="p-6 overflow-y-auto max-h-[72vh]">
          {/* ================= TAB 1: Single Item Form ================= */}
          {activeTab === 'single' && (
            <form onSubmit={handleSingleSubmit} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">
                    굿즈 상품명 (한국어) *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="예: [온리 유] 기욱 홀로그램 아크릴 스탠드"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-800"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">
                    중국어 상품명 (선택)
                  </label>
                  <input
                    type="text"
                    placeholder="예: [独家] 祁煜 全息亚克力立牌 (외국어 모드 시 우선 노출)"
                    value={nameZh}
                    onChange={(e) => setNameZh(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-800"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">
                    캐릭터
                  </label>
                  <select
                    value={characterId}
                    onChange={(e) => setCharacterId(e.target.value as CharacterId)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-800"
                  >
                    <option value="xavier">심성훈</option>
                    <option value="zayne">이서언</option>
                    <option value="rafayel">기욱</option>
                    <option value="sylus">진운</option>
                    <option value="caleb">하우주</option>
                    <option value="all">공통 (전체)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">
                    카테고리
                  </label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as GoodsCategory)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-800"
                  >
                    <option value="acrylic">아크릴</option>
                    <option value="badge">뱃지</option>
                    <option value="card">포토카드/지류</option>
                    <option value="keyring">키링</option>
                    <option value="plush">인형</option>
                    <option value="figure">피규어</option>
                    <option value="jewelry">주얼리</option>
                    <option value="fragrance">향수</option>
                    <option value="lifestyle">생활/잡화</option>
                    <option value="stationery">도서/음반</option>
                    <option value="other">기타</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">
                    시리즈
                  </label>
                  <input
                    type="text"
                    placeholder="예: 온리 유, 1주년"
                    value={series}
                    onChange={(e) => setSeries(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-800"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">
                    발매일 (연월)
                  </label>
                  <input
                    type="text"
                    placeholder="2025.01"
                    value={releaseDate}
                    onChange={(e) => setReleaseDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-800 font-mono"
                  />
                </div>

                <div>
                  <label className="text-xs font-semibold text-slate-700 mb-1 block">
                    가격 (위안 ¥ 또는 특전 문구)
                  </label>
                  <input
                    type="text"
                    placeholder="예: 69 또는 구매 특전, 콜라보 증정"
                    value={priceCny}
                    onChange={(e) => setPriceCny(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-800 font-mono"
                  />
                </div>
              </div>

              {/* Requirement #4: Tags Input Field (Used for search matching, hidden from UI display) */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-1.5">
                <label className="text-xs font-semibold text-slate-800 flex items-center justify-between">
                  <span>{t('searchTagsLabel', currentLang)}</span>
                  <span className="text-[10px] text-purple-600 font-normal">검색 연동 (화면 비노출)</span>
                </label>
                <input
                  type="text"
                  placeholder={t('searchTagsPlaceholder', currentLang)}
                  value={tagsInput}
                  onChange={(e) => setTagsInput(e.target.value)}
                  className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-800"
                />
                <p className="text-[11px] text-slate-400">
                  사용자가 검색창에 '웨딩', '발렌타인' 등을 입력했을 때 이 굿즈가 노출됩니다. 태그 목록은 상세정보 창에 보이지 않고 깔끔하게 유지됩니다.
                </p>
              </div>

              {/* Requirement #1: Multiple Photos Support */}
              <div className="space-y-2 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-800 flex items-center gap-1.5">
                    <ImageIcon className="w-3.5 h-3.5 text-purple-600" />
                    <span>굿즈 사진 (여러 장 등록 가능)</span>
                  </label>
                  <button
                    type="button"
                    onClick={handleAddExtraImage}
                    className="text-xs text-purple-700 hover:text-purple-900 font-semibold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>추가 사진 넣기</span>
                  </button>
                </div>

                <div>
                  <label className="text-[11px] text-slate-500 mb-1 block">
                    대표 사진 이미지 URL
                  </label>
                  <input
                    type="url"
                    placeholder="https://... (비워두면 카테고리 기본 이미지 적용)"
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-800"
                  />
                </div>

                {extraImages.map((extraImg, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <input
                      type="url"
                      placeholder={`추가 사진 URL #${idx + 2} (https://...)`}
                      value={extraImg}
                      onChange={(e) => handleUpdateExtraImage(idx, e.target.value)}
                      className="flex-1 bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-800"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveExtraImage(idx)}
                      className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                      title="사진 삭제"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div>
                <label className="text-xs font-semibold text-slate-700 mb-1 block">
                  타오바오 / 샤오홍슈 참고 링크 (선택)
                </label>
                <input
                  type="url"
                  placeholder="https://lianyushenkong.world.tmall.com/..."
                  value={externalUrl}
                  onChange={(e) => setExternalUrl(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs text-slate-900 focus:outline-none focus:border-slate-800"
                />
              </div>

              <div className="flex gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-medium text-xs cursor-pointer"
                >
                  {t('cancel', currentLang)}
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs cursor-pointer shadow-xs"
                >
                  {editingItem ? '수정 완료' : '굿즈 등록하기'}
                </button>
              </div>
            </form>
          )}

          {/* ================= TAB 2: Spreadsheet / CSV Bulk Import ================= */}
          {activeTab === 'spreadsheet' && (
            <div className="space-y-4 text-xs">
              {/* 8-Column Layout Format Guide Box */}
              <div className="p-3.5 rounded-2xl bg-slate-900 text-white space-y-2 shadow-md">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                    <FileSpreadsheet className="w-4 h-4" />
                    <span>8열 표준 엑셀 포맷 (사진 여러 장 &amp; 검색 태그 지원)</span>
                  </div>
                  <span className="text-[10px] bg-white/20 text-white/90 px-2 py-0.5 rounded-full font-mono">
                    탭(Tab) 또는 쉼표 구분
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-300 overflow-x-auto whitespace-nowrap leading-relaxed">
                  <span className="text-emerald-400">[1.굿즈이름]</span>
                  <span className="text-slate-500"> \t </span>
                  <span className="text-sky-400">[2.캐릭터명]</span>
                  <span className="text-slate-500"> \t </span>
                  <span className="text-purple-400">[3.카테고리]</span>
                  <span className="text-slate-500"> \t </span>
                  <span className="text-slate-300">[4.시리즈명]</span>
                  <span className="text-slate-500"> \t </span>
                  <span className="text-slate-400">[5.발매일]</span>
                  <span className="text-slate-500"> \t </span>
                  <span className="text-rose-400">[6.가격]</span>
                  <span className="text-slate-500"> \t </span>
                  <span className="text-cyan-400">[7.굿즈사진(URL)]</span>
                  <span className="text-slate-500"> \t </span>
                  <span className="text-amber-400">[8.태그]</span>
                </div>
                <p className="text-[11px] text-slate-300 leading-snug break-keep">
                  💡 <strong>[7.굿즈사진]</strong> 칸에 URL 여러 개를 쉼표(<code>,</code>), 줄바꿈(<code>Alt+Enter</code>), 공백으로 구분해 넣으면 여러 장이 한꺼번에 등록됩니다. <strong>[8.태그]</strong>는 쉼표(<code>,</code>)로 구분해 주세요. (제목 줄을 함께 복사하셔도 자동 인식됩니다)
                </p>
              </div>

              {/* Instructions & Template Download Bar */}
              <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="font-bold text-emerald-950 flex items-center gap-1.5">
                    <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
                    <span>엑셀 / 스프레드시트 복사해서 붙여넣기</span>
                  </div>
                  <p className="text-[11px] text-emerald-800 leading-relaxed">
                    엑셀이나 구글 시트에서 수백 개의 굿즈 행을 복사(Ctrl+C)한 뒤 아래 상자에 붙여넣으면 한 번에 등록됩니다.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const sample = `[온리 유] 심성훈 홀로그램 아크릴 스탠드\t심성훈\t아크릴\t온리 유\t2024.08\t69\thttps://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600\t온리유, 홀로그램, 아크릴스탠드
[온리 유] 이서언 캔뱃지 세트\t이서언\t뱃지\t온리 유\t2024.08\t30\thttps://images.unsplash.com/photo-1618336753974-aae8e04506aa?w=600, https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600\t온리유, 캔뱃지, 세트
[심연의 메아리] 진운 냥냥 인형 키링\t진운\t인형\t심연의 메아리\t2024.11\t구매 특전\thttps://images.unsplash.com/photo-1559454403-b8fb88521f11?w=600\t심연의메아리, 냥냥, 특전
[서약] 하우주 롤온 향수\t하우주\t향수\t서약\t2024.12\t89\thttps://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600\t서약, 롤온향수, 코스메틱`;
                      setSpreadsheetText(sample);
                    }}
                    className="px-2.5 py-1.5 rounded-xl bg-white border border-emerald-300 text-emerald-900 hover:bg-emerald-100 font-semibold text-[11px] cursor-pointer shadow-2xs"
                  >
                    8열 샘플 입력해보기
                  </button>
                  <button
                    type="button"
                    onClick={downloadSampleCsvTemplate}
                    className="px-2.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-[11px] flex items-center gap-1 cursor-pointer shadow-2xs"
                  >
                    <Download className="w-3 h-3" />
                    <span>8열 템플릿 다운로드</span>
                  </button>
                </div>
              </div>

              {/* CSV File Upload Alternative */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-slate-200">
                <span className="text-[11px] text-slate-600">
                  저장해둔 CSV 파일이 있다면 직접 업로드할 수도 있습니다 (한국어 윈도우 인코딩 자동 보정)
                </span>
                <label className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center gap-1 cursor-pointer shadow-xs flex-shrink-0">
                  <Upload className="w-3 h-3" />
                  <span>CSV 파일 선택</span>
                  <input
                    type="file"
                    accept=".csv,.tsv,.txt"
                    onChange={handleCsvFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Text Area */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-700">
                    스프레드시트 셀 데이터 붙여넣기 (Ctrl + V)
                  </label>
                  {spreadsheetText && (
                    <button
                      type="button"
                      onClick={() => setSpreadsheetText('')}
                      className="text-[11px] text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      지우기
                    </button>
                  )}
                </div>
                <textarea
                  rows={6}
                  placeholder={`엑셀/구글시트에서 열을 복사하여 붙여넣으세요.
열 순서: [굿즈 이름]  [캐릭터명]  [카테고리]  [시리즈명]  [발매일]  [가격]  [굿즈 사진(URL)]  [태그(쉼표 구분)]`}
                  value={spreadsheetText}
                  onChange={(e) => setSpreadsheetText(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs text-slate-900 focus:outline-none focus:border-slate-800 font-mono leading-relaxed"
                />
              </div>

              {/* Real-Time Parsed Preview */}
              {parsedItems.length > 0 && (
                <div className="space-y-2 pt-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">
                      인식된 굿즈 미리보기 ({parsedItems.length}개)
                    </span>
                    <span className="text-[11px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full font-medium border border-emerald-200">
                      정상 인식 완료
                    </span>
                  </div>

                  <div className="border border-slate-200 rounded-xl overflow-auto max-h-56">
                    <table className="w-full text-left text-[11px]">
                      <thead className="bg-slate-100 text-slate-600 sticky top-0 z-10">
                        <tr>
                          <th className="p-2">#</th>
                          <th className="p-2">사진</th>
                          <th className="p-2">상품명</th>
                          <th className="p-2">캐릭터</th>
                          <th className="p-2">카테고리</th>
                          <th className="p-2">시리즈</th>
                          <th className="p-2">가격</th>
                          <th className="p-2">태그</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {parsedItems.map((item, idx) => (
                          <tr key={idx} className="hover:bg-slate-50">
                            <td className="p-2 font-mono text-slate-400">{idx + 1}</td>
                            <td className="p-2">
                              <div className="relative w-8 h-8 rounded-lg border border-slate-200 bg-white overflow-hidden flex-shrink-0">
                                <img
                                  src={item.imageUrl}
                                  alt=""
                                  className="w-full h-full object-contain"
                                />
                                {item.images && item.images.length > 1 && (
                                  <span className="absolute bottom-0 right-0 bg-purple-700 text-white text-[9px] font-bold px-1 rounded-tl-md leading-tight">
                                    {item.images.length}장
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="p-2 font-medium text-slate-900 truncate max-w-[150px]">
                              {item.name}
                            </td>
                            <td className="p-2 whitespace-nowrap">
                              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-purple-50 text-purple-700 border border-purple-200">
                                {CHARACTERS[item.characterId]?.nameKr || item.characterId}
                              </span>
                            </td>
                            <td className="p-2 text-slate-600 whitespace-nowrap">
                              {getCategoryName(item.category, currentLang)}
                            </td>
                            <td className="p-2 text-slate-500 truncate max-w-[90px]">{item.series}</td>
                            <td className="p-2 font-bold font-mono text-slate-800 whitespace-nowrap">
                              {typeof item.priceCny === 'number' ? `¥${item.priceCny}` : item.priceCny}
                            </td>
                            <td className="p-2">
                              <div className="flex flex-wrap gap-1 max-w-[140px]">
                                {item.tags.map((tag, tIdx) => (
                                  <span
                                    key={tIdx}
                                    className="px-1.5 py-0.5 rounded-md text-[10px] bg-amber-50 text-amber-800 border border-amber-200/80"
                                  >
                                    {tag}
                                  </span>
                                ))}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  <button
                    type="button"
                    onClick={handleCommitSpreadsheet}
                    className="w-full py-3 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md cursor-pointer transition-all"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>인식된 {parsedItems.length}개 굿즈 전체 일괄 등록하기</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ================= TAB 3: JSON Backup & Restore Only (Requirement #8: Official pack removed) ================= */}
          {activeTab === 'backup' && (
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-1">
                <div className="font-bold text-sky-950 flex items-center gap-1.5 text-sm">
                  <Database className="w-4 h-4 text-sky-600" />
                  <span>데이터 백업 & 복원</span>
                </div>
                <p className="text-[11px] text-sky-800 leading-relaxed">
                  수집된 굿즈 카탈로그 전체를 안전하게 JSON 파일로 백업하거나, 저장해둔 백업 파일을 가져와 복원할 수 있습니다.
                </p>
              </div>

              {/* Cloud Sync Card for Deploy URL & Multi-Device */}
              <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200/90 space-y-2.5">
                <div className="flex items-center justify-between">
                  <div className="font-bold text-purple-950 flex items-center gap-1.5 text-xs">
                    <CloudUpload className="w-4 h-4 text-purple-600" />
                    <span>클라우드(Firebase) 즉시 강제 동기화</span>
                  </div>
                  <span className="text-[10px] bg-purple-200/70 text-purple-900 font-semibold px-2 py-0.5 rounded-full">
                    배포 URL 연동 보장
                  </span>
                </div>
                <p className="text-[11px] text-purple-900 leading-relaxed break-keep">
                  AI Studio 개발 창에서 추가/편집한 전체 굿즈 목록을 Firebase 클라우드 DB에 즉시 업로드합니다. 배포 링크(https://ldgoodsarchive.ai.studio) 및 스마트폰/태블릿 브라우저에 동일하게 즉시 반영됩니다.
                </p>
                <button
                  type="button"
                  onClick={handleForceSyncCloud}
                  disabled={isSyncingCloud}
                  className="w-full py-2.5 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-bold text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs transition-all disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isSyncingCloud ? 'animate-spin' : ''}`} />
                  <span>{isSyncingCloud ? '클라우드 동기화 중...' : '클라우드 DB에 지금 즉시 동기화하기'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="font-bold text-slate-800 flex items-center gap-1.5">
                    <Download className="w-4 h-4 text-slate-600" />
                    <span>전체 굿즈 데이터 백업</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    현재 등록된 전체 {allGoods.length}개 굿즈 카탈로그를 엑셀(스프레드시트) 또는 JSON 파일로 저장합니다.
                  </p>
                  <div className="space-y-1.5 pt-1">
                    <button
                      type="button"
                      onClick={() => exportGoodsToCsvFile(allGoods)}
                      className="w-full py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold text-xs flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs transition-colors"
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      <span>엑셀 / CSV 파일로 내보내기</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => exportGoodsToJsonFile(allGoods)}
                      className="w-full py-2 rounded-xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-800 font-semibold text-xs flex items-center justify-center gap-1 cursor-pointer transition-colors"
                    >
                      <span>JSON 원본 파일로 내보내기</span>
                    </button>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="font-bold text-slate-800 flex items-center gap-1.5">
                    <Upload className="w-4 h-4 text-slate-600" />
                    <span>JSON 파일로 대량 복원</span>
                  </div>
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    다른 사람이 정리한 JSON 백업 파일이나 저장해둔 데이터를 한 번에 가져와 추가합니다.
                  </p>
                  <label className="w-full py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs flex items-center justify-center gap-1 cursor-pointer shadow-xs">
                    <span>JSON 파일 가져오기</span>
                    <input
                      type="file"
                      accept=".json"
                      onChange={handleJsonCatalogUpload}
                      className="hidden"
                    />
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
