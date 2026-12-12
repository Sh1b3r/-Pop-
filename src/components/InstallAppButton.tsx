import React, { useEffect, useState } from 'react';
import { Download, Check, X, Smartphone } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

let cachedPrompt: BeforeInstallPromptEvent | null = null;
const promptListeners = new Set<() => void>();

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    cachedPrompt = e as BeforeInstallPromptEvent;
    promptListeners.forEach((fn) => fn());
  });
}

interface InstallAppButtonProps {
  variant?: 'icon' | 'button';
}

export const InstallAppButton: React.FC<InstallAppButtonProps> = ({ variant = 'button' }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(cachedPrompt);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [bannerDismissed, setBannerDismissed] = useState(() => {
    try {
      return sessionStorage.getItem('pop_pwa_banner_dismissed') === '1';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const checkStandalone = () => {
      const standalone =
        window.matchMedia('(display-mode: standalone)').matches ||
        Boolean((window.navigator as { standalone?: boolean }).standalone);
      setIsInstalled(standalone);
    };
    checkStandalone();

    const syncPrompt = () => setDeferredPrompt(cachedPrompt);
    promptListeners.add(syncPrompt);

    const onInstalled = () => {
      cachedPrompt = null;
      setDeferredPrompt(null);
      setIsInstalled(true);
      setIsDialogOpen(false);
    };
    window.addEventListener('appinstalled', onInstalled);

    return () => {
      promptListeners.delete(syncPrompt);
      window.removeEventListener('appinstalled', onInstalled);
    };
  }, []);

  const isIos =
    typeof navigator !== 'undefined' &&
    /iphone|ipad|ipod/i.test(navigator.userAgent);

  const handleInstallClick = async () => {
    if (isInstalled) return;
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        const choice = await deferredPrompt.userChoice;
        if (choice?.outcome === 'accepted') {
          cachedPrompt = null;
          setDeferredPrompt(null);
          setIsInstalled(true);
        }
      } catch {
        setIsDialogOpen(true);
      }
      return;
    }
    setIsDialogOpen(true);
  };

  return (
    <>
      {variant === 'icon' ? (
        <button
          type="button"
          onClick={handleInstallClick}
          className="glass-icon-btn"
          title={isInstalled ? 'Додаток встановлено' : 'Встановити додаток'}
          aria-label={isInstalled ? 'Додаток встановлено' : 'Встановити додаток'}
        >
          {isInstalled ? (
            <Check className="w-4 h-4 text-[#FF6B00]" />
          ) : (
            <Download className="w-4 h-4" />
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={handleInstallClick}
          disabled={isInstalled}
          className="btn-secondary text-xs py-2 px-3.5"
        >
          {isInstalled ? (
            <>
              <Check className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span>Встановлено</span>
            </>
          ) : (
            <>
              <Download className="w-3.5 h-3.5 text-[#FF6B00]" />
              <span>Встановити додаток</span>
            </>
          )}
        </button>
      )}

      {variant === 'icon' && deferredPrompt && !isInstalled && !bannerDismissed && (
        <div
          className="fixed bottom-20 sm:bottom-6 left-4 z-50 glass-panel px-4 py-3 flex items-center gap-3 max-w-xs"
          style={{ color: 'var(--text-primary)' }}
          role="region"
          aria-label="Встановлення додатку"
        >
          <img src="/pop-logo.webp" alt="POP! Shop" className="w-8 h-8 object-contain shrink-0" />
          <div className="min-w-0 flex-1">
            <div className="text-xs font-extrabold leading-tight">Встановити POP! Shop</div>
            <div className="text-[11px] text-[var(--text-secondary)]">Швидкий доступ як додаток</div>
          </div>
          <button
            type="button"
            onClick={handleInstallClick}
            className="btn-accent text-[11px] py-1.5 px-3 shrink-0"
          >
            Встановити
          </button>
          <button
            type="button"
            onClick={() => {
              setBannerDismissed(true);
              try {
                sessionStorage.setItem('pop_pwa_banner_dismissed', '1');
              } catch {}
            }}
            className="p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)]"
            aria-label="Закрити"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {isDialogOpen && (
        <div className="modal-overlay" onClick={() => setIsDialogOpen(false)}>
          <div
            className="glass-modal w-full max-w-sm p-6 relative"
            style={{ color: 'var(--text-primary)' }}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="pwa-install-title"
          >
            <button
              type="button"
              onClick={() => setIsDialogOpen(false)}
              className="glass-icon-btn absolute top-4 right-4"
              aria-label="Закрити"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4">
              <div className="w-11 h-11 rounded-2xl bg-[#FF6B00]/15 border border-[#FF6B00]/30 text-[#FF6B00] flex items-center justify-center shrink-0">
                <Smartphone className="w-5 h-5" />
              </div>
              <div>
                <h3 id="pwa-install-title" className="text-base font-black leading-tight">
                  Встановлення POP! Shop
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">
                  Швидкий запуск з головного екрана
                </p>
              </div>
            </div>

            <p className="text-xs leading-relaxed text-[var(--text-secondary)] mb-5">
              {isIos
                ? 'Щоб встановити на iPhone або iPad: натисніть кнопку «Поділитися» внизу Safari та оберіть «На екран Додому».'
                : 'Натисніть іконку встановлення в адресному рядку браузера або відкрийте меню (⋮) та оберіть «Встановити додаток».'}
            </p>

            <button
              type="button"
              onClick={() => setIsDialogOpen(false)}
              className="btn-accent w-full py-2.5 text-xs"
            >
              Зрозуміло
            </button>
          </div>
        </div>
      )}
    </>
  );
};
