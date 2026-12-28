import React, { useMemo, useState } from 'react';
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
import { DrMonogram } from './DrMonogram';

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
const FORMSUBMIT_ENDPOINT = `https://formsubmit.co/ajax/${CONTACT_EMAIL}`;
const SEND_TIMEOUT_MS = 20000;

type SendStatus = 'idle' | 'sending' | 'sent' | 'error';

export const FooterContact: React.FC<FooterContactProps> = React.memo(({ lang, onOpenAssistant }) => {
  const { data } = usePortfolioStore();
  const PROFILE = data.profile;
  const base = import.meta.env.BASE_URL;
  const recipient = PROFILE.email || CONTACT_EMAIL;

  const [envelopeOpen, setEnvelopeOpen] = useState(true);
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

    setSendStatus('sending');
    setSendError(null);

    const name = senderName.trim();
    const email = senderEmail.trim();
    const subject = formattedSubject || `[Portfolio] Nouveau message de ${name}`;

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), SEND_TIMEOUT_MS);
    try {
      const res = await fetch(FORMSUBMIT_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          name,
          email,
          _replyto: email,
          _subject: subject,
          motif: activeIntention.fr,
          organisation: organization.trim() || '—',
          message: message.trim(),
          _template: 'table',
          _captcha: 'false',
          _honey: '',
        }),
        signal: controller.signal,
      });

      let payload: { success?: unknown; message?: unknown } | null = null;
      try {
        payload = await res.json();
      } catch {
        payload = null;
      }

      const confirmed = res.ok && !!payload && (payload.success === true || payload.success === 'true');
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
      className="relative pt-16 pb-12 sm:pt-20 sm:pb-16 border-t"
      style={{ borderColor: 'var(--lux-border)' }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Section Header */}
        <div className="max-w-2xl">
          <p className="text-xs font-mono uppercase tracking-[0.22em]" style={{ color: 'var(--lux-primary)' }}>
            {lang === 'fr' ? 'STAGE PFE · FÉVRIER 2027' : 'PFE INTERNSHIP · FEBRUARY 2027'}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-semibold mt-2" style={{ color: 'var(--lux-ink)' }}>
            {lang === 'fr' ? 'Disponibilité et contact' : 'Availability & Contact'}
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
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white"
              style={{ background: 'linear-gradient(135deg, var(--lux-primary-deep), var(--lux-primary))' }}
            >
              <Mail className="w-4 h-4 shrink-0" />
              <span className="break-all">{PROFILE.email}</span>
            </a>

            <button
              type="button"
              data-testid="copy-email-btn"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium border transition"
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
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium border transition"
              style={{ borderColor: 'var(--lux-border-strong)', color: 'var(--lux-ink)' }}
            >
              <MailOpen className="w-3.5 h-3.5 shrink-0" />
              {lang === 'fr' ? 'Écrire via Gmail' : 'Write via Gmail'}
            </a>

            <a
              href={PROFILE.linkedin}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium border transition"
              style={{ borderColor: 'var(--lux-border-strong)', color: 'var(--lux-ink)' }}
            >
              LinkedIn
              <ExternalLink className="w-3.5 h-3.5 shrink-0" />
            </a>

            <a
              href={`${base}CV_Douae_RAHMANI.pdf`}
              download="CV_Douae_RAHMANI.pdf"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium border transition"
              style={{ borderColor: 'var(--lux-border-strong)', color: 'var(--lux-ink)' }}
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              {lang === 'fr' ? 'Télécharger le CV' : 'Download CV'}
            </a>

            {onOpenAssistant && (
              <button
                type="button"
                onClick={onOpenAssistant}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs sm:text-sm font-medium border transition"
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
          className="bento-card p-5 sm:p-8"
        >
          <div
            className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b"
            style={{ borderColor: 'var(--lux-border)' }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <DrMonogram size={34} animated={false} />
              <div className="min-w-0">
                <p className="text-[11px] font-mono uppercase tracking-[0.18em]" style={{ color: 'var(--lux-primary)' }}>
                  {lang === 'fr' ? 'ENVOYER UN MESSAGE À DOUAE' : 'SEND A MESSAGE TO DOUAE'}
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
              onClick={() => setEnvelopeOpen((v) => !v)}
              className="self-start sm:self-auto shrink-0 inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-semibold border transition"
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
                  : lang === 'fr' ? 'Écrire un message' : 'Write a message'}
              </span>
            </button>
          </div>

          {envelopeOpen && (
            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4" data-testid="contact-form">
              {/* Honeypot anti-spam (hidden from humans and assistive tech) */}
              <input
                type="text"
                name="_honey"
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
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition ${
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
                  style={{ background: 'linear-gradient(135deg, var(--lux-primary-deep), var(--lux-primary))' }}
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
                      style={{ background: 'linear-gradient(135deg, var(--lux-primary-deep), var(--lux-primary))' }}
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

        {/* Footer Bottom Line */}
        <div
          className="pt-6 border-t flex flex-col sm:flex-row items-center justify-between gap-3 text-xs"
          style={{ borderColor: 'var(--lux-border)', color: 'var(--lux-ink-muted)' }}
        >
          <p>© {new Date().getFullYear()} Douae Rahmani — Tanger, Maroc</p>
          <p>
            {lang === 'fr'
              ? 'Préférences d’affichage stockées localement sur votre appareil.'
              : 'Display preferences are stored locally on your device.'}
          </p>
        </div>
      </div>
    </footer>
  );
});
