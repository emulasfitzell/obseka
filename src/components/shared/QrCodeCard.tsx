import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Copy, Check, QrCode } from 'lucide-react';
import { usePlatform } from '../../context/PlatformContext';

interface QrCodeCardProps {
  value: string;
  label: string;
  accessCode: string;
}

export const QrCodeCard: React.FC<QrCodeCardProps> = ({ value, label, accessCode }) => {
  const { locale } = usePlatform();
  const fr = locale === 'fr';
  const [svgMarkup, setSvgMarkup] = useState<string>('');
  const [copied, setCopied] = useState(false);

  const fullUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}/${value.replace(/^\//, '')}`
      : value;

  useEffect(() => {
    let active = true;
    QRCode.toString(fullUrl, {
      type: 'svg',
      margin: 1,
      width: 148,
      color: {
        dark: '#18181B',
        light: '#FFFFFF',
      },
    })
      .then((svg) => {
        if (active) setSvgMarkup(svg);
      })
      .catch(() => {
        if (active) setSvgMarkup('');
      });
    return () => {
      active = false;
    };
  }, [fullUrl]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(fullUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
    }
  };

  return (
    <div className="rounded-xl border border-[#E5E0D8] bg-white p-4 flex flex-col sm:flex-row items-center gap-4">
      <div className="w-36 h-36 rounded-lg border border-[#E5E0D8] bg-white flex items-center justify-center p-2 shrink-0">
        {svgMarkup ? (
          <div
            className="w-full h-full [&>svg]:w-full [&>svg]:h-full"
            aria-label={fr ? `QR code pour ${label}` : `QR code for ${label}`}
            dangerouslySetInnerHTML={{ __html: svgMarkup }}
          />
        ) : (
          <QrCode className="w-12 h-12 text-stone-400" />
        )}
      </div>
      <div className="min-w-0 flex-1 space-y-2 text-center sm:text-left">
        <p className="text-xs font-medium text-stone-500">
          {fr ? 'Partage contrôlé du livre d’or' : 'Controlled Guest Book Share'}
        </p>
        <p className="text-sm font-semibold text-stone-900">{label}</p>
        <p className="font-mono text-xs text-stone-600 tabular-nums">
          {fr ? 'Code' : 'Code'} : <strong className="text-stone-900">{accessCode}</strong>
          <span className="block text-[11px] text-stone-500 truncate mt-0.5">{value}</span>
        </p>
        <button
          type="button"
          onClick={copyLink}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-xs font-medium text-stone-800 hover:bg-stone-100 transition-colors min-h-[40px]"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-700" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? (fr ? 'Lien copié' : 'Link Copied') : (fr ? 'Copier le lien de partage' : 'Copy Share Link')}</span>
        </button>
      </div>
    </div>
  );
};
