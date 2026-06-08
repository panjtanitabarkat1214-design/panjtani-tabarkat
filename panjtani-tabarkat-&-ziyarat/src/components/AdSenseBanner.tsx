import React, { useEffect, useRef } from 'react';
import { ThemeConfig } from '../types';

interface AdSenseBannerProps {
  theme: ThemeConfig;
}

export const AdSenseBanner: React.FC<AdSenseBannerProps> = ({ theme }) => {
  const containerRef = useRef<HTMLDivElement>(null);

  // If the admin drops in script fragments, we make sure they execute by dynamically generating the scripts in the DOM.
  useEffect(() => {
    if (!theme.googleAdSenseCode || !containerRef.current) return;

    // Extract any script content and execute it if necessary
    const parser = new DOMParser();
    const doc = parser.parseFromString(theme.googleAdSenseCode, 'text/html');
    const scripts = Array.from(doc.querySelectorAll('script'));

    if (scripts.length > 0) {
      // Clear container and append elements
      containerRef.current.innerHTML = '';
      
      // Copy non-script nodes
      Array.from(doc.body.childNodes).forEach((node) => {
        if (node.nodeName !== 'SCRIPT') {
          containerRef.current?.appendChild(node.cloneNode(true));
        }
      });

      // Execute scripts by creating new script elements
      scripts.forEach((oldScript) => {
        const newScript = document.createElement('script');
        Array.from(oldScript.attributes).forEach((attr) => {
          newScript.setAttribute(attr.name, attr.value);
        });
        if (oldScript.innerHTML) {
          newScript.innerHTML = oldScript.innerHTML;
        }
        containerRef.current?.appendChild(newScript);
      });
    }
  }, [theme.googleAdSenseCode]);

  const hasCode = !!theme.googleAdSenseCode && theme.googleAdSenseCode.trim().length > 0;

  return (
    <section className="w-full py-12 bg-gray-50 border-y border-gray-100" id="adsense-section">
      <div className="max-w-7xl mx-auto px-4 md:px-12 flex justify-center">
        {hasCode ? (
          <div 
            ref={containerRef}
            className="w-full max-w-[970px] min-h-[90px] flex items-center justify-center overflow-hidden"
            dangerouslySetInnerHTML={{ __html: theme.googleAdSenseCode }}
          />
        ) : (
          <div className="w-full max-w-[970px] min-h-[90px] bg-amber-50/40 rounded-xl border border-dashed border-amber-200 flex flex-col sm:flex-row items-center justify-between px-6 py-4 gap-4 shadow-3xs overflow-hidden">
            <div className="flex items-center gap-3">
              <span className="text-[10px] uppercase font-bold tracking-widest bg-amber-100 text-amber-800 px-2.5 py-1 rounded">
                Sponsor Ad
              </span>
              <div className="text-left">
                <h4 className="text-sm font-bold text-gray-800 tracking-tight">Authentic Karbala Shifa soil, blessed rings & more</h4>
                <p className="text-xs text-gray-500">Shipped globally with custom certificates of authentication</p>
              </div>
            </div>
            <a
              href="https://wa.me/923165512143"
              target="_blank"
              rel="noreferrer"
              className="text-xs font-bold text-amber-900 bg-amber-200/60 hover:bg-amber-200 px-4 py-2 rounded-lg transition-colors border border-amber-300 flex-shrink-0"
            >
              Inquire Wholesale
            </a>
          </div>
        )}
      </div>
    </section>
  );
};
