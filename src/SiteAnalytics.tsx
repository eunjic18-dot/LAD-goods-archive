import React, { useEffect } from 'react';
import { Analytics } from '@vercel/analytics/react';

declare global {
  interface Window {
    dataLayer: unknown[];
    gtag?: (...args: unknown[]) => void;
    __ladsGaInitializedId?: string;
  }
}

/**
 * Vercel Analytics & Google Analytics 4 (GA4) 통합 추적 모듈
 * - 앱 화면/기능(src/components/*, src/App.tsx 등)을 수정하더라도 이 파일과 src/main.tsx만 유지하면 측정이 끊기지 않습니다.
 * - GA4 측정 ID는 Vercel 대시보드 Environment Variables의 VITE_GA_MEASUREMENT_ID 에 입력해 주세요.
 */
export const SiteAnalytics: React.FC = () => {
  const measurementId = (import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim();

  useEffect(() => {
    if (!measurementId || !measurementId.startsWith('G-')) return;
    if (window.__ladsGaInitializedId === measurementId) return;

    window.__ladsGaInitializedId = measurementId;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };

    const scriptId = 'ga4-gtag-script';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
      document.head.appendChild(script);
    }

    window.gtag('js', new Date());
    window.gtag('config', measurementId, {
      page_title: document.title,
      page_path: window.location.pathname,
    });
  }, [measurementId]);

  return <Analytics />;
};
