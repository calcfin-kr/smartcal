import { useState, useEffect } from 'react';
import { X, Search, DollarSign, Check, ExternalLink, FileCode } from 'lucide-react';
import { soundEngine } from '../utils/audioFeedback';

interface SeoSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function SeoSettingsModal({ isOpen, onClose }: SeoSettingsModalProps) {
  const [gscCode, setGscCode] = useState<string>('');
  const [adSensePubId, setAdSensePubId] = useState<string>('');
  const [adSenseSlotId, setAdSenseSlotId] = useState<string>('');
  const [customDomain, setCustomDomain] = useState<string>('');
  const [savedNotice, setSavedNotice] = useState<boolean>(false);

  // Current deployed URL
  const currentAppUrl = typeof window !== 'undefined' ? window.location.origin : 'https://ais-pre-d2dlcpvbpy5zg4nnptd3vw-423911175142.asia-northeast1.run.app';

  useEffect(() => {
    try {
      const savedGsc = localStorage.getItem('gsc_verification_code') || '';
      const savedPub = localStorage.getItem('adsense_pub_id') || '';
      const savedSlot = localStorage.getItem('adsense_slot_id') || '';
      const savedDomain = localStorage.getItem('custom_domain') || '';
      setGscCode(savedGsc);
      setAdSensePubId(savedPub);
      setAdSenseSlotId(savedSlot);
      setCustomDomain(savedDomain);

      // Check existing meta
      const gscMeta = document.getElementById('meta-gsc') as HTMLMetaElement | null;
      if (gscMeta && savedGsc) gscMeta.content = savedGsc;

      const adsMeta = document.getElementById('meta-adsense') as HTMLMetaElement | null;
      if (adsMeta && savedPub) adsMeta.content = savedPub;
    } catch {
      // Ignore
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    soundEngine.playClick('toggle');
    try {
      localStorage.setItem('gsc_verification_code', gscCode.trim());
      localStorage.setItem('adsense_pub_id', adSensePubId.trim());
      localStorage.setItem('adsense_slot_id', adSenseSlotId.trim());
      localStorage.setItem('custom_domain', customDomain.trim());

      // Update in DOM Head
      const gscMeta = document.getElementById('meta-gsc') as HTMLMetaElement | null;
      if (gscMeta) gscMeta.content = gscCode.trim() || 'YOUR_GOOGLE_SEARCH_CONSOLE_CODE';

      const adsMeta = document.getElementById('meta-adsense') as HTMLMetaElement | null;
      if (adsMeta) adsMeta.content = adSensePubId.trim() || 'ca-pub-0000000000000000';

      setSavedNotice(true);
      setTimeout(() => {
        setSavedNotice(false);
        onClose();
      }, 1500);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-fadeIn">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950 flex items-center justify-center text-blue-600 dark:text-blue-400">
              <Search className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white">구글 서치콘솔 & 애드센스 설정</h2>
              <p className="text-[11px] text-slate-500">Google Search Console 및 Google AdSense 연동 관리</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          {/* Domain Section */}
          <div className="p-4 bg-blue-50/60 dark:bg-blue-950/40 rounded-2xl border border-blue-200 dark:border-blue-900/60 space-y-2.5">
            <div className="flex items-center justify-between font-semibold text-blue-950 dark:text-blue-200">
              <span className="flex items-center gap-1.5">
                <ExternalLink className="w-3.5 h-3.5 text-blue-600" />
                현재 배포 도메인 (기본 제공)
              </span>
              <span className="text-[10px] bg-blue-100 dark:bg-blue-900/80 px-2 py-0.5 rounded-full text-blue-800 dark:text-blue-200 font-mono">
                무료 SSL 자동 적용
              </span>
            </div>

            <div className="flex items-center gap-2 bg-white dark:bg-slate-800 p-2 rounded-xl border border-blue-200 dark:border-blue-900/40">
              <span className="font-mono text-xs text-slate-800 dark:text-slate-200 truncate flex-1 select-all">
                {currentAppUrl}
              </span>
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(currentAppUrl);
                  soundEngine.playClick('toggle');
                }}
                className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white text-[11px] font-medium rounded-lg shrink-0"
              >
                URL 복사
              </button>
            </div>

            <p className="text-[11px] text-blue-900/80 dark:text-blue-300 leading-relaxed">
              👉 <strong>구글 서치콘솔</strong> 등록 시 위 URL을 &apos;URL 접두사&apos; 방식에 입력하시면 즉시 인증 및 색인이 가능합니다.
            </p>

            <div className="pt-2 border-t border-blue-200/60 dark:border-blue-900/40">
              <label className="text-[11px] text-slate-600 dark:text-slate-400 block mb-1">
                개인 소유 커스텀 도메인 (선택 사항, 예: https://mycalculator.com)
              </label>
              <input
                type="url"
                value={customDomain}
                onChange={(e) => setCustomDomain(e.target.value)}
                placeholder="https://내도메인.com"
                className="w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl font-mono text-xs text-slate-900 dark:text-white"
              />
              <span className="text-[10px] text-slate-400 block mt-1">
                * 가비아, 후이즈, 네임칩 등에서 구입한 도메인을 연결하신 경우 여기에 입력하세요.
              </span>
            </div>
          </div>

          {/* GSC Verification Section */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/80 space-y-2">
            <div className="flex items-center justify-between font-semibold text-slate-800 dark:text-slate-200">
              <span className="flex items-center gap-1.5">
                <Search className="w-3.5 h-3.5 text-blue-600" />
                구글 서치콘솔 (Search Console) 소유권 확인
              </span>
              <a
                href="https://search.google.com/search-console"
                target="_blank"
                rel="noreferrer"
                className="text-blue-600 hover:underline flex items-center gap-1 text-[11px]"
              >
                콘솔 바로가기 <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-[11px]">
              구글 서치콘솔 등록 시 제공되는 HTML 태그의 <code>content=&quot;...&quot;</code> 값을 입력하세요.
            </p>
            <input
              type="text"
              value={gscCode}
              onChange={(e) => setGscCode(e.target.value)}
              placeholder="예: dX_EXAMPLE_VERIFICATION_CODE_12345"
              className="w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl font-mono text-xs text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* AdSense Section */}
          <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/80 space-y-2">
            <div className="flex items-center justify-between font-semibold text-slate-800 dark:text-slate-200">
              <span className="flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-emerald-600" />
                구글 애드센스 (Google AdSense) 게시자 정보
              </span>
              <a
                href="https://www.google.com/adsense"
                target="_blank"
                rel="noreferrer"
                className="text-emerald-600 hover:underline flex items-center gap-1 text-[11px]"
              >
                애드센스 바로가기 <ExternalLink className="w-3 h-3" />
              </a>
            </div>
            <p className="text-slate-500 dark:text-slate-400 text-[11px]">
              승인받은 자신의 애드센스 게시자 ID(Publisher ID)를 입력하면 사이트 광고 코드가 활성화됩니다.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">게시자 ID (Client ID)</label>
                <input
                  type="text"
                  value={adSensePubId}
                  onChange={(e) => setAdSensePubId(e.target.value)}
                  placeholder="ca-pub-0000000000000000"
                  className="w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl font-mono text-xs text-slate-900 dark:text-white"
                />
              </div>
              <div>
                <label className="text-[11px] text-slate-400 block mb-1">광고 단위 슬롯 ID (선택)</label>
                <input
                  type="text"
                  value={adSenseSlotId}
                  onChange={(e) => setAdSenseSlotId(e.target.value)}
                  placeholder="예: 9876543210"
                  className="w-full px-3 py-2 bg-white dark:bg-slate-700 border border-slate-200 dark:border-slate-600 rounded-xl font-mono text-xs text-slate-900 dark:text-white"
                />
              </div>
            </div>
          </div>

          {/* Quick link to verification files */}
          <div className="p-3 bg-slate-100/60 dark:bg-slate-800/40 rounded-xl border border-slate-200/60 dark:border-slate-700/60 space-y-1.5">
            <span className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-1">
              <FileCode className="w-3.5 h-3.5 text-blue-500" />
              생성된 검색엔진 & 애드센스 정적 파일
            </span>
            <div className="flex items-center gap-3 text-[11px]">
              <a href="/robots.txt" target="_blank" className="text-blue-600 dark:text-blue-400 hover:underline">
                /robots.txt 확인
              </a>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <a href="/sitemap.xml" target="_blank" className="text-blue-600 dark:text-blue-400 hover:underline">
                /sitemap.xml 확인
              </a>
              <span aria-hidden="true" className="text-slate-300">·</span>
              <a href="/ads.txt" target="_blank" className="text-blue-600 dark:text-blue-400 hover:underline">
                /ads.txt 확인
              </a>
            </div>
          </div>
        </div>

        {/* Action Button */}
        <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
          <button
            onClick={onClose}
            className="flex-1 py-2.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 font-medium text-xs rounded-xl transition-colors"
          >
            취소
          </button>
          <button
            onClick={handleSave}
            className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-xs rounded-xl transition-colors flex items-center justify-center gap-1.5 shadow-sm"
          >
            {savedNotice ? (
              <>
                <Check className="w-4 h-4 text-white" />
                저장 완료!
              </>
            ) : (
              '설정 저장 및 적용'
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
