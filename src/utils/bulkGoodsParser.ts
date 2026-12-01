import { CharacterId, GoodsCategory } from '../types/goods';

export interface ParsedGoodsPreview {
  name: string;
  nameZh?: string; // 중국어 상품명
  characterId: CharacterId;
  category: GoodsCategory;
  series: string;
  releaseDate?: string;
  priceCny: number | string;
  imageUrl: string;
  images?: string[]; // 여러 장 이미지 URL 지원
  externalUrl?: string;
  tags: string[];
  description?: string;
}

// Character keywords mapping across Korean, English, Japanese, and Chinese
export function detectCharacter(text: string, fallback: CharacterId = 'all'): CharacterId {
  const lower = text.toLowerCase();
  if (
    lower.includes('심성훈') ||
    lower.includes('성훈') ||
    lower.includes('xavier') ||
    lower.includes('세이야') ||
    lower.includes('セイヤ') ||
    lower.includes('沈星回') ||
    lower.includes('星回')
  ) {
    return 'xavier';
  }

  if (
    lower.includes('이서언') ||
    lower.includes('서언') ||
    lower.includes('zayne') ||
    lower.includes('레이') ||
    lower.includes('レイ') ||
    lower.includes('黎深')
  ) {
    return 'zayne';
  }

  if (
    lower.includes('기욱') ||
    lower.includes('rafayel') ||
    lower.includes('호무라') ||
    lower.includes('ホムラ') ||
    lower.includes('祁煜')
  ) {
    return 'rafayel';
  }

  if (
    lower.includes('진운') ||
    lower.includes('sylus') ||
    lower.includes('신') ||
    lower.includes('シン') ||
    lower.includes('秦彻')
  ) {
    return 'sylus';
  }

  if (
    lower.includes('하우주') ||
    lower.includes('우주') ||
    lower.includes('caleb') ||
    lower.includes('마히루') ||
    lower.includes('マヒル') ||
    lower.includes('夏以昼')
  ) {
    return 'caleb';
  }

  if (
    lower.includes('공통') ||
    lower.includes('전체') ||
    lower.includes('단체') ||
    lower.includes('all') ||
    lower.includes('全員') ||
    lower.includes('全部')
  ) {
    return 'all';
  }

  return fallback;
}

// Category keywords mapping across short aliases and multi-languages
export function detectCategory(text: string, fallback: GoodsCategory = 'acrylic'): GoodsCategory {
  const lower = text.toLowerCase().trim();

  // 1. 아크릴 (Acrylic)
  if (
    lower.includes('아크릴') ||
    lower.includes('스탠드') ||
    lower.includes('블록') ||
    lower.includes('디오라마') ||
    lower.includes('acrylic') ||
    lower.includes('stand') ||
    lower.includes('アクリル') ||
    lower.includes('亚克力') ||
    lower.includes('立牌')
  ) {
    return 'acrylic';
  }

  // 2. 뱃지 (Badge)
  if (
    lower.includes('뱃지') ||
    lower.includes('배지') ||
    lower.includes('캔뱃지') ||
    lower.includes('메탈') ||
    lower.includes('핀버튼') ||
    lower.includes('badge') ||
    lower.includes('pin') ||
    lower.includes('缶バッジ') ||
    lower.includes('バッジ') ||
    lower.includes('徽章') ||
    lower.includes('吧唧')
  ) {
    return 'badge';
  }

  // 3. 지류/포카 (Cards & Paper)
  if (
    lower.includes('포카') ||
    lower.includes('포토카드') ||
    lower.includes('색지') ||
    lower.includes('엽서') ||
    lower.includes('티켓') ||
    lower.includes('지류') ||
    lower.includes('카드') ||
    lower.includes('card') ||
    lower.includes('paper') ||
    lower.includes('shikishi') ||
    lower.includes('トレカ') ||
    lower.includes('色紙') ||
    lower.includes('ポスカ') ||
    lower.includes('色纸') ||
    lower.includes('小卡') ||
    lower.includes('纸类')
  ) {
    return 'card';
  }

  // 4. 키링 (Keychains)
  if (
    lower.includes('키링') ||
    lower.includes('참') ||
    lower.includes('열쇠고리') ||
    lower.includes('스트랩') ||
    lower.includes('keyring') ||
    lower.includes('keychain') ||
    lower.includes('strap') ||
    lower.includes('charm') ||
    lower.includes('キーホルダー') ||
    lower.includes('チャーム') ||
    lower.includes('钥匙扣') ||
    lower.includes('挂件')
  ) {
    return 'keyring';
  }

  // 5. 인형 (Plush / Dolls)
  if (
    lower.includes('인형') ||
    lower.includes('누이') ||
    lower.includes('누이구루미') ||
    lower.includes('봉제') ||
    lower.includes('모찌') ||
    lower.includes('플러시') ||
    lower.includes('솜인형') ||
    lower.includes('plush') ||
    lower.includes('doll') ||
    lower.includes('ぬいぐるみ') ||
    lower.includes('マスコット') ||
    lower.includes('毛绒') ||
    lower.includes('棉花娃娃') ||
    lower.includes('玩偶')
  ) {
    return 'plush';
  }

  // 6. 피규어 (Figures)
  if (
    lower.includes('피규어') ||
    lower.includes('넨도로이드') ||
    lower.includes('넨도') ||
    lower.includes('스케일') ||
    lower.includes('블라인드박스') ||
    lower.includes('가챠') ||
    lower.includes('figure') ||
    lower.includes('nendoroid') ||
    lower.includes('statue') ||
    lower.includes('フィギュア') ||
    lower.includes('ねんどろいど') ||
    lower.includes('手办') ||
    lower.includes('粘土人') ||
    lower.includes('盲盒')
  ) {
    return 'figure';
  }

  // 6. 주얼리 (Jewelry)
  if (
    lower.includes('주얼리') ||
    lower.includes('반지') ||
    lower.includes('목걸이') ||
    lower.includes('실버') ||
    lower.includes('귀걸이') ||
    lower.includes('팔찌') ||
    lower.includes('jewelry') ||
    lower.includes('ring') ||
    lower.includes('necklace') ||
    lower.includes('ジュエリー') ||
    lower.includes('リング') ||
    lower.includes('指輪') ||
    lower.includes('珠宝') ||
    lower.includes('戒指') ||
    lower.includes('项链')
  ) {
    return 'jewelry';
  }

  // 7. 향수 (Fragrance)
  if (
    lower.includes('향수') ||
    lower.includes('프래그런스') ||
    lower.includes('오드') ||
    lower.includes('디퓨저') ||
    lower.includes('롤온') ||
    lower.includes('fragrance') ||
    lower.includes('perfume') ||
    lower.includes('scent') ||
    lower.includes('香水') ||
    lower.includes('フレグランス')
  ) {
    return 'fragrance';
  }

  // 8. 도서/음반 (Books & Music)
  if (
    lower.includes('도서') ||
    lower.includes('음반') ||
    lower.includes('책') ||
    lower.includes('화집') ||
    lower.includes('ost') ||
    lower.includes('cd') ||
    lower.includes('설정집') ||
    lower.includes('stationery') ||
    lower.includes('book') ||
    lower.includes('music') ||
    lower.includes('書籍') ||
    lower.includes('CD') ||
    lower.includes('図録') ||
    lower.includes('图书') ||
    lower.includes('画集') ||
    lower.includes('原声带')
  ) {
    return 'stationery';
  }

  // 9. 생활/잡화 (Lifestyle)
  if (
    lower.includes('생활') ||
    lower.includes('잡화') ||
    lower.includes('쿠션') ||
    lower.includes('담요') ||
    lower.includes('우산') ||
    lower.includes('머그컵') ||
    lower.includes('에코백') ||
    lower.includes('파우치') ||
    lower.includes('lifestyle') ||
    lower.includes('goods') ||
    lower.includes('雑貨') ||
    lower.includes('生活') ||
    lower.includes('生活杂货')
  ) {
    return 'lifestyle';
  }

  // 11. 기타 (Other)
  if (
    lower.includes('기타') ||
    lower.includes('other') ||
    lower.includes('etc') ||
    lower.includes('その他') ||
    lower.includes('其他')
  ) {
    return 'other';
  }

  return fallback;
}

// Extract price or benefit text (supports "구매 특전", "콜라보 특전", "69위안", "¥69", "69")
export function extractPrice(text: string, defaultPrice = 58): number | string {
  if (!text) return defaultPrice;
  const trimmed = text.trim();

  // If text contains Korean benefits or non-numeric description
  if (
    trimmed.includes('특전') ||
    trimmed.includes('증정') ||
    trimmed.includes('비매품') ||
    trimmed.includes('콜라보') ||
    trimmed.includes('이벤트') ||
    trimmed.includes('사은품') ||
    trimmed.includes('무료') ||
    trimmed.includes('特典') ||
    trimmed.includes('赠品')
  ) {
    return trimmed;
  }

  const match = trimmed.match(/(\d+)\s*(?:위안|원|¥|rmb|cny)?/i);
  if (match && match[1]) {
    const val = parseInt(match[1], 10);
    if (!isNaN(val) && val >= 0 && val < 1000000) return val;
  }

  // If user entered letters/words, preserve the text
  if (trimmed.length > 0 && isNaN(Number(trimmed))) {
    return trimmed;
  }

  return defaultPrice;
}

// Extract date (e.g. "2024.08", "2025-01", "2024년 8월")
export function extractDate(text: string, defaultDate = '2025.01'): string {
  const dateMatch = text.match(/(202[3-6])[.\-/년 ]\s*(\d{1,2})/);
  if (dateMatch) {
    const year = dateMatch[1];
    const month = dateMatch[2].padStart(2, '0');
    return `${year}.${month}`;
  }
  return defaultDate;
}

// Default placeholder image generator based on category
export function getFallbackImage(category: GoodsCategory): string {
  switch (category) {
    case 'acrylic':
      return 'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?w=600&auto=format&fit=crop&q=80';
    case 'badge':
      return 'https://images.unsplash.com/photo-1618336753974-aae8e04506aa?w=600&auto=format&fit=crop&q=80';
    case 'card':
      return 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80';
    case 'plush':
      return 'https://images.unsplash.com/photo-1559454403-b8fb88521f11?w=600&auto=format&fit=crop&q=80';
    case 'figure':
      return 'https://images.unsplash.com/photo-1608889476561-6242cfdbf622?w=600&auto=format&fit=crop&q=80';
    case 'jewelry':
      return 'https://images.unsplash.com/photo-1605100804763-247f67b3557e?w=600&auto=format&fit=crop&q=80';
    case 'fragrance':
      return 'https://images.unsplash.com/photo-1592945403244-b3fbafd7f539?w=600&auto=format&fit=crop&q=80';
    case 'keyring':
      return 'https://images.unsplash.com/photo-1614036417651-efe5912149d8?w=600&auto=format&fit=crop&q=80';
    default:
      return 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=600&auto=format&fit=crop&q=80';
  }
}

// Check if a cell explicitly matches a character keyword
function isKnownCharacterToken(text: string): boolean {
  if (!text) return false;
  const lower = text.toLowerCase().trim();
  const keywords = [
    '심성훈', '성훈', 'xavier', '세이야', 'セイヤ', '沈星回', '星回',
    '이서언', '서언', 'zayne', '레이', 'レイ', '黎深',
    '기욱', 'rafayel', '호무라', 'ホムラ', '祁煜',
    '진운', 'sylus', '신', 'シン', '秦彻',
    '하우주', '우주', 'caleb', '마히루', 'マヒル', '夏以昼',
    '공통', '전체', '단체', 'all', '全員', '全部',
  ];
  return keywords.some((kw) => lower.includes(kw));
}

// Extract one or multiple http(s) URLs from a single spreadsheet cell
// Supports comma, space, newline (Alt+Enter), semicolon, or pipe separators without breaking CDN commas inside query strings
export function extractImageUrls(raw: string): string[] {
  if (!raw) return [];
  const trimmed = raw.trim();
  if (!trimmed) return [];
  const chunks = trimmed
    .split(/(?:\s+|[,;|]+\s*)(?=https?:\/\/)/i)
    .map((s) => s.trim().replace(/[,;|]+$/, '').trim())
    .filter((s) => /^https?:\/\//i.test(s));
  return Array.from(new Set(chunks));
}

// Extract comma/hash/newline separated search tags
export function extractTags(raw: string): string[] {
  if (!raw) return [];
  const tags = raw
    .split(/[,，;|#\n]+/)
    .map((t) => t.trim())
    .filter((t) => t.length > 0);
  return Array.from(new Set(tags));
}

// Split raw spreadsheet text into logical rows while keeping quoted multi-line cells (Excel Alt+Enter) intact
function splitSpreadsheetRows(rawText: string): string[] {
  const rows: string[] = [];
  let current = '';
  let inQuotes = false;
  let atFieldStart = true;

  for (let i = 0; i < rawText.length; i++) {
    const ch = rawText[i];

    if (ch === '"') {
      if (inQuotes) {
        if (rawText[i + 1] === '"') {
          current += '""';
          i++;
        } else {
          inQuotes = false;
          current += ch;
        }
      } else if (atFieldStart) {
        inQuotes = true;
        atFieldStart = false;
        current += ch;
      } else {
        current += ch;
      }
      continue;
    }

    if (!inQuotes && (ch === '\t' || ch === ',' || ch === '|')) {
      atFieldStart = true;
      current += ch;
      continue;
    }

    if (!inQuotes && (ch === '\r' || ch === '\n')) {
      if (ch === '\r' && rawText[i + 1] === '\n') {
        i++;
      }
      if (current.trim().length > 0) {
        rows.push(current);
      }
      current = '';
      atFieldStart = true;
      continue;
    }

    if (ch !== ' ') {
      atFieldStart = false;
    }
    current += ch;
  }

  if (current.trim().length > 0) {
    rows.push(current);
  }

  return rows;
}

// Parse TSV row respecting quotes from Excel/Google Sheets multi-line cells
function parseTsvLine(text: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;
  let atFieldStart = true;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') {
      if (inQuotes && text[i + 1] === '"') {
        current += '"';
        i++;
      } else if (inQuotes) {
        inQuotes = false;
      } else if (atFieldStart) {
        inQuotes = true;
        atFieldStart = false;
      } else {
        current += '"';
      }
    } else if (char === '\t' && !inQuotes) {
      result.push(current.trim());
      current = '';
      atFieldStart = true;
    } else {
      if (char !== ' ') atFieldStart = false;
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

/**
 * Parse CSV / TSV / Spreadsheet pasted text (Tab, Comma, Pipe)
 * Automatically cleans encoding issues, quotes, multi-line cells, and detects headers
 */
export function parseSpreadsheetText(
  rawText: string,
  defaultChar: CharacterId = 'all'
): ParsedGoodsPreview[] {
  const lines = splitSpreadsheetRows(rawText);
  if (lines.length === 0) return [];

  const results: ParsedGoodsPreview[] = [];

  const splitRow = (line: string): string[] | null => {
    if (line.includes('\t')) return parseTsvLine(line);
    if (line.includes('|')) return line.split('|').map((p) => p.replace(/^["']|["']$/g, '').trim());
    if (line.includes(',')) return parseCsvLine(line);
    return null;
  };

  // Detect header row & map columns if present
  type HeaderMap = {
    name?: number;
    nameZh?: number;
    char?: number;
    cat?: number;
    series?: number;
    date?: number;
    price?: number;
    img?: number;
    tags?: number;
    extUrl?: number;
  };
  let startIndex = 0;
  let headerMap: HeaderMap | null = null;

  const firstLineLower = lines[0].toLowerCase();
  const hasHeaderKeywords =
    !firstLineLower.includes('http') &&
    (firstLineLower.includes('굿즈') ||
      firstLineLower.includes('상품명') ||
      firstLineLower.includes('이름') ||
      firstLineLower.includes('name') ||
      firstLineLower.includes('캐릭터') ||
      firstLineLower.includes('카테고리') ||
      firstLineLower.includes('태그'));

  if (hasHeaderKeywords) {
    const headerCells = splitRow(lines[0]);
    if (headerCells && headerCells.length >= 2) {
      const map: HeaderMap = {};
      headerCells.forEach((h, idx) => {
        const cleanH = h.toLowerCase().replace(/\s+/g, '');
        if (cleanH.includes('중국어') || cleanH.includes('중문') || cleanH === 'zh') {
          map.nameZh = idx;
        } else if (
          cleanH.includes('굿즈명') ||
          cleanH.includes('굿즈이름') ||
          cleanH.includes('상품명') ||
          cleanH.includes('한국어') ||
          cleanH === '이름' ||
          cleanH === 'name'
        ) {
          map.name = idx;
        } else if (cleanH.includes('캐릭터') || cleanH.includes('character')) {
          map.char = idx;
        } else if (cleanH.includes('카테고리') || cleanH.includes('분류') || cleanH.includes('category')) {
          map.cat = idx;
        } else if (cleanH.includes('시리즈') || cleanH.includes('series')) {
          map.series = idx;
        } else if (cleanH.includes('발매') || cleanH.includes('출시') || cleanH.includes('date')) {
          map.date = idx;
        } else if (cleanH.includes('가격') || cleanH.includes('위안') || cleanH.includes('price')) {
          map.price = idx;
        } else if (
          cleanH.includes('사진') ||
          cleanH.includes('이미지') ||
          cleanH.includes('image') ||
          cleanH.includes('photo')
        ) {
          map.img = idx;
        } else if (cleanH.includes('태그') || cleanH.includes('tag')) {
          map.tags = idx;
        } else if (
          cleanH.includes('스토어') ||
          cleanH.includes('참고') ||
          cleanH.includes('외부') ||
          cleanH.includes('링크')
        ) {
          map.extUrl = idx;
        }
      });

      if (map.name !== undefined || map.char !== undefined || map.cat !== undefined) {
        headerMap = map;
      }
    }
    startIndex = 1;
  }

  for (let i = startIndex; i < lines.length; i++) {
    const line = lines[i];
    const parts = splitRow(line);

    if (!parts) {
      // Fallback single line text
      const item = parseSingleLineSmart(line, defaultChar);
      if (item) results.push(item);
      continue;
    }

    if (parts.length === 0 || !parts[0]) continue;

    let name = parts[0];
    let nameZh: string | undefined = undefined;
    let charPart = '';
    let catPart = '';
    let series = '공식 컬렉션';
    let datePart = '2025.01';
    let pricePart = '58';
    let imgPart = '';
    let tagsPart = '';
    let extUrl = '';

    if (headerMap) {
      name = (headerMap.name !== undefined ? parts[headerMap.name] : parts[0]) || '';
      if (!name) continue;
      if (headerMap.nameZh !== undefined && parts[headerMap.nameZh]) {
        nameZh = parts[headerMap.nameZh];
      }
      charPart = headerMap.char !== undefined ? parts[headerMap.char] || '' : '';
      catPart = headerMap.cat !== undefined ? parts[headerMap.cat] || '' : '';
      series = (headerMap.series !== undefined ? parts[headerMap.series] : '') || '공식 컬렉션';
      datePart = (headerMap.date !== undefined ? parts[headerMap.date] : '') || '2025.01';
      pricePart = (headerMap.price !== undefined ? parts[headerMap.price] : '') || '58';
      imgPart = headerMap.img !== undefined ? parts[headerMap.img] || '' : '';
      tagsPart = headerMap.tags !== undefined ? parts[headerMap.tags] || '' : '';
      extUrl = headerMap.extUrl !== undefined ? parts[headerMap.extUrl] || '' : '';
    } else {
      // Positional column detection:
      // Format B (with 중국어명 at col 1): [0] 한국어명 | [1] 중국어명 | [2] 캐릭터 | [3] 카테고리 | [4] 시리즈 | [5] 발매일 | [6] 가격 | [7] 굿즈 사진 | [8] 태그
      // Format A (Standard 7~8 cols):     [0] 굿즈 이름 | [1] 캐릭터명 | [2] 카테고리 | [3] 시리즈명 | [4] 발매일 | [5] 가격 | [6] 굿즈 사진 | [7] 태그
      const isCol1Char = isKnownCharacterToken(parts[1] || '');
      const isCol2Char = isKnownCharacterToken(parts[2] || '');

      if (parts.length >= 7 && !isCol1Char && isCol2Char) {
        nameZh = parts[1] || undefined;
        charPart = parts[2] || '';
        catPart = parts[3] || '';
        series = parts[4] || '공식 컬렉션';
        datePart = parts[5] || '2025.01';
        pricePart = parts[6] || '58';
        const col7 = parts[7] || '';
        const col8 = parts[8] || '';
        const col9 = parts[9] || '';

        if (/https?:\/\//i.test(col7)) {
          imgPart = col7;
          if (/^https?:\/\//i.test(col8) && !col9) {
            extUrl = col8;
          } else {
            tagsPart = col8;
            extUrl = col9;
          }
        } else if (/https?:\/\//i.test(col8)) {
          tagsPart = col7;
          imgPart = col8;
          extUrl = col9;
        } else {
          imgPart = col7;
          tagsPart = col8;
          extUrl = col9;
        }
      } else {
        // User's Standard Format:
        // [0] 굿즈 이름 | [1] 캐릭터명 | [2] 굿즈 카테고리 | [3] 시리즈명 | [4] 발매일 | [5] 가격 | [6] 굿즈 사진 | [7] 태그
        charPart = parts[1] || '';
        catPart = parts[2] || '';
        series = parts[3] || '공식 컬렉션';
        datePart = parts[4] || '2025.01';
        pricePart = parts[5] || '58';

        const col6 = parts[6] || '';
        const col7 = parts[7] || '';
        const col8 = parts[8] || '';

        if (/https?:\/\//i.test(col6)) {
          imgPart = col6;
          if (/^https?:\/\//i.test(col7) && !col8) {
            extUrl = col7;
          } else {
            tagsPart = col7;
            extUrl = /^https?:\/\//i.test(col8) ? col8 : '';
            if (!extUrl && col8 && /[\u4e00-\u9fa5]/.test(col8)) {
              nameZh = col8;
            }
          }
        } else if (/https?:\/\//i.test(col7)) {
          // User placed tags in col6 and image URLs in col7
          tagsPart = col6;
          imgPart = col7;
          extUrl = /^https?:\/\//i.test(col8) ? col8 : '';
        } else {
          // No image URLs provided in col6
          if (col6 && !col7 && /^[\u4e00-\u9fa5\[\]【】\s\da-zA-Z·\-()]+$/.test(col6) && /[\u4e00-\u9fa5]/.test(col6) && !col6.includes(',')) {
            nameZh = col6;
          } else {
            tagsPart = col7 || col6;
          }
        }
      }
    }

    const charId = detectCharacter(charPart || name, defaultChar);
    const category = detectCategory(catPart || name, 'acrylic');
    const priceCny = extractPrice(pricePart, 58);
    const releaseDate = extractDate(datePart, '2025.01');

    const parsedImages = extractImageUrls(imgPart);
    const imageUrl = parsedImages.length > 0 ? parsedImages[0] : getFallbackImage(category);
    const images = parsedImages.length > 0 ? parsedImages : [imageUrl];

    const parsedTags = extractTags(tagsPart);
    const finalTags = parsedTags.length > 0 ? parsedTags : ['공식굿즈'];

    results.push({
      name,
      nameZh,
      characterId: charId,
      category,
      series: series.trim() || '공식 컬렉션',
      releaseDate,
      priceCny,
      imageUrl,
      images,
      externalUrl: /^https?:\/\//i.test(extUrl) ? extUrl : undefined,
      tags: finalTags,
      description: '엑셀/스프레드시트에서 등록된 굿즈입니다.',
    });
  }

  return results;
}

// Accurate CSV Line Parser with quotes support
function parseCsvLine(text: string): string[] {
  const result: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const char = text[i];
    if (char === '"') {
      if (inQuotes && text[i + 1] === '"') {
        current += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === ',' && !inQuotes) {
      result.push(current.trim());
      current = '';
    } else {
      current += char;
    }
  }
  result.push(current.trim());
  return result;
}

/**
 * Smart Free-form Line Parser (e.g. from shopping cart or goods list)
 */
export function parseSingleLineSmart(
  line: string,
  defaultChar: CharacterId = 'all'
): ParsedGoodsPreview | null {
  const clean = line.trim();
  if (!clean || clean.length < 2) return null;

  const charId = detectCharacter(clean, defaultChar);
  const category = detectCategory(clean, 'acrylic');
  const price = extractPrice(clean, 69);
  const date = extractDate(clean, '2025.01');

  // Series detection
  let series = '공식 컬렉션';
  if (clean.includes('온리유') || clean.includes('온리 유') || clean.includes('Only You')) series = '온리 유 (Only You)';
  else if (clean.includes('생일')) series = '생일 기념 컬렉션';
  else if (clean.includes('1주년') || clean.includes('일주년')) series = '1주년 기념 컬렉션';
  else if (clean.includes('서약')) series = '서약 주얼리 시리즈';
  else if (clean.includes('심연의 메아리')) series = '심연의 메아리';
  else if (clean.includes('냥냥 파트너') || clean.includes('냥냥')) series = '냥냥 파트너';
  else if (clean.includes('모래성') || clean.includes('바캉스')) series = '여름 바캉스 컬렉션';
  else if (clean.includes('5성 메모리') || clean.includes('메모리')) series = '5성 메모리 컬렉션';
  else if (clean.includes('춘절') || clean.includes('설날')) series = '춘절 신년 기념';
  else if (clean.includes('칠석') || clean.includes('발렌타인')) series = '로맨틱 페스티벌';

  const fallbackImg = getFallbackImage(category);
  return {
    name: clean,
    characterId: charId,
    category,
    series,
    releaseDate: date,
    priceCny: price,
    imageUrl: fallbackImg,
    images: [fallbackImg],
    tags: ['공식굿즈'],
    description: '자동 분석되어 등록된 굿즈입니다.',
  };
}

/**
 * Generate Sample CSV Template with UTF-8 BOM so Excel opens without Korean corruption
 */
export function downloadSampleCsvTemplate() {
  const headers = [
    '굿즈 이름',
    '캐릭터명',
    '굿즈 카테고리',
    '시리즈명',
    '발매일',
    '가격',
    '굿즈 사진',
    '태그',
  ];
  const sampleRows = [
    [
      '[온리 유] 심성훈 홀로그램 아크릴 스탠드',
      '심성훈',
      '아크릴',
      '온리 유',
      '2024.08',
      '69',
      'https://example.com/photo1.jpg',
      '온리유, 홀로그램, 아크릴스탠드',
    ],
    [
      '[온리 유] 이서언 캔뱃지 세트',
      '이서언',
      '뱃지',
      '온리 유',
      '2024.08',
      '30',
      'https://example.com/photo1.jpg, https://example.com/photo2.jpg',
      '온리유, 캔뱃지, 세트',
    ],
    [
      '[온리 유] 기욱 포토카드 팩',
      '기욱',
      '포토카드/지류',
      '온리 유',
      '2024.08',
      '20',
      'https://example.com/card.jpg',
      '온리유, 포카, 지류',
    ],
    [
      '[심연의 메아리] 진운 냥냥 인형 키링',
      '진운',
      '인형',
      '심연의 메아리',
      '2024.11',
      '구매 특전',
      'https://example.com/plush1.jpg',
      '심연의메아리, 냥냥, 특전',
    ],
    [
      '[서약] 하우주 롤온 향수',
      '하우주',
      '향수',
      '서약',
      '2024.12',
      '89',
      'https://example.com/perfume.jpg',
      '서약, 롤온향수, 코스메틱',
    ],
  ];

  // Include UTF-8 BOM (\uFEFF) so Excel for Windows does not corrupt Korean text
  const bom = '\uFEFF';
  const csvContent =
    bom +
    [
      headers.join(','),
      ...sampleRows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')),
    ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = '러브앤딥스페이스_굿즈_일괄등록_템플릿.csv';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Export Goods to JSON file
 */
export function exportGoodsToJsonFile(goods: any[]) {
  const json = JSON.stringify(goods, null, 2);
  const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `러브앤딥스페이스_굿즈아카이브_전체데이터_${new Date().toISOString().slice(0, 10)}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Export Goods to Excel/CSV spreadsheet format with UTF-8 BOM
 */
export function exportGoodsToCsvFile(goods: any[]) {
  const headers = [
    '한국어굿즈명',
    '중국어상품명',
    '캐릭터',
    '카테고리',
    '시리즈',
    '발매일',
    '가격(위안/특전)',
    '이미지링크',
    '태그',
    '공식스토어링크',
  ];

  const charMap: Record<string, string> = {
    xavier: '심성훈',
    zayne: '이서언',
    rafayel: '기욱',
    sylus: '진운',
    caleb: '하우주',
    all: '공통/단체',
  };

  const catMap: Record<string, string> = {
    acrylic: '아크릴',
    badge: '캔뱃지',
    card: '포토카드/지류',
    keyring: '키링/스트랩',
    plush: '인형/봉제',
    figure: '피규어',
    jewelry: '주얼리',
    fragrance: '향수',
    stationery: '도서/음반',
    lifestyle: '생활/잡화',
    other: '기타',
  };

  const rows = goods.map((g) => [
    g.name || '',
    g.nameZh || '',
    charMap[g.characterId] || g.characterId || '',
    catMap[g.category] || g.category || '',
    g.series || '공식 컬렉션',
    g.releaseDate || '',
    g.priceCny !== undefined ? String(g.priceCny) : '',
    (g.images && g.images.length > 0 ? g.images.join(', ') : g.imageUrl) || '',
    Array.isArray(g.tags) ? g.tags.join(', ') : '',
    g.externalUrl || '',
  ]);

  const bom = '\uFEFF';
  const csvContent =
    bom +
    [
      headers.join(','),
      ...rows.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')),
    ].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `러브앤딥스페이스_굿즈아카이브_스프레드시트_${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}


