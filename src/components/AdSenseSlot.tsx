import { useEffect, useState } from 'react';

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
      const metaEl = document.getElementById('meta-adsense') as HTMLMetaElement | null;
      const metaPub = metaEl?.content || '';
      const candidate = savedPub || metaPub;

      if (candidate && candidate.startsWith('ca-pub-') && candidate !== 'ca-pub-0000000000000000') {
        setPublisherId(candidate);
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

  if (!publisherId) {
    return null;
  }

  return (
    <aside
      aria-label="스폰서 광고 영역"
      className={`relative w-full rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 overflow-hidden flex flex-col items-center justify-center p-3 text-center my-4 ${className}`}
    >
      <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 dark:text-slate-500 mb-1">
        광고 / ADVERTISEMENT
      </span>

      <ins
        className="adsbygoogle"
        style={{ display: 'block' }}
        data-ad-client={publisherId}
        data-ad-slot={slotId || '1234567890'}
        data-ad-format={format === 'horizontal' ? 'horizontal' : format === 'rectangle' ? 'rectangle' : 'auto'}
        data-full-width-responsive="true"
      />
    </aside>
  );
}
