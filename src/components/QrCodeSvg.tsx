import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface QrCodeSvgProps {
  value: string;
  size?: number;
  className?: string;
  label?: string;
}

export const QrCodeSvg: React.FC<QrCodeSvgProps> = ({
  value,
  size = 132,
  className = '',
  label = 'QR Code',
}) => {
  const [dataUrl, setDataUrl] = useState<string>('');

  useEffect(() => {
    let cancelled = false;
    QRCode.toDataURL(value, {
      margin: 1,
      width: size * 2,
      color: {
        dark: '#201A22',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (!cancelled) setDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setDataUrl('');
      });
    return () => {
      cancelled = true;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        style={{ width: size, height: size }}
        className={`rounded-xl bg-white/90 animate-pulse ${className}`}
        aria-label={label}
      />
    );
  }

  return (
    <div
      style={{ width: size, height: size }}
      className={`rounded-xl bg-white p-2 shadow-sm overflow-hidden ${className}`}
    >
      <img
        src={dataUrl}
        alt={label}
        width={size}
        height={size}
        className="w-full h-full object-contain"
        decoding="async"
      />
    </div>
  );
};
