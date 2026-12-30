import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Contact } from 'lucide-react';
import { Lang } from '../data/types';

interface Props {
  lang: Lang;
}

export const PORTFOLIO_URL = 'https://rahmanidouae2005-source.github.io/douae-portfolio/';
const EMAIL = 'rahmanidouae2005@gmail.com';
const LINKEDIN = 'https://www.linkedin.com/in/douae-rahmani-706a262aa/';
const POSITIONING = 'Where Finance Meets Intelligence';

/** vCard 3.0 without phone number or postal address. */
export function buildVCard(): string {
  return [
    'BEGIN:VCARD',
    'VERSION:3.0',
    'N:Rahmani;Douae;;;',
    'FN:Douae Rahmani',
    `TITLE:${POSITIONING}`,
    `EMAIL;TYPE=INTERNET:${EMAIL}`,
    `URL:${PORTFOLIO_URL}`,
    `URL:${LINKEDIN}`,
    'END:VCARD',
    '',
  ].join('\r\n');
}

function download(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 2000);
}

async function renderCardPng(): Promise<Blob> {
  const W = 1050;
  const H = 600;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas unavailable');
  try {
    await (document as Document & { fonts?: FontFaceSet }).fonts?.load('500 72px "Cormorant Garamond"');
  } catch {
    /* fallback fonts */
  }
  // Ivory background with burgundy side band and champagne hairlines
  ctx.fillStyle = '#FFFAF7';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = '#702343';
  ctx.fillRect(0, 0, 28, H);
  ctx.strokeStyle = '#D9B78C';
  ctx.lineWidth = 2;
  ctx.strokeRect(56, 36, W - 92, H - 72);

  // Monogram
  ctx.strokeStyle = '#A7436B';
  ctx.lineWidth = 2;
  ctx.strokeRect(84, 64, 72, 72);
  ctx.fillStyle = '#702343';
  ctx.font = '500 40px "Cormorant Garamond", Georgia, serif';
  ctx.textBaseline = 'middle';
  ctx.fillText('DR', 98, 102);

  ctx.fillStyle = '#291827';
  ctx.font = '500 76px "Cormorant Garamond", Georgia, serif';
  ctx.fillText('Douae Rahmani', 84, 230);
  ctx.fillStyle = '#A7436B';
  ctx.font = 'italic 500 40px "Cormorant Garamond", Georgia, serif';
  ctx.fillText(POSITIONING, 84, 292);

  ctx.strokeStyle = '#D9B78C';
  ctx.beginPath();
  ctx.moveTo(84, 330);
  ctx.lineTo(420, 330);
  ctx.stroke();

  ctx.fillStyle = '#5F3B4E';
  ctx.font = '400 26px "DM Sans", system-ui, sans-serif';
  ctx.fillText('Élève-ingénieure en Génie Financier', 84, 366);
  ctx.fillText('Actuariat & Finance', 84, 400);
  ctx.fillStyle = '#291827';
  ctx.font = '500 28px "DM Sans", system-ui, sans-serif';
  ctx.fillText(EMAIL, 84, 440);
  ctx.fillText('linkedin.com/in/douae-rahmani-706a262aa', 84, 486);
  ctx.fillStyle = '#702343';
  ctx.font = '400 22px "DM Sans", system-ui, sans-serif';
  ctx.fillText('Portfolio · scannez le QR code', 84, 530);

  const qr = document.createElement('canvas');
  await QRCode.toCanvas(qr, PORTFOLIO_URL, {
    width: 250,
    margin: 1,
    color: { dark: '#702343', light: '#FFFAF7' },
  });
  ctx.drawImage(qr, W - 340, 190, 250, 250);

  return new Promise<Blob>((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('PNG export failed'))), 'image/png')
  );
}

/**
 * v14.0.0 — Downloadable business card generated client-side (PNG + vCard), no phone or address.
 */
export const BusinessCardDownload: React.FC<Props> = ({ lang }) => {
  const fr = lang === 'fr';
  const [qrSvg, setQrSvg] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    let alive = true;
    QRCode.toString(PORTFOLIO_URL, { type: 'svg', margin: 1, color: { dark: '#702343', light: '#FFFAF7' } })
      .then((s) => alive && setQrSvg(s))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const onPng = async () => {
    try {
      const blob = await renderCardPng();
      download(blob, 'Carte_Visite_Douae_Rahmani.png');
      setStatus(fr ? 'Carte PNG téléchargée.' : 'PNG card downloaded.');
    } catch {
      setStatus(fr ? 'Le téléchargement PNG a échoué.' : 'PNG download failed.');
    }
  };

  const onVcf = () => {
    download(new Blob([buildVCard()], { type: 'text/vcard;charset=utf-8' }), 'Douae_Rahmani.vcf');
    setStatus(fr ? 'Fiche contact vCard téléchargée.' : 'vCard downloaded.');
  };

  return (
    <section
      aria-labelledby="business-card-heading"
      className="bento-card p-6 sm:p-8"
      data-testid="business-card"
    >
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
        <div className="md:col-span-8">
          <p className="text-xs font-mono" style={{ color: 'var(--lux-primary)' }}>
            {fr ? 'CARTE DE VISITE' : 'BUSINESS CARD'}
          </p>
          <h3 id="business-card-heading" className="font-display text-2xl sm:text-3xl font-medium mt-1" style={{ color: 'var(--lux-ink)' }}>
            {fr ? 'Emportez ma carte de visite' : 'Take my business card with you'}
          </h3>
          <div className="dr-bcard mt-4" aria-hidden="true">
            <div>
              <p className="font-display text-3xl" style={{ color: 'var(--lux-ink)' }}>Douae Rahmani</p>
              <p className="font-display italic text-xl" style={{ color: 'var(--lux-primary)' }}>{POSITIONING}</p>
              <p className="text-sm mt-3" style={{ color: 'var(--lux-ink-muted)' }}>{EMAIL}</p>
              <p className="text-sm" style={{ color: 'var(--lux-ink-muted)' }}>linkedin.com/in/douae-rahmani-706a262aa</p>
            </div>
            <div className="dr-bcard-qr" dangerouslySetInnerHTML={{ __html: qrSvg }} />
          </div>
          <p className="text-xs mt-3" style={{ color: 'var(--lux-ink-muted)' }}>
            {fr
              ? 'Générée dans votre navigateur · nom, positionnement, e-mail, LinkedIn et QR code vers le portfolio · sans numéro de téléphone ni adresse.'
              : 'Generated in your browser · name, positioning, email, LinkedIn and QR code to the portfolio · no phone number or address.'}
          </p>
        </div>
        <div className="md:col-span-4 flex flex-col gap-3">
          <button type="button" onClick={onPng} className="btn-luxury-primary inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium" data-testid="business-card-png">
            <Download className="w-4 h-4" aria-hidden="true" />
            {fr ? 'Télécharger la carte (PNG)' : 'Download card (PNG)'}
          </button>
          <button type="button" onClick={onVcf} className="btn-luxury-outline inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium" data-testid="business-card-vcf">
            <Contact className="w-4 h-4" aria-hidden="true" />
            {fr ? 'Télécharger la fiche contact (vCard)' : 'Download contact card (vCard)'}
          </button>
          <p role="status" aria-live="polite" className="text-xs" style={{ color: 'var(--lux-ink-muted)' }}>
            {status}
          </p>
        </div>
      </div>
    </section>
  );
};
