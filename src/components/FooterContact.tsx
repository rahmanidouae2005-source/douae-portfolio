import React, { useMemo, useState } from 'react';
import {
  Check,
  Copy,
  Download,
  ExternalLink,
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

export const FooterContact: React.FC<FooterContactProps> = React.memo(({ lang, onOpenAssistant }) => {
  const { data } = usePortfolioStore();
  const PROFILE = data.profile;
  const base = import.meta.env.BASE_URL;

  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [intentionId, setIntentionId] = useState('pfe');
  const [senderName, setSenderName] = useState('');
  const [organization, setOrganization] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [message, setMessage] = useState('');
  const [touched, setTouched] = useState(false);

  const [emailCopyState, setEmailCopyState] = useState<'idle' | 'copied' | 'fallback'>('idle');
  const [msgCopyState, setMsgCopyState] = useState<'idle' | 'copied' | 'fallback'>('idle');
  const [handoffNotice, setHandoffNotice] = useState<string | null>(null);

  const activeIntention = INTENTIONS.find((i) => i.id === intentionId) || INTENTIONS[0];
  const isNameValid = senderName.trim().length >= 2;
  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail.trim());
  const isMessageValid = message.trim().length >= 8;
  const isFormValid = isNameValid && isEmailValid && isMessageValid;

  const formattedSubject = useMemo(
    () => `[${activeIntention[lang]}] — ${senderName.trim() || 'Portfolio'}`,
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

  const mailtoHref = `mailto:${PROFILE.email}?subject=${encodeURIComponent(formattedSubject)}&body=${encodeURIComponent(formattedBody)}`;

  const handleCopyEmail = async () => {
    try {
      if (!navigator.clipboard) throw new Error('No clipboard');
      await navigator.clipboard.writeText(PROFILE.email);
      setEmailCopyState('copied');
      window.setTimeout(() => setEmailCopyState('idle'), 2200);
    } catch {
      setEmailCopyState('fallback');
    }
  };

  const handleCopyDraft = async () => {
    setTouched(true);
    if (!isFormValid) return;
    try {
      if (!navigator.clipboard) throw new Error('No clipboard');
      await navigator.clipboard.writeText(`${formattedSubject}\n\n${formattedBody}`);
      setMsgCopyState('copied');
      setHandoffNotice(
        lang === 'fr'
          ? 'Brouillon copié dans votre presse-papiers. Collez-le dans votre messagerie pour l’envoyer.'
          : 'Draft copied to clipboard. Paste it into your email app to send.'
      );
      window.setTimeout(() => setMsgCopyState('idle'), 2600);
    } catch {
      setMsgCopyState('fallback');
    }
  };

  const handleOpenMailApp = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!isFormValid) return;
    setHandoffNotice(
      lang === 'fr'
        ? 'Votre application de messagerie a été sollicitée avec ce brouillon. Finalisez l’envoi directement depuis votre boîte mail.'
        : 'Your email application has been opened with this draft. Complete sending directly from your mail client.'
    );
    window.location.href = mailtoHref;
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

        {/* Direct Contact Actions FIRST (no wrapping/clipping at 360px) */}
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
                  {lang === 'fr' ? 'PRÉPARER UN MESSAGE (OPTIONNEL)' : 'DRAFT A MESSAGE (OPTIONAL)'}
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
                  : lang === 'fr' ? 'Ouvrir l’enveloppe' : 'Open Envelope'}
              </span>
            </button>
          </div>

          {envelopeOpen && (
            <form onSubmit={handleOpenMailApp} noValidate className="mt-5 space-y-4">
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
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold text-white"
                  style={{ background: 'linear-gradient(135deg, var(--lux-primary-deep), var(--lux-primary))' }}
                >
                  <Send className="w-3.5 h-3.5" />
                  {lang === 'fr' ? 'Ouvrir dans ma messagerie' : 'Open in my email app'}
                </button>
                <button
                  type="button"
                  onClick={handleCopyDraft}
                  className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-medium border"
                  style={{ borderColor: 'var(--lux-border-strong)', color: 'var(--lux-ink)' }}
                >
                  {msgCopyState === 'copied' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  {msgCopyState === 'copied'
                    ? lang === 'fr' ? 'Brouillon copié' : 'Draft copied'
                    : lang === 'fr' ? 'Copier le brouillon' : 'Copy draft'}
                </button>
              </div>

              <p className="text-xs" style={{ color: 'var(--lux-ink-muted)' }}>
                {lang === 'fr'
                  ? 'Note : ce site statique n’envoie aucun e-mail en arrière-plan. Le bouton prépare votre brouillon et l’envoi s’effectue depuis votre propre messagerie.'
                  : 'Note: this static portfolio does not send emails in the background. The button prepares your draft and you complete sending in your own email app.'}
              </p>

              {handoffNotice && (
                <p role="status" className="text-xs font-medium p-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-800 dark:text-emerald-300">
                  {handoffNotice}
                </p>
              )}

              {msgCopyState === 'fallback' && (
                <div role="alert" className="text-xs space-y-1">
                  <p>{lang === 'fr' ? 'Copie automatique bloquée — copiez le texte ci-dessous :' : 'Clipboard blocked — copy the text below:'}</p>
                  <textarea
                    readOnly
                    rows={4}
                    value={`${formattedSubject}\n\n${formattedBody}`}
                    onFocus={(e) => e.currentTarget.select()}
                    aria-label="Draft text"
                    className="w-full p-2 rounded-lg border font-mono text-xs bg-white dark:bg-midnight-900"
                  />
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
