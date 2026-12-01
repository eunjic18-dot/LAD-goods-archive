import React from 'react';
import { useGoodsStorage } from '../context/GoodsStorageContext';
import { Language } from '../types/goods';
import { t } from '../utils/i18n';
import { X, ShieldAlert, HeartHandshake, Sparkles, CheckCircle2 } from 'lucide-react';

interface RulesModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface RuleItem {
  icon: React.ReactNode;
  title: Record<Language, string>;
  desc: Record<Language, string>;
  highlight?: Record<Language, string>;
}

const RULES: RuleItem[] = [
  {
    icon: <ShieldAlert className="w-5 h-5 text-amber-500 flex-shrink-0" />,
    title: {
      ko: '1. 데이터 보존을 위한 계정 로그인 권장',
      en: '1. Sign In Strongly Recommended for Data Safety',
      ja: '1. データ保存のためログインのご利用を推奨',
      zh: '1. 为保存数据建议务必登录使用',
    },
    desc: {
      ko: '게스트 모드로 이용 시 브라우저 캐시가 삭제되면 소장 내역이 초기화될 수 있습니다. 소중한 기록을 안전하게 영구 보존하려면 Google 또는 일반 계정으로 로그인해 주세요.',
      en: 'Guest data is stored in local browser memory and may be lost if browser cache is cleared. To permanently protect your collection, please sign in with Google or an archive account.',
      ja: 'ゲストモードの場合、ブラウザのキャッシュ削除等で所持データがリセットされる可能性があります。大切な記録を安全に保存するために、Googleまたはアーカイブアカウントでのログインを推奨します。',
      zh: '访客模式下清理浏览器缓存可能导致记录丢失。为永久安全保存数据，建议使用 Google 或账号登录。',
    },
    highlight: {
      ko: '로그인해 두시면 PC, 태블릿, 스마트폰 어디서든 동일하게 소장품과 위시리스트가 연동됩니다.',
      en: 'Signing in keeps your private collection safely synced across all your devices.',
      ja: 'ログインしておけば、PC・タブレット・スマホのどこからでも同じ記録を呼び出せます。',
      zh: '登录后在电脑、平板、手机等任意设备上均可无缝同步您的收藏与心愿单。',
    },
  },
  {
    icon: <HeartHandshake className="w-5 h-5 text-rose-500 flex-shrink-0" />,
    title: {
      ko: '2. 소장품 체크 & 위시리스트 예산 관리',
      en: '2. Collection Tracking & Wish Budget',
      ja: '2. 所持グッズチェック ＆ 予算管理',
      zh: '2. 收集打卡与心愿预算管理',
    },
    desc: {
      ko: '굿즈별로 소장 완료 여부와 위시리스트를 체크할 수 있습니다. 상세 정보 창에서 보유 수량, 구매처, 개인 메모를 기록하고 상단 통계에서 캐릭터별 소장 현황과 총 위시 예산을 확인해 보세요.',
      en: 'Track your owned items and wishlist for each goods. Record quantities, purchase channels, and notes in the item details, and view your collection progress and budget in Stats.',
      ja: 'グッズごとに所持状況やウィッシュリストをチェックできます。詳細画面で所持数・購入先・個人メモを記録し、上部の統計画面でキャラクター別所持状況や予定予算を確認できます。',
      zh: '可按周边逐一标记拥有与心愿状态。在详情页记录拥有数量、购买渠道与备忘笔记，并在顶部统计页面查看各角色收集进度与心愿单总预算。',
    },
  },
  {
    icon: <Sparkles className="w-5 h-5 text-purple-500 flex-shrink-0" />,
    title: {
      ko: '3. 비공식 팬메이드 아카이브 안내',
      en: '3. Unofficial Fan Archive Disclaimer',
      ja: '3. 非公式ファンアーカイブについて',
      zh: '3. 非官方同好档案库说明',
    },
    desc: {
      ko: '본 사이트는 러브앤딥스페이스 헌터님들의 굿즈 소장 정리를 돕기 위해 비영리로 운영되는 팬메이드 데이터베이스입니다. 모든 공식 일러스트 및 상표 저작권은 InFold Games / Papergames에 있습니다.',
      en: 'This website is a non-profit fan-made collection database designed for Love and Deepspace hunters. All official illustrations and trademarks belong to InFold Games / Papergames.',
      ja: '当サイトは『恋と深空』ハンターの皆様のグッズ整理を支援する非営利のファンメイドサイトです。公式イラストおよび商標等の著作権はすべて InFold Games / Papergames に帰属します。',
      zh: '本档案库为方便《恋与深空》猎人们整理周边收藏而制作的非盈利同好站点。所有官方插画与商标版权均归 InFold Games / 叠纸游戏 所有。',
    },
  },
];

export const RulesModal: React.FC<RulesModalProps> = ({ isOpen, onClose }) => {
  const { currentLang } = useGoodsStorage();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/45 backdrop-blur-xs overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden border border-slate-200/90 my-auto flex flex-col max-h-[88vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 pt-5 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-purple-600 shadow-xs flex-shrink-0" />
            <h2 className="text-base font-bold text-slate-900 tracking-tight">
              {t('rulesTitle', currentLang)}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer transition-colors flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content list */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-4">
          {/* Important Notice: General Login Guidance */}
          <div className="p-4 rounded-2xl bg-purple-50/70 border border-purple-200/90 space-y-2">
            <div className="flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-purple-600 text-white flex items-center justify-center text-xs font-bold flex-shrink-0">
                ★
              </span>
              <h3 className="text-xs sm:text-sm font-bold text-purple-950">
                일반 로그인 관련 안내
              </h3>
            </div>
            <p className="text-xs text-purple-900 leading-relaxed break-keep pl-7">
              일반 로그인 시 사용하시는 아이디와 비밀번호는 <strong>타인의 도용을 방지하고 내 소장 데이터를 안전하게 보호하기 위한 본 아카이브 전용 정보</strong>입니다. 분실 시 찾기 어려울 수 있으니 <strong>본인이 기억할 수 있는 아이디와 비밀번호</strong>를 입력해 주세요.
            </p>
          </div>

          {RULES.map((rule, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/70 space-y-2"
            >
              <div className="flex items-center gap-2">
                {rule.icon}
                <h3 className="text-xs sm:text-sm font-bold text-slate-900 leading-snug">
                  {rule.title[currentLang]}
                </h3>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed break-keep pl-7">
                {rule.desc[currentLang]}
              </p>
              {rule.highlight && (
                <div className="ml-7 p-2.5 rounded-xl bg-amber-50 border border-amber-200/80 text-[11px] font-semibold text-amber-900 leading-snug break-keep flex items-start gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-amber-600 flex-shrink-0 mt-0.5" />
                  <span>{rule.highlight[currentLang]}</span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-100 bg-slate-50/50 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors cursor-pointer shadow-xs"
          >
            {t('close', currentLang)}
          </button>
        </div>
      </div>
    </div>
  );
};
