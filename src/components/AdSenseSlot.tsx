import React, { useEffect, useState } from 'react';

interface AdSenseSlotProps {
  format?: 'horizontal' | 'rectangle' | 'fluid';
  slotId?: string;
  className?: string;
}

export function AdSenseSlot({ format = 'horizontal', slotId, className = '' }: AdSenseSlotProps) {
  const [publisherId, setPublisherId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const savedPub = localStorage.getItem('adsense_pub_id');
      if (savedPub && savedPub.startsWith('ca-pub-')) {
        setPublisherId(savedPub);
      }
    } catch {
      // Ignore
    }
  }, []);

  useEffect(() => {
    if (publisherId) {
      try {
        const win = window as unknown as { adsbygoogle?: unknown[] };
        win.adsbygoogle = win.adsbygoogle || [];
        win.adsbygoogle.push({});
      } catch {
        // Ads might be blocked or script loading
      }
    }
  }, [publisherId]);

  return (
    <aside
      aria-label="스폰서 광고 영역"
      className={`relative w-full rounded-2xl border border-dashed border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 overflow-hidden flex flex-col items-center justify-center p-3 text-center my-4 ${className}`}
    >
      <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 dark:text-slate-500 mb-1">
        광고 / ADVERTISEMENT
      </span>

      {publisherId ? (
        <ins
          className="adsbygoogle"
          style={{ display: 'block' }}
          data-ad-client={publisherId}
          data-ad-slot={slotId || '1234567890'}
          data-ad-format={format === 'horizontal' ? 'horizontal' : format === 'rectangle' ? 'rectangle' : 'auto'}
          data-full-width-responsive="true"
        />
      ) : (
        <div className="py-4 text-xs text-slate-400 dark:text-slate-500 flex flex-col items-center gap-1">
          <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
            Google AdSense 반응형 광고 영역 ({format === 'horizontal' ? '728×90 / 반응형 배너' : '300×250 사각 배너'})
          </span>
          <span className="text-[10px] text-slate-400">
            [구글 서치콘솔 & 애드센스 설정]에서 본인의 ca-pub- ID를 등록하면 실제 광고가 송출됩니다.
          </span>
        </div>
      )}
    </aside>
  );
}
