import React, { useEffect, useRef } from 'react';

interface AdBannerProps {
  slotId?: string;
  format?: 'leaderboard' | 'rectangle' | 'horizontal' | 'fluid';
  className?: string;
  adClient?: string;
  fallbackText?: string;
}

export const AdBanner: React.FC<AdBannerProps> = ({
  slotId = '1234567890',
  format = 'horizontal',
  className = '',
  adClient = 'ca-pub-XXXXXXXXXXXXXXXX',
  fallbackText,
}) => {
  const adRef = useRef<HTMLModElement | null>(null);

  useEffect(() => {
    try {
      // Check if adsbygoogle is available and initialize if live
      if (typeof window !== 'undefined' && (window as any).adsbygoogle && adRef.current) {
        ((window as any).adsbygoogle = (window as any).adsbygoogle || []).push({});
      }
    } catch (e) {
      console.debug('AdSense init notice:', e);
    }
  }, [slotId]);

  const isTestPlaceholder = adClient.includes('XXXXXXXXXXXXXXXX');

  return (
    <div
      className={`w-full my-4 flex flex-col items-center justify-center overflow-hidden ${className}`}
      aria-label="Advertisement"
    >
      <div className="text-[10px] font-semibold text-slate-400 tracking-wider uppercase mb-1 flex items-center gap-1">
        <span>Advertisement</span>
        <span className="w-1 h-1 rounded-full bg-slate-300"></span>
        <span className="text-[9px] text-slate-400">Google AdSense</span>
      </div>

      {isTestPlaceholder ? (
        <div
          className={`w-full border border-dashed border-slate-300 rounded-xl bg-slate-50/70 p-3 sm:p-4 text-center flex flex-col items-center justify-center transition-colors hover:bg-slate-100/60 ${
            format === 'leaderboard'
              ? 'min-h-[90px] max-w-[728px]'
              : format === 'rectangle'
              ? 'min-h-[140px] max-w-[336px]'
              : 'min-h-[75px] max-w-4xl'
          }`}
        >
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse"></span>
            <span>AdSense Placement Slot {slotId ? `(#${slotId})` : ''}</span>
          </div>
          <p className="text-[11px] text-slate-500 mt-1 max-w-md">
            {fallbackText ||
              'Replace ca-pub-XXXXXXXXXXXXXXXX in index.html and AdBanner slot with your approved Google AdSense ID.'}
          </p>
        </div>
      ) : (
        <div className="w-full flex justify-center">
          <ins
            ref={adRef}
            className="adsbygoogle"
            style={{ display: 'block', textAlign: 'center' }}
            data-ad-client={adClient}
            data-ad-slot={slotId}
            data-ad-format={format === 'fluid' ? 'fluid' : 'auto'}
            data-full-width-responsive="true"
          />
        </div>
      )}
    </div>
  );
};
