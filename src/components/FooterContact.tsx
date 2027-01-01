import React, { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';

const BusinessCardDownload = lazy(() =>
  import('./BusinessCardDownload').then((m) => ({ default: m.BusinessCardDownload }))
);
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  ExternalLink,
  Loader2,
  Mail,
  MailOpen,
  MessageSquare,
  Send,
} from 'lucide-react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { Lang } from '../data/types';
import { DrMonogram, MinimalBotanicalAccent } from './DrMonogram';

interface FooterContactProps {
  lang: Lang;
  onOpenAssistant?: () => void;
}

const INTENTIONS = [
  { id: 'pfe', fr: 'Stage PFE (Fév. 2027)', en: 'PFE Internship (Feb 2027)' },
  { id: 'interview', fr: 'Entretien / Recrutement', en: 'Interview / Hiring' },
  { id: 'research', fr: 'Projet / Recherche Finance', en: 'Finance Research / Project' },
  { id: 'other', fr: 'Autre demande', en: 'Other inquiry' },
];

const CONTACT_EMAIL = 'rahmanidouae2005@gmail.com';
// Web3Forms public client-side access key (designed to be embedded in front-end code).
const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const WEB3FORMS_ACCESS_KEY = 'b901f4a0-559c-4634-926b-a829c4e195be';
const SEND_TIMEOUT_MS = 20000;
const RATE_LIMIT_MS = 30000;
const RATE_LIMIT_KEY = 'dr-contact-last-submit-ts';
const MAX_NAME_LEN = 120;
const MAX_ORG_LEN = 120;
const MAX_EMAIL_LEN = 254;
const MAX_MSG_LEN = 2000;

type SendStatus = 'idle' | 'sending' | 'sent' | 'error';

export const FooterContact: React.FC<FooterContactProps> = React.memo(({ lang, onOpenAssistant }) => {
  const { data } = usePortfolioStore();
  const PROFILE = data.profile;
  const base = import.meta.env.BASE_URL;
  const recipient = PROFILE.email || CONTACT_EMAIL;

  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [envelopeOpening, setEnvelopeOpening] = useState(false);
  const openTimer = useRef<number | null>(null);
  const formRef = useRef<HTMLFormElement | null>(null);
  const animOn = data.siteSettings.enableAnimations !== false;

  useEffect(() => () => {
    if (openTimer.current !== null) window.clearTimeout(openTimer.current);
  }, []);

  // Smoothly lift the flap & break the DR wax seal, then reveal the correspondence form.
  const openEnvelope = () => {
    if (envelopeOpen || envelopeOpening) return;
    const reduceMotion =
      !animOn || (typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches);
    if (reduceMotion) {
      setEnvelopeOpen(true);
      return;
    }
    setEnvelopeOpening(true);
    openTimer.current = window.setTimeout(() => {
      setEnvelopeOpening(false);
      setEnvelopeOpen(true);
      openTimer.current = null;
    }, 620);
  };

  const closeEnvelope = () => {
    if (openTimer.current !== null) {
      window.clearTimeout(openTimer.current);
      openTimer.current = null;
    }
    setEnvelopeOpening(false);
    setEnvelopeOpen(false);
  };

  // Move keyboard focus into the revealed form (without scrolling the page).
  useEffect(() => {
    if (envelopeOpen && formRef.current) {
      const first = formRef.current.querySelector<HTMLElement>('#contact-name');
      first?.focus({ preventScroll: true });
    }
  }, [envelopeOpen]);
  const [intentionId, setIntentionId] = useState('pfe');
  const [senderName, setSenderName] = useState('');
  const [organization, setOrganization] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [honey, setHoney] = useState('');
  const [touched, setTouched] = useState(false);

  const [emailCopyState, setEmailCopyState] = useState<'idle' | 'copied' | 'fallback'>('idle');
  const [sendStatus, setSendStatus] = useState<SendStatus>('idle');
  const [sendError, setSendError] = useState<string | null>(null);
  const [sentTo, setSentTo] = useState<string>('');
  const [privacyOpen, setPrivacyOpen] = useState<boolean>(false);

  const activeIntention = INTENTIONS.find((i) => i.id === intentionId) || INTENTIONS[0];
  const isNameValid = senderName.trim().length >= 2;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail.trim());
  const isMessageValid = message.trim().length >= 8;
  const isFormValid = isNameValid && isEmailValid && isMessageValid;
  const isSending = sendStatus === 'sending';

  const formattedSubject = useMemo(
    () => `[Portfolio] ${activeIntention[lang]} — ${senderName.trim() || (lang === 'fr' ? 'Nouveau message' : 'New message')}`,
    [activeIntention, lang, senderName]
  );

  const formattedBody = useMemo(() => {
    return [
      lang === 'fr' ? 'Bonjour Douae,' : 'Hello Douae,',
      '',
      `${lang === 'fr' ? 'Motif' : 'Intent'}: ${activeIntention[lang]}`,
      `${lang === 'fr' ? 'Nom' : 'Name'}: ${senderName.trim()}`,
      organization.trim() ? `${lang === 'fr' ? 'Organisation' : 'Organization'}: ${organization.trim()}` : '',
      `Email: ${senderEmail.trim()}`,
      '',
      message.trim(),
    ]
      .filter(Boolean)
      .join('\n');
  }, [lang, activeIntention, senderName, organization, senderEmail, message]);

  const mailtoHref = `mailto:${recipient}?subject=${encodeURIComponent(formattedSubject)}&body=${encodeURIComponent(formattedBody)}`;
  const gmailComposeHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipient)}&su=${encodeURIComponent(formattedSubject)}&body=${encodeURIComponent(formattedBody)}`;
  const gmailDirectHref = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipient)}`;

  const handleCopyEmail = async () => {
    try {
      if (!navigator.clipboard) throw new Error('No clipboard');
      await navigator.clipboard.writeText(recipient);
      setEmailCopyState('copied');
      window.setTimeout(() => setEmailCopyState('idle'), 2200);
    } catch {
      setEmailCopyState('fallback');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSending) return;
    setTouched(true);
    if (!isFormValid) {
      setSendStatus('idle');
      setSendError(null);
      return;
    }
    // Honeypot filled => automated bot. Silently drop without claiming success.
    if (honey.trim() !== '') return;

    // Client-side anti-spam cooldown (30s between submissions)
    try {
      const lastTs = Number(localStorage.getItem(RATE_LIMIT_KEY) || '0');
      if (lastTs > 0 && Date.now() - lastTs < RATE_LIMIT_MS) {
        const waitSec = Math.ceil((RATE_LIMIT_MS - (Date.now() - lastTs)) / 1000);
        setSendStatus('error');
        setSendError(
          lang === 'fr'
            ? `Merci de patienter ${waitSec} s avant d’envoyer un nouveau message.`
            : `Please wait ${waitSec}s before sending another message.`
        );
        return;
      }
    } catch {
      // ignore storage restrictions
    }

    setSendStatus('sending');
    setSendError(null);

    const name = senderName.trim().slice(0, MAX_NAME_LEN);
    if (senderName.trim().length > MAX_NAME_LEN || organization.trim().length > MAX_ORG_LEN || senderEmail.trim().length > MAX_EMAIL_LEN || message.trim().length > MAX_MSG_LEN) {
      setSendStatus('error');
      setSendError(
        lang === 'fr'
          ? 'Un ou plusieurs champs dépassent la taille maximale autorisée (message max 2 000 caractères).'
          : 'One or more fields exceed the maximum allowed length (message max 2,000 characters).'
      );
      return;
    }
    const email = senderEmail.trim();
    const subject = formattedSubject || `[Portfolio] Nouveau message de ${name}`;

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), SEND_TIMEOUT_MS);
    try {
      const fullSubject = subject;
      const res = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          from_name: 'Portfolio Douae Rahmani',
          subject: fullSubject,
          name: name.trim(),
          email: email.trim(),
          replyto: email.trim(),
          message: organization.trim()
            ? `${message.trim()}\n\n${lang === 'fr' ? 'Entreprise / Organisation' : 'Company / Organization'}: ${organization.trim()}`
            : message.trim(),
          botcheck: honey,
        }),
        signal: controller.signal,
      });

      let payload: { success?: unknown; message?: unknown } | null = null;
      try {
        payload = await res.json();
      } catch {
        payload = null;
      }

      const confirmed = res.ok && !!payload && payload.success === true;
      if (!confirmed) {
        const detail = payload && typeof payload.message === 'string' ? payload.message : '';
        const needsActivation = /activat/i.test(detail);
        setSendStatus('error');
        setSendError(
          needsActivation
            ? lang === 'fr'
              ? "Le service d’envoi n’est pas encore activé côté destinataire : votre message n’a pas été transmis."
              : 'The delivery service is not yet activated on the recipient side: your message was not delivered.'
            : lang === 'fr'
              ? "L’envoi direct a échoué : votre message n’a pas été transmis."
              : 'Direct sending failed: your message was not delivered.'
        );
        return;
      }

      setSentTo(email);
      try { localStorage.setItem(RATE_LIMIT_KEY, String(Date.now())); } catch {}
      setSendStatus('sent');
      setSenderName('');
      setOrganization('');
      setSenderEmail('');
      setMessage('');
      setTouched(false);
    } catch {
      setSendStatus('error');
      setSendError(
        lang === 'fr'
          ? "Impossible de joindre le service d’envoi (connexion ou bloqueur de publicité) : votre message n’a pas été transmis."
          : 'Could not reach the delivery service (connection or ad blocker): your message was not delivered.'
      );
    } finally {
      window.clearTimeout(timer);
    }
  };

  return (
    <footer
      id="contact"
      className="relative pt-16 pb-24 sm:pt-20 sm:pb-16 border-t scroll-mt-20"
      style={{ borderColor: 'var(--lux-border)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header */}
        <div className="max-w-2xl">
          <p className="text-xs font-mono " style={{ color: 'var(--lux-primary)' }}>
            05 · CONTACT · STAGE PFE · FÉVRIER 2027
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-medium mt-2" style={{ color: 'var(--lux-ink)' }}>
            <>Let&apos;s create something <em>meaningful.</em></>
          </h2>
          <p className="text-sm sm:text-base mt-3 leading-relaxed" style={{ color: 'var(--lux-ink-muted)' }}>
            {lang === 'fr'
              ? 'Disponible pour un stage PFE de 4 mois dès le 1er février 2027 (Actuariat, Finance Quantitative, Gestion des Risques, Contrôle Interne ou Ingénierie Financière).'
              : 'Available for a 4-month final-year internship starting February 1, 2027 (Actuarial Science, Quantitative Finance, Risk Management, Internal Control, or Financial Engineering).'}
          </p>
        </div>

        <div
          data-testid="direct-contact-actions"
          className="bento-card p-5 sm:p-6 flex flex-col gap-4"
        >
          <div className="flex flex-wrap items-center gap-2.5">
            <a
              href={`mailto:${PROFILE.email}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 btn-luxury-primary rounded-lg text-xs sm:text-sm font-medium"
              
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span className="break-all">{PROFILE.email}</span>
            </a>

            <button
              type="button"
              data-testid="copy-email-btn"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-2 px-4 py-2.5 btn-luxury-outline rounded-lg text-xs sm:text-sm font-medium"
              style={{
                backgroundColor: 'var(--lux-surface-soft)',
                borderColor: 'var(--lux-border-strong)',
                color: 'var(--lux-ink)',
              }}
            >
              {emailCopyState === 'copied' ? <Check className="w-4 h-4 text-emerald-600 shrink-0" /> : <Copy className="w-4 h-4 shrink-0" />}
              {emailCopyState === 'copied'
                ? lang === 'fr' ? 'Adresse copiée' : 'Email copied'
                : lang === 'fr' ? 'Copier l’email' : 'Copy email'}
            </button>

            <a
              href={gmailDirectHref}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="gmail-web-compose"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 btn-luxury-outline rounded-lg text-xs sm:text-sm font-medium"
              style={{ borderColor: 'var(--lux-border-strong)', color: 'var(--lux-ink)' }}
            >
              <MailOpen className="w-3.5 h-3.5 shrink-0" />
              {lang === 'fr' ? 'Écrire via Gmail' : 'Write via Gmail'}
            </a>

            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 btn-luxury-outline rounded-lg text-xs sm:text-sm font-medium"
              style={{ borderColor: 'var(--lux-border-strong)', color: 'var(--lux-ink)' }}
            >
              LinkedIn
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>

            <a
              href={`${base}CV_Douae_RAHMANI.pdf`}
              download="CV_Douae_RAHMANI.pdf"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 btn-luxury-outline rounded-lg text-xs sm:text-sm font-medium"
              style={{ borderColor: 'var(--lux-border-strong)', color: 'var(--lux-ink)' }}
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              {lang === 'fr' ? 'Télécharger le CV' : 'Download CV'}
            </a>

            {onOpenAssistant && (
              <button
                type="button"
                onClick={onOpenAssistant}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 btn-luxury-outline rounded-lg text-xs sm:text-sm font-medium"
                style={{ borderColor: 'var(--lux-border)', color: 'var(--lux-primary)' }}
              >
                <MessageSquare className="w-3.5 h-3.5 shrink-0" />
                {lang === 'fr' ? 'Assistant Q&R' : 'Q&A Assistant'}
              </button>
            )}
          </div>

          {emailCopyState === 'fallback' && (
            <div role="alert" className="text-xs font-mono p-2.5 rounded-lg border border-amber-500/40 bg-amber-500/10">
              {lang === 'fr' ? 'Copie automatique indisponible — sélectionnez manuellement :' : 'Clipboard unavailable — copy manually:'}{' '}
              <input
                type="text"
                readOnly
                value={PROFILE.email}
                onFocus={(e) => e.currentTarget.select()}
                aria-label="Email address"
                className="bg-transparent underline font-semibold ml-1 w-56 max-w-full"
              />
            </div>
          )}
        </div>

        {/* Optional Message Composer Card — Stacked masthead prevents ANY 360px clipping */}
        <div
          data-testid="digital-envelope"
          className="bento-card p-5 sm:p-8 relative overflow-hidden scroll-mt-24"
        >
          <MinimalBotanicalAccent className="w-28 h-28 absolute -bottom-4 -right-4 opacity-50 pointer-events-none" />
          <div
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b"
            style={{ borderColor: 'var(--lux-border)' }}
          >
            <div className="relative z-10 flex items-center gap-3 min-w-0">
              <DrMonogram size={36} animated={animOn} />
              <div className="min-w-0">
                <p className="text-xs font-medium" style={{ color: 'var(--lux-primary)' }}>
                  {lang === 'fr' ? 'Carte de correspondance' : 'Correspondence card'}
                </p>
                <p className="text-xs break-all" style={{ color: 'var(--lux-ink-muted)' }}>
                  {PROFILE.email}
                </p>
              </div>
            </div>

            <button
              type="button"
              data-testid="envelope-toggle-btn"
              aria-expanded={envelopeOpen}
              aria-controls="envelope-content"
              onClick={() => (envelopeOpen ? closeEnvelope() : openEnvelope())}
              className="relative z-10 self-start sm:self-auto shrink-0 inline-flex items-center gap-2 px-4 py-2 btn-luxury-outline rounded-lg text-xs font-medium"
              style={{
                backgroundColor: 'var(--lux-surface-soft)',
                borderColor: 'var(--lux-border-strong)',
                color: 'var(--lux-ink)',
              }}
            >
              {envelopeOpen ? <Mail className="w-3.5 h-3.5 shrink-0" /> : <MailOpen className="w-3.5 h-3.5 shrink-0" />}
              <span>
                {envelopeOpen
                  ? lang === 'fr' ? 'Refermer' : 'Close'
                  : lang === 'fr' ? 'Ouvrir l’enveloppe' : 'Open Envelope'}
              </span>
            </button>
          </div>

          <div id="envelope-content" className="relative z-10">
          {!envelopeOpen ? (
            /* Closed luxury digital envelope — DR wax seal & animated flap */
            <div className="py-6 sm:py-8 flex flex-col items-center text-center" data-testid="envelope-closed">
              <button
                type="button"
                data-testid="envelope-seal-btn" aria-label={lang === 'fr' ? 'DR — Ouvrir l’enveloppe de contact' : 'DR — Open contact envelope'}
                onClick={openEnvelope}
                disabled={envelopeOpening}
                aria-expanded={envelopeOpen}
                aria-controls="envelope-content"
                className="group relative w-full max-w-md aspect-[16/10] rounded-2xl border transition-all duration-500 hover:shadow-luxury-glow focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2"
                style={{
                  background: 'linear-gradient(155deg, var(--lux-surface-soft), var(--lux-surface-solid))',
                  borderColor: 'var(--lux-border-strong)',
                  boxShadow: '0 18px 40px -24px rgba(107, 29, 58, 0.45)',
                  perspective: '900px',
                }}
                
              >
                <svg viewBox="0 0 400 250" className="w-full h-full overflow-visible" aria-hidden="true">
                  <defs>
                    <linearGradient id="dr-letter-paper" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FFFDFB" />
                      <stop offset="100%" stopColor="#FBEFF1" />
                    </linearGradient>
                    <radialGradient id="dr-wax-seal" cx="38%" cy="32%" r="75%">
                      <stop offset="0%" stopColor="#A83A5E" />
                      <stop offset="55%" stopColor="var(--lux-primary-deep)" />
                      <stop offset="100%" stopColor="#4A1228" />
                    </radialGradient>
                  </defs>

                  {/* Letter sliding out of the envelope while it opens */}
                  <g
                    style={{
                      transform: envelopeOpening ? 'translateY(-58px)' : 'translateY(0)',
                      opacity: envelopeOpening ? 1 : 0,
                      transition: 'transform 600ms cubic-bezier(0.22, 1, 0.36, 1) 120ms, opacity 250ms ease 120ms',
                    }}
                  >
                    <rect x="52" y="34" width="296" height="170" rx="8" fill="url(#dr-letter-paper)" stroke="var(--lux-champagne)" strokeWidth="1.2" />
                    <text x="200" y="92" textAnchor="middle" fill="var(--lux-primary-deep)" fontSize="22" fontFamily="Cormorant Garamond, Georgia, serif" fontStyle="italic">
                      {lang === 'fr' ? 'Pour Douae Rahmani' : 'For Douae Rahmani'}
                    </text>
                    <line x1="120" y1="112" x2="280" y2="112" stroke="var(--lux-champagne)" strokeWidth="1" />
                  </g>

                  {/* Envelope body lines */}
                  <path d="M12 238 L155 130 M388 238 L245 130" stroke="var(--lux-border-strong)" strokeWidth="1.2" fill="none" />
                  <path d="M12 12 L150 120 M388 12 L250 120" stroke="var(--lux-border-strong)" strokeWidth="0.8" fill="none" opacity="0.5" />

                  {/* Top flap (lifts open) */}
                  <g
                    style={{
                      transformOrigin: '200px 12px',
                      transformBox: 'view-box',
                      transform: envelopeOpening ? 'scaleY(-0.92)' : 'scaleY(1)',
                      transition: 'transform 600ms cubic-bezier(0.65, 0, 0.35, 1)',
                    }}
                  >
                    <path
                      d="M8 12 L200 142 L392 12 Z"
                      fill="var(--lux-ballet)"
                      fillOpacity="0.48"
                      stroke="var(--lux-primary)"
                      strokeWidth="1.4"
                      className="transition-transform duration-500 origin-top group-hover:-translate-y-1.5"
                    />
                  </g>

                  {/* Wax seal DR (breaks when opening) */}
                  <g
                    style={{
                      transformOrigin: '200px 138px',
                      transformBox: 'view-box',
                      transform: envelopeOpening ? 'scale(1.25)' : 'scale(1)',
                      opacity: envelopeOpening ? 0 : 1,
                      transition: 'transform 380ms ease, opacity 380ms ease',
                    }}
                  >
                    <circle cx="200" cy="138" r="28" fill="url(#dr-wax-seal)" stroke="var(--lux-champagne)" strokeWidth="2.2" />
                    <circle cx="200" cy="138" r="22.5" fill="none" stroke="var(--lux-champagne)" strokeWidth="0.8" strokeOpacity="0.7" strokeDasharray="2 2.4" />
                    <text
                      x="200"
                      y="144"
                      textAnchor="middle"
                      fill="#FFF8F5"
                      fontSize="16"
                      fontFamily="Cormorant Garamond, Georgia, serif"
                      fontWeight="600"
                      letterSpacing="2"
                    >
                      DR
                    </text>
                  </g>
                </svg>
              </button>

              <p className="font-display text-xl mt-5" style={{ color: 'var(--lux-ink)' }}>
                {envelopeOpening
                  ? lang === 'fr' ? 'Ouverture de l’enveloppe…' : 'Opening the envelope…'
                  : lang === 'fr'
                    ? 'Cliquez sur le sceau pour ouvrir l’enveloppe de correspondance'
                    : 'Click the wax seal to open the correspondence envelope'}
              </p>
              <p className="text-xs mt-1.5 max-w-md" style={{ color: 'var(--lux-ink-muted)' }}>
                {lang === 'fr'
                  ? 'Rédigez votre message : il est transmis directement dans la boîte Gmail de Douae.'
                  : 'Write your message: it is delivered directly to Douae’s Gmail inbox.'}
              </p>
            </div>
          ) : (
            <form ref={formRef} onSubmit={handleSubmit} noValidate className="mt-5 space-y-4 animate-envelope-reveal" data-testid="contact-form">
              {/* Honeypot anti-spam (hidden from humans and assistive tech) */}
              <input
                type="text"
                name="botcheck"
                value={honey}
                onChange={(e) => setHoney(e.target.value)}
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                style={{ display: 'none' }}
              />
              <div className="flex flex-wrap gap-2" role="group" aria-label={lang === 'fr' ? 'Motif du message' : 'Message intent'}>
                {INTENTIONS.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setIntentionId(item.id)}
                    aria-pressed={intentionId === item.id}
                    className={`px-3 py-1.5 btn-luxury-outline rounded-lg text-xs font-medium ${
                      intentionId === item.id
                        ? 'bg-burgundy text-ivory border-burgundy'
                        : 'border-ballet dark:border-midnight-700'
                    }`}
                  >
                    {item[lang]}
                  </button>
                ))}
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="contact-name" className="block text-xs font-semibold mb-1" style={{ color: 'var(--lux-ink)' }}>
                    {lang === 'fr' ? 'Votre nom (min. 2 caractères) *' : 'Your name (min. 2 characters) *'}
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    aria-invalid={touched && !isNameValid}
                    className="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white/80 dark:bg-midnight-900"
                    style={{ borderColor: 'var(--lux-border-strong)', color: 'var(--lux-ink)' }}
                  />
                  {touched && !isNameValid && (
                    <p role="alert" className="text-xs text-rose-700 dark:text-rose-400 mt-1">
                      {lang === 'fr' ? 'Indiquez au moins 2 caractères.' : 'Please enter at least 2 characters.'}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="contact-email" className="block text-xs font-semibold mb-1" style={{ color: 'var(--lux-ink)' }}>
                    {lang === 'fr' ? 'Votre email *' : 'Your email *'}
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    required
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    aria-invalid={touched && !isEmailValid}
                    className="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white/80 dark:bg-midnight-900"
                    style={{ borderColor: 'var(--lux-border-strong)', color: 'var(--lux-ink)' }}
                  />
                  {touched && !isEmailValid && (
                    <p role="alert" className="text-xs text-rose-700 dark:text-rose-400 mt-1">
                      {lang === 'fr' ? 'Veuillez saisir une adresse email valide.' : 'Please enter a valid email address.'}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="contact-org" className="block text-xs font-semibold mb-1" style={{ color: 'var(--lux-ink)' }}>
                  {lang === 'fr' ? 'Entreprise / Organisation (optionnel)' : 'Company / Organization (optional)'}
                </label>
                <input
                  id="contact-org"
                  type="text"
                  value={organization}
                  onChange={(e) => setOrganization(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white/80 dark:bg-midnight-900"
                  style={{ borderColor: 'var(--lux-border-strong)', color: 'var(--lux-ink)' }}
                />
              </div>

              <div>
                <label htmlFor="contact-message" className="block text-xs font-semibold mb-1" style={{ color: 'var(--lux-ink)' }}>
                  {lang === 'fr' ? 'Message (min. 8 caractères) *' : 'Message (min. 8 characters) *'}
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  aria-invalid={touched && !isMessageValid}
                  className="w-full px-3.5 py-2.5 rounded-xl border text-sm bg-white/80 dark:bg-midnight-900"
                  style={{ borderColor: 'var(--lux-border-strong)', color: 'var(--lux-ink)' }}
                />
                {touched && !isMessageValid && (
                  <p role="alert" className="text-xs text-rose-700 dark:text-rose-400 mt-1">
                    {lang === 'fr' ? 'Votre message doit contenir au moins 8 caractères.' : 'Please enter at least 8 characters.'}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  data-testid="contact-submit"
                  disabled={isSending}
                  aria-busy={isSending}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold text-white disabled:opacity-60 disabled:cursor-wait"
                  
                >
                  {isSending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Send className="w-3.5 h-3.5" />}
                  {isSending
                    ? lang === 'fr' ? 'Envoi en cours...' : 'Sending...'
                    : lang === 'fr' ? 'Envoyer le message' : 'Send message'}
                </button>
              </div>

              <p className="text-xs" style={{ color: 'var(--lux-ink-muted)' }} data-testid="contact-delivery-note">
                {lang === 'fr'
                  ? 'Votre message est transmis directement à la boîte Gmail de Douae (rahmanidouae2005@gmail.com) avec votre adresse en réponse directe.'
                  : 'Your message is delivered directly to Douae’s Gmail inbox (rahmanidouae2005@gmail.com), with your address set as the direct reply-to.'}
              </p>

              {sendStatus === 'sent' && (
                <p
                  role="status"
                  data-testid="contact-success"
                  className="text-xs font-medium p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300 flex items-start gap-2"
                >
                  <Check className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>
                    {lang === 'fr'
                      ? `Message envoyé directement à ${CONTACT_EMAIL} !${sentTo ? ` Douae pourra vous répondre directement à ${sentTo}.` : ''}`
                      : `Message sent directly to ${CONTACT_EMAIL}!${sentTo ? ` Douae can reply to you directly at ${sentTo}.` : ''}`}
                  </span>
                </p>
              )}

              {sendStatus === 'error' && sendError && (
                <div
                  role="alert"
                  data-testid="contact-error"
                  className="text-xs p-3 rounded-xl border border-rose-500/40 bg-rose-500/10 space-y-2"
                  style={{ color: 'var(--lux-ink)' }}
                >
                  <p className="font-medium flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-700 dark:text-rose-400" />
                    <span>
                      {sendError}{' '}
                      {lang === 'fr'
                        ? 'Votre texte est conservé : envoyez-le en un clic via l’une des options ci-dessous.'
                        : 'Your text is kept: send it in one click with one of the options below.'}
                    </span>
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={gmailComposeHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-testid="contact-gmail-fallback"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-semibold text-white"
                      
                    >
                      <MailOpen className="w-3.5 h-3.5" />
                      {lang === 'fr' ? 'Ouvrir dans Gmail Web' : 'Open in Gmail Web'}
                    </a>
                    <a
                      href={mailtoHref}
                      data-testid="contact-mailto-fallback"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-medium border"
                      style={{ borderColor: 'var(--lux-border-strong)', color: 'var(--lux-ink)' }}
                    >
                      <Mail className="w-3.5 h-3.5" />
                      {lang === 'fr' ? 'Ouvrir dans ma messagerie' : 'Open in my email app'}
                    </a>
                  </div>
                </div>
              )}
            </form>
          )}
          </div>
        </div>

        {/* v14 — Downloadable business card */}
        <Suspense fallback={<div className="dr-bcard-reserve" aria-hidden="true" />}>
          <BusinessCardDownload lang={lang} />
        </Suspense>

        {/* Footer Bottom Line */}
        <div
          className="pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-xs"
          style={{ borderColor: 'var(--lux-border)', color: 'var(--lux-ink-muted)' }}
        >
          <p className="font-mono text-[11px] tracking-wide">DOUAE RAHMANI — FINANCIAL INTELLIGENCE, BEAUTIFULLY ENGINEERED. From numbers to insights. From insights to decisions.</p>
          <p className="italic font-display text-sm" style={{ color: 'var(--lux-primary-deep)' }}>
            Elegance in design. Intelligence in finance. Precision in every detail.
          </p>
          <div className="flex items-center gap-3">
            <button
              type="button"
              data-testid="privacy-policy-btn"
              onClick={() => setPrivacyOpen((o) => !o)}
              className="underline hover:opacity-80 transition"
            >
              {lang === 'fr' ? 'Politique de confidentialité' : 'Privacy Policy'}
            </button>
            <span>·</span>
            <span>
              {lang === 'fr'
                ? 'Zéro cookie publicitaire.'
                : 'Zero tracking cookies.'}
            </span>
          </div>
        </div>
        {privacyOpen && (
          <div
            data-testid="privacy-policy-panel"
            role="region"
            aria-label={lang === 'fr' ? 'Politique de confidentialité' : 'Privacy Policy'}
            className="mt-4 p-4 rounded-2xl border text-xs leading-relaxed space-y-1.5"
            style={{
              backgroundColor: 'var(--lux-surface-solid)',
              borderColor: 'var(--lux-border)',
              color: 'var(--lux-ink-muted)',
            }}
          >
            <p className="font-semibold" style={{ color: 'var(--lux-ink)' }}>
              {lang === 'fr' ? 'Confidentialité (Privacy by Design)' : 'Privacy by Design'}
            </p>
            <p>
              {lang === 'fr'
                ? 'Ce portfolio ne dépose aucun cookie publicitaire ni traceur tiers. Le stockage local (localStorage) conserve uniquement vos préférences d’affichage (thème clair/sombre et langue FR/EN) ainsi qu’un horodatage anti-spam de 30 secondes lors de l’envoi d’un message.'
                : 'This portfolio sets no advertising or third-party tracking cookies. Browser localStorage is strictly limited to your display preferences (theme and FR/EN language) and a 30-second anti-spam cooldown when submitting the contact form.'}
            </p>
            <p>
              {lang === 'fr'
                ? 'Les messages envoyés via le formulaire sont transmis directement à Douae Rahmani par Web3Forms (HTTPS) sans être conservés dans une base de données tierce par ce site.'
                : 'Messages sent through the contact form are delivered directly to Douae Rahmani via Web3Forms over HTTPS without being stored in an intermediate database by this site.'}
            </p>
          </div>
        )}
      </div>
    </footer>
  );
});
