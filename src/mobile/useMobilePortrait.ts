import { useEffect, useState } from 'react';
import { MOBILE_CONFIG } from './mobileConfig';

export interface MobilePortraitState {
  isMobilePortrait: boolean;
  viewportWidth: number;
  viewportHeight: number;
  isIosSafari: boolean;
}

function detectIosSafari(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const isIos = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const isSafari = /Safari/i.test(ua) && !/CriOS|FxiOS|EdgiOS/i.test(ua);
  return isIos && isSafari;
}

function readViewportSize(): { width: number; height: number } {
  if (typeof window === 'undefined') {
    return { width: 1920, height: 1080 };
  }
  const vv = window.visualViewport;
  const width = Math.round(vv?.width || window.innerWidth || 1920);
  const height = Math.round(vv?.height || window.innerHeight || 1080);
  return { width, height };
}

export function useMobilePortrait(): MobilePortraitState {
  const [state, setState] = useState<MobilePortraitState>(() => {
    const { width, height } = readViewportSize();
    return {
      isMobilePortrait: width <= MOBILE_CONFIG.maxPortraitWidth && height > width,
      viewportWidth: width,
      viewportHeight: height,
      isIosSafari: detectIosSafari()
    };
  });

  useEffect(() => {
    const iosSafari = detectIosSafari();

    function update() {
      const { width, height } = readViewportSize();
      const isMobilePortrait = width <= MOBILE_CONFIG.maxPortraitWidth && height > width;
      setState((prev) => {
        if (
          prev.isMobilePortrait === isMobilePortrait &&
          prev.viewportWidth === width &&
          prev.viewportHeight === height &&
          prev.isIosSafari === iosSafari
        ) {
          return prev;
        }
        return {
          isMobilePortrait,
          viewportWidth: width,
          viewportHeight: height,
          isIosSafari: iosSafari
        };
      });
    }

    update();
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    const vv = window.visualViewport;
    vv?.addEventListener('resize', update);

    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      vv?.removeEventListener('resize', update);
    };
  }, []);

  return state;
}
