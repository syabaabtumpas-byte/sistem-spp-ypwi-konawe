import React, { useEffect, useState } from 'react';
import { Download, X, Share } from 'lucide-react';

export const InstallPrompt: React.FC = () => {
  const [deferred, setDeferred] = useState<any>(null);
  const [show, setShow] = useState(false);
  const [isIos, setIsIos] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as any).standalone === true;
    setIsStandalone(standalone);
    if (standalone) return;

    const ios = /iPad|iPhone|iPod/.test(navigator.userAgent) && !(window as any).MSStream;
    setIsIos(ios);

    const onBeforeInstall = (e: any) => {
      e.preventDefault();
      setDeferred(e);
      setShow(true);
    };
    window.addEventListener('beforeinstallprompt', onBeforeInstall);

    // Pada iOS Safari tidak ada beforeinstallprompt; tampilkan petunjuk.
    if (ios) setShow(true);

    return () => window.removeEventListener('beforeinstallprompt', onBeforeInstall);
  }, []);

  if (isStandalone || !show) return null;

  const install = async () => {
    if (!deferred) return;
    deferred.prompt();
    await deferred.userChoice;
    setDeferred(null);
    setShow(false);
  };

  return (
    <div className="fixed bottom-4 right-4 z-50 max-w-xs rounded-xl bg-emerald-600 text-white shadow-lg p-3 text-sm">
      <button
        onClick={() => setShow(false)}
        className="absolute top-1 right-1 p-1 rounded hover:bg-emerald-700"
        aria-label="Tutup"
      >
        <X size={14} />
      </button>
      <div className="flex items-start gap-2">
        <Download size={18} className="mt-0.5 shrink-0" />
        <div>
          <p className="font-semibold mb-1">Pasang aplikasi</p>
          {deferred ? (
            <>
              <p className="text-xs opacity-90 mb-2">Buka lebih cepat dari layar utama.</p>
              <button
                onClick={install}
                className="bg-white text-emerald-700 font-semibold text-xs px-3 py-1.5 rounded-lg"
              >
                Instal
              </button>
            </>
          ) : isIos ? (
            <p className="text-xs opacity-90">
              Di iPhone: tekan tombol <Share size={12} className="inline" /> Bagikan, lalu pilih
              <span className="font-semibold"> Tambahkan ke Layar Utama</span>.
            </p>
          ) : (
            <p className="text-xs opacity-90">
              Gunakan menu browser → <span className="font-semibold">Instal aplikasi</span> / Tambahkan ke Layar Utama.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
