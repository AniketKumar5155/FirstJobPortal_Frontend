import React, { useEffect, useRef, useState } from 'react';

type WidgetOptions = {
  sitekey: string;
  theme: 'auto';
  callback: (token: string) => void;
  'expired-callback': () => void;
  'error-callback': () => void;
};

type TurnstileApi = {
  render: (container: HTMLElement, options: WidgetOptions) => string;
  remove: (widgetId: string) => void;
  reset: (widgetId: string) => void;
};

declare global {
  interface Window { turnstile?: TurnstileApi }
}

const SCRIPT_ID = 'cloudflare-turnstile-script';
const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

const loadTurnstile = () => new Promise<void>((resolve, reject) => {
  if (window.turnstile) { resolve(); return; }
  let script = document.getElementById(SCRIPT_ID) as HTMLScriptElement | null;
  if (!script) {
    script = document.createElement('script');
    script.id = SCRIPT_ID;
    script.src = SCRIPT_URL;
    script.async = true;
    script.defer = true;
  }
  const handleLoad = () => window.turnstile ? resolve() : reject(new Error('Verification widget did not load'));
  const handleError = () => reject(new Error('Verification widget could not load'));
  script.addEventListener('load', handleLoad, { once: true });
  script.addEventListener('error', handleError, { once: true });
  if (!script.isConnected) document.head.appendChild(script);
});

export const TurnstileWidget: React.FC<{
  siteKey: string;
  onToken: (token: string) => void;
  onError: (message: string) => void;
}> = ({ siteKey, onToken, onError }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    let widgetId: string | null = null;
    setLoading(true);
    onError('');
    void loadTurnstile().then(() => {
      if (!active || !containerRef.current || !window.turnstile) return;
      widgetId = window.turnstile.render(containerRef.current, {
        sitekey: siteKey,
        theme: 'auto',
        callback: (token) => { onToken(token); onError(''); },
        'expired-callback': () => { onToken(''); onError('Verification expired. Complete the check again.'); if (widgetId) window.turnstile?.reset(widgetId); },
        'error-callback': () => { onToken(''); onError('Verification could not be completed. Reload the check and try again.'); if (widgetId) window.turnstile?.reset(widgetId); },
      });
      setLoading(false);
    }).catch(() => {
      if (active) { setLoading(false); onError('Verification could not load. Check your connection and try again.'); }
    });
    return () => {
      active = false;
      if (widgetId && window.turnstile) window.turnstile.remove(widgetId);
    };
  }, [siteKey, onToken, onError]);

  return <div className="min-h-[66px]" aria-label="Signup bot verification">
    {loading && <p className="text-xs text-slate-500">Loading bot verification…</p>}
    <div ref={containerRef} />
  </div>;
};
