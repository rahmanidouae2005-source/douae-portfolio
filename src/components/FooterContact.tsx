import React, { useMemo, useState } from 'react';
import {
  Check,
  Contact,
  Copy,
  Download,
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  MailOpen,
  Send,
  Sparkles,
} from 'lucide-react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { Lang } from '../data/types';
import { QrCodeSvg } from './QrCodeSvg';
import { DrMonogram, HandwrittenSignature, MinimalBotanicalAccent } from './DrMonogram';

interface FooterContactProps {
  lang: Lang;
}

const PORTFOLIO_URL = 'https://rahmanidouae2005-source.github.io/douae-portfolio/';

const INTENTIONS = [
  { id: 'internship', fr: 'Stage PFE (4 mois · Fév. 2027)', en: 'PFE Internship (4 months · Feb 2027)' },
  { id: 'recruitment', fr: 'Opportunité de recrutement', en: 'Recruitment opportunity' },
  { id: 'pro-collab', fr: 'Collaboration professionnelle', en: 'Professional collaboration' },
  { id: 'fin-project', fr: 'Projet actuariel / financier', en: 'Actuarial / financial project' },
  { id: 'academic', fr: 'Collaboration académique', en: 'Academic collaboration' },
  { id: 'general', fr: 'Message général', en: 'General inquiry' },
] as const;

export const FooterContact: React.FC<FooterContactProps> = ({ lang }) => {
  const { data } = usePortfolioStore();
  const PROFILE = data.profile;
  const animOn = data.siteSettings.enableAnimations !== false;

  const [envelopeOpen, setEnvelopeOpen] = useState(false);
  const [dispatchState, setDispatchState] = useState<'idle' | 'sealing' | 'handed-off'>('idle');
  const [handoffMethod, setHandoffMethod] = useState<'mailto' | 'copy' | null>(null);

  const [intentionId, setIntentionId] = useState<string>('internship');
  const [senderName, setSenderName] = useState('');
  const [organization, setOrganization] = useState('');
  const [senderEmail, setSenderEmail] = useState('');
  const [topic, setTopic] = useState('');
  const [message, setMessage] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [copiedMsg, setCopiedMsg] = useState(false);

  const base = import.meta.env.BASE_URL;
  const activeIntention = INTENTIONS.find((i) => i.id === intentionId) || INTENTIONS[0];

  const isEmailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(senderEmail.trim());
  const isFormValid = senderName.trim().length >= 2 && isEmailValid && message.trim().length >= 8;

  const formattedSubject = useMemo(() => {
    const prefix = activeIntention[lang];
    return topic.trim()
      ? `[${prefix}] ${topic.trim()}`
      : `[${prefix}] — ${senderName.trim() || 'Portfolio Correspondence'}`;
  }, [activeIntention, lang, topic, senderName]);

  const formattedBody = useMemo(() => {
    const lines = [
      lang === 'fr' ? 'Bonjour Douae,' : 'Hello Douae,',
      '',
      `${lang === 'fr' ? 'Motif' : 'Intent'}: ${activeIntention[lang]}`,
      `${lang === 'fr' ? 'Nom' : 'Name'}: ${senderName.trim()}`,
      organization.trim() ? `${lang === 'fr' ? 'Organisation' : 'Organization'}: ${organization.trim()}` : '',
      `Email: ${senderEmail.trim()}`,
      topic.trim() ? `${lang === 'fr' ? 'Sujet / Poste' : 'Topic / Role'}: ${topic.trim()}` : '',
      '',
      message.trim(),
    ].filter(Boolean);
    return lines.join('\n');
  }, [lang, activeIntention, senderName, organization, senderEmail, topic, message]);

  const mailtoHref = `mailto:${PROFILE.email}?subject=${encodeURIComponent(formattedSubject)}&body=${encodeURIComponent(formattedBody)}`;

  const copyEmail = () => {
    navigator.clipboard?.writeText(PROFILE.email).catch(() => {});
    setCopiedEmail(true);
    window.setTimeout(() => setCopiedEmail(false), 2000);
  };

  const triggerDispatch = (method: 'mailto' | 'copy') => {
    setHandoffMethod(method);
    setDispatchState('sealing');
    if (method === 'copy') {
      navigator.clipboard?.writeText(`${formattedSubject}\n\n${formattedBody}`).catch(() => {});
      setCopiedMsg(true);
      window.setTimeout(() => setCopiedMsg(false), 2500);
    } else {
      window.location.href = mailtoHref;
    }
    window.setTimeout(() => {
      setDispatchState('handed-off');
    }, 650);
  };

  const downloadVCard = () => {
    // Strictly verified public professional details only — NO phone number, NO street address
    const vcard = [
      'BEGIN:VCARD',
      'VERSION:3.0',
      'N:Rahmani;Douae;;;',
      'FN:Douae Rahmani',
      'TITLE:Elève-ingénieure Génie Financier — Option Actuariat & Finance',
      'ORG:EMSI Tanger',
      `EMAIL;TYPE=INTERNET:${PROFILE.email}`,
      `URL:${PORTFOLIO_URL}`,
      `X-SOCIALPROFILE;TYPE=linkedin:${PROFILE.linkedin}`,
      'NOTE:Stage PFE 4 mois dès le 1er février 2027 — Actuariat, Finance Quantitative, Risques & Data.',
      'END:VCARD',
    ].join('\r\n');
    const blob = new Blob([vcard], { type: 'text/vcard;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Douae_Rahmani.vcf';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <footer id="contact" className="relative pt-16 pb-12 sm:pt-24 sm:pb-16 border-t" style={{ borderColor: 'var(--lux-border)' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Editorial Section Header */}
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-mono uppercase tracking-[0.26em]" style={{ color: 'var(--lux-primary)' }}>
            {lang === 'fr' ? 'CORRESPONDANCE PROFESSIONNELLE' : 'PROFESSIONAL CORRESPONDENCE'}
          </p>
          <h2 className="font-display text-4xl sm:text-5xl font-semibold mt-2" style={{ color: 'var(--lux-ink)' }}>
            Let&apos;s Connect
            <span className="editorial-italic font-normal text-2xl sm:text-3xl ml-3" style={{ color: 'var(--lux-primary)' }}>
              — {lang === 'fr' ? 'Écrivons la suite' : 'Start a conversation'}
            </span>
          </h2>
          <p className="text-sm sm:text-base mt-3 leading-relaxed" style={{ color: 'var(--lux-ink-muted)' }}>
            {lang === 'fr'
              ? 'Disponible pour un stage PFE de 4 mois dès le 1er février 2027 (Actuariat, Finance Quantitative, Gestion des Risques, Contrôle Interne ou Ingénierie Financière).'
              : 'Available for a 4-month PFE internship starting February 1, 2027 (Actuarial Science, Quantitative Finance, Risk Management, Internal Control, or Financial Engineering).'}
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* LEFT: Interactive Digital Envelope & Correspondence Stationery */}
          <div className="lg:col-span-7">
            <div
              data-testid="digital-envelope"
              className="bento-card p-6 sm:p-8 relative overflow-hidden"
            >
              <MinimalBotanicalAccent className="w-28 h-28 absolute -bottom-4 -right-4 opacity-50" />

              {/* Top Stationery Masthead */}
              <div className="relative z-10 flex items-center justify-between gap-4 pb-5 border-b" style={{ borderColor: 'var(--lux-border)' }}>
                <div className="flex items-center gap-3">
                  <DrMonogram size={36} animated={animOn} />
                  <div>
                    <p className="text-[11px] font-mono uppercase tracking-[0.2em]" style={{ color: 'var(--lux-primary)' }}>
                      {lang === 'fr' ? 'CARTE DE CORRESPONDANCE' : 'CORRESPONDENCE CARD'}
                    </p>
                    <p className="text-xs" style={{ color: 'var(--lux-ink-muted)' }}>
                      {PROFILE.email}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  data-testid="envelope-toggle-btn"
                  onClick={() => {
                    setEnvelopeOpen((v) => !v);
                    setDispatchState('idle');
                  }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium border transition-all"
                  style={{
                    backgroundColor: 'var(--lux-surface-soft)',
                    borderColor: 'var(--lux-border-strong)',
                    color: 'var(--lux-ink)',
                  }}
                >
                  {envelopeOpen ? <Mail className="w-3.5 h-3.5" /> : <MailOpen className="w-3.5 h-3.5" />}
                  {envelopeOpen
                    ? lang === 'fr' ? 'Refermer' : 'Close'
                    : lang === 'fr' ? "Ouvrir l'enveloppe" : 'Open Envelope'}
                </button>
              </div>

              {/* Closed Interactive Digital Envelope State */}
              {!envelopeOpen ? (
                <div className="relative z-10 py-8 flex flex-col items-center text-center">
                  <button
                    type="button"
                    onClick={() => setEnvelopeOpen(true)}
                    className="group relative w-full max-w-md aspect-[16/10] rounded-2xl border transition-all duration-500 hover:shadow-luxury-glow focus:outline-none"
                    style={{
                      background: 'linear-gradient(155deg, var(--lux-surface-soft), var(--lux-surface-solid))',
                      borderColor: 'var(--lux-border-strong)',
                    }}
                    aria-label={lang === 'fr' ? "Ouvrir l'enveloppe digitale" : 'Open digital envelope'}
                  >
                    {/* Envelope Flap SVG */}
                    <svg viewBox="0 0 400 250" className="w-full h-full">
                      {/* Envelope body lines */}
                      <path
                        d="M12 238 L155 130 M388 238 L245 130"
                        stroke="var(--lux-border-strong)"
                        strokeWidth="1.2"
                      />
                      {/* Top Flap */}
                      <path
                        d="M8 12 L200 142 L392 12 Z"
                        fill="var(--lux-ballet)"
                        fillOpacity="0.48"
                        stroke="var(--lux-primary)"
                        strokeWidth="1.4"
                        className="transition-transform duration-500 origin-top group-hover:-translate-y-1.5"
                      />
                      {/* Wax Seal DR */}
                      <circle
                        cx="200"
                        cy="138"
                        r="28"
                        fill="var(--lux-primary-deep)"
                        stroke="var(--lux-champagne)"
                        strokeWidth="2.2"
                      />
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
                    </svg>
                  </button>

                  <p className="editorial-italic text-xl mt-5" style={{ color: 'var(--lux-ink)' }}>
                    {lang === 'fr'
                      ? "Cliquez sur le sceau pour ouvrir l'enveloppe de correspondance"
                      : 'Click the wax seal to open the correspondence envelope'}
                  </p>
                  <p className="text-xs mt-1.5 max-w-md" style={{ color: 'var(--lux-ink-muted)' }}>
                    {lang === 'fr'
                      ? 'Prépare un message structuré prêt à ouvrir dans votre messagerie ou à copier en un clic.'
                      : 'Prepares a structured message ready to open in your mail client or copy in one click.'}
                  </p>
                </div>
              ) : (
                /* Open Correspondence Form / Seal & Dispatch State */
                <div className="relative z-10 pt-6 space-y-5">
                  {dispatchState === 'sealing' ? (
                    <div className="py-12 text-center space-y-3">
                      <div
                        className="w-16 h-16 rounded-full mx-auto flex items-center justify-center animate-pulse"
                        style={{
                          background: 'linear-gradient(135deg, var(--lux-primary-deep), var(--lux-primary))',
                          color: '#FFF8F5',
                        }}
                      >
                        <Send className="w-7 h-7" />
                      </div>
                      <p className="editorial-italic text-2xl" style={{ color: 'var(--lux-ink)' }}>
                        {lang === 'fr' ? 'Fermeture du pli en cours…' : 'Sealing your correspondence…'}
                      </p>
                    </div>
                  ) : dispatchState === 'handed-off' ? (
                    <div
                      className="rounded-2xl p-6 border text-center space-y-4"
                      style={{
                        backgroundColor: 'var(--lux-surface-soft)',
                        borderColor: 'var(--lux-border-strong)',
                      }}
                    >
                      <div className="w-12 h-12 rounded-full mx-auto flex items-center justify-center bg-emerald-500/15 text-emerald-700 dark:text-emerald-300">
                        <Check className="w-6 h-6" />
                      </div>
                      <h3 className="font-display text-2xl font-semibold" style={{ color: 'var(--lux-ink)' }}>
                        {handoffMethod === 'copy'
                          ? lang === 'fr'
                            ? 'Message copié dans le presse-papiers'
                            : 'Message copied to clipboard'
                          : lang === 'fr'
                          ? 'Votre client mail s’ouvre avec le message pré-rempli'
                          : 'Your mail client is opening with the pre-filled message'}
                      </h3>
                      <p className="text-xs leading-relaxed max-w-md mx-auto" style={{ color: 'var(--lux-ink-muted)' }}>
                        {lang === 'fr'
                          ? 'Par transparence : ce site statique GitHub Pages ne dispose pas de serveur SMTP automatique. Confirmez simplement l’envoi depuis votre messagerie (ou collez le message copié) vers '
                          : 'For full transparency: this static GitHub Pages site does not send email automatically from a server. Simply click Send in your mail app (or paste your copied message) to '}
                        <strong className="font-mono">{PROFILE.email}</strong>.
                      </p>
                      <div className="flex flex-wrap justify-center gap-2.5 pt-1">
                        <a
                          href={mailtoHref}
                          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold text-white"
                          style={{ background: 'linear-gradient(135deg, var(--lux-primary-deep), var(--lux-primary))' }}
                        >
                          <Mail className="w-3.5 h-3.5" />
                          {lang === 'fr' ? 'Rouvrir le client mail' : 'Reopen mail client'}
                        </a>
                        <button
                          type="button"
                          onClick={() => setDispatchState('idle')}
                          className="px-4 py-2 rounded-full text-xs font-medium border"
                          style={{ borderColor: 'var(--lux-border-strong)', color: 'var(--lux-ink)' }}
                        >
                          {lang === 'fr' ? 'Modifier le message' : 'Edit message'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      {/* Intention Chips */}
                      <div>
                        <label className="block text-[11px] font-mono uppercase tracking-wider mb-2" style={{ color: 'var(--lux-primary)' }}>
                          {lang === 'fr' ? 'Objet de la correspondance' : 'Purpose of correspondence'}
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {INTENTIONS.map((item) => {
                            const active = item.id === intentionId;
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setIntentionId(item.id)}
                                className="px-3 py-1.5 rounded-full text-xs font-medium border transition-all"
                                style={{
                                  backgroundColor: active ? 'var(--lux-primary-deep)' : 'var(--lux-surface-soft)',
                                  borderColor: active ? 'var(--lux-primary-deep)' : 'var(--lux-border)',
                                  color: active ? '#FFF8F5' : 'var(--lux-ink)',
                                }}
                              >
                                {item[lang]}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {/* Form Inputs */}
                      <div className="grid sm:grid-cols-2 gap-3.5">
                        <div>
                          <label className="block text-xs font-medium mb-1" style={{ color: 'var(--lux-ink-muted)' }}>
                            {lang === 'fr' ? 'Votre nom *' : 'Your name *'}
                          </label>
                          <input
                            type="text"
                            value={senderName}
                            onChange={(e) => setSenderName(e.target.value)}
                            placeholder={lang === 'fr' ? 'Ex. Salma Benali' : 'e.g. Salma Benali'}
                            className="w-full px-3.5 py-2.5 rounded-xl text-sm border bg-transparent focus:outline-none"
                            style={{ borderColor: 'var(--lux-border-strong)', color: 'var(--lux-ink)' }}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1" style={{ color: 'var(--lux-ink-muted)' }}>
                            {lang === 'fr' ? 'Votre email *' : 'Your email *'}
                          </label>
                          <input
                            type="email"
                            value={senderEmail}
                            onChange={(e) => setSenderEmail(e.target.value)}
                            placeholder="nom@entreprise.com"
                            className="w-full px-3.5 py-2.5 rounded-xl text-sm border bg-transparent focus:outline-none"
                            style={{ borderColor: 'var(--lux-border-strong)', color: 'var(--lux-ink)' }}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1" style={{ color: 'var(--lux-ink-muted)' }}>
                            {lang === 'fr' ? 'Organisation (optionnel)' : 'Organization (optional)'}
                          </label>
                          <input
                            type="text"
                            value={organization}
                            onChange={(e) => setOrganization(e.target.value)}
                            placeholder={lang === 'fr' ? 'Banque, Assurance, Cabinet…' : 'Bank, Insurer, Advisory…'}
                            className="w-full px-3.5 py-2.5 rounded-xl text-sm border bg-transparent focus:outline-none"
                            style={{ borderColor: 'var(--lux-border)', color: 'var(--lux-ink)' }}
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1" style={{ color: 'var(--lux-ink-muted)' }}>
                            {lang === 'fr' ? 'Sujet / Poste' : 'Topic / Role'}
                          </label>
                          <input
                            type="text"
                            value={topic}
                            onChange={(e) => setTopic(e.target.value)}
                            placeholder={lang === 'fr' ? 'Stage PFE Actuariat / Risques' : 'Actuarial / Risk PFE Internship'}
                            className="w-full px-3.5 py-2.5 rounded-xl text-sm border bg-transparent focus:outline-none"
                            style={{ borderColor: 'var(--lux-border)', color: 'var(--lux-ink)' }}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium mb-1" style={{ color: 'var(--lux-ink-muted)' }}>
                          {lang === 'fr' ? 'Votre message *' : 'Your message *'}
                        </label>
                        <textarea
                          rows={4}
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          placeholder={
                            lang === 'fr'
                              ? 'Partagez les détails de votre opportunité, projet ou question…'
                              : 'Share details about your opportunity, project, or inquiry…'
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl text-sm border bg-transparent focus:outline-none resize-none"
                          style={{ borderColor: 'var(--lux-border-strong)', color: 'var(--lux-ink)' }}
                        />
                      </div>

                      {/* Signature + Dispatch Actions */}
                      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t" style={{ borderColor: 'var(--lux-border)' }}>
                        <HandwrittenSignature animated={false} className="h-9 opacity-85" />
                        <div className="flex flex-wrap items-center gap-2.5">
                          <button
                            type="button"
                            disabled={!isFormValid}
                            onClick={() => triggerDispatch('copy')}
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-medium border disabled:opacity-45 transition-all"
                            style={{
                              backgroundColor: 'var(--lux-surface-soft)',
                              borderColor: 'var(--lux-border-strong)',
                              color: 'var(--lux-ink)',
                            }}
                          >
                            {copiedMsg ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                            {lang === 'fr' ? 'Copier le message' : 'Copy message'}
                          </button>
                          <button
                            type="button"
                            disabled={!isFormValid}
                            onClick={() => triggerDispatch('mailto')}
                            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold text-white disabled:opacity-45 transition-all hover:shadow-luxury-glow"
                            style={{
                              background: 'linear-gradient(135deg, var(--lux-primary-deep), var(--lux-primary))',
                            }}
                          >
                            <Send className="w-3.5 h-3.5" />
                            {lang === 'fr' ? 'Sceller & ouvrir mon mail' : 'Seal & open mail client'}
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* RIGHT: Digital Business Card, QR Code, vCard & CV */}
          <div className="lg:col-span-5 space-y-5">
            <div className="bento-card p-6 sm:p-7 space-y-5">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span
                    className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase tracking-[0.22em]"
                    style={{ color: 'var(--lux-primary)' }}
                  >
                    <Sparkles className="w-3 h-3" />
                    {lang === 'fr' ? 'CARTE DE VISITE DIGITALE' : 'DIGITAL BUSINESS CARD'}
                  </span>
                  <h3 className="font-display text-3xl font-semibold mt-1" style={{ color: 'var(--lux-ink)' }}>
                    Douae Rahmani
                  </h3>
                  <p className="text-xs mt-0.5" style={{ color: 'var(--lux-ink-muted)' }}>
                    {PROFILE.role[lang]}
                  </p>
                  <p className="text-xs font-mono mt-1" style={{ color: 'var(--lux-champagne)' }}>
                    EMSI Tanger · {PROFILE.location[lang]}
                  </p>
                </div>

                {/* Live QR Code */}
                <div
                  className="p-2 rounded-xl border bg-white shrink-0"
                  style={{ borderColor: 'var(--lux-border-strong)' }}
                  title={PORTFOLIO_URL}
                >
                  <QrCodeSvg value={PORTFOLIO_URL} size={84} />
                </div>
              </div>

              {/* Direct Professional Links (NO phone / NO street address) */}
              <div className="space-y-2.5 pt-2 border-t" style={{ borderColor: 'var(--lux-border)' }}>
                <div className="flex items-center justify-between gap-2 text-sm">
                  <a
                    href={`mailto:${PROFILE.email}`}
                    className="inline-flex items-center gap-2 font-mono text-xs sm:text-sm hover:underline truncate"
                    style={{ color: 'var(--lux-ink)' }}
                  >
                    <Mail className="w-4 h-4 shrink-0" style={{ color: 'var(--lux-primary)' }} />
                    {PROFILE.email}
                  </a>
                  <button
                    type="button"
                    onClick={copyEmail}
                    className="px-2.5 py-1 rounded-full text-[11px] font-mono border shrink-0"
                    style={{ borderColor: 'var(--lux-border)', color: 'var(--lux-ink-muted)' }}
                  >
                    {copiedEmail ? '✓' : lang === 'fr' ? 'Copier' : 'Copy'}
                  </button>
                </div>

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <a
                    href={PROFILE.linkedin}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium border transition-colors"
                    style={{
                      backgroundColor: 'var(--lux-surface-soft)',
                      borderColor: 'var(--lux-border)',
                      color: 'var(--lux-ink)',
                    }}
                  >
                    <Linkedin className="w-3.5 h-3.5" style={{ color: 'var(--lux-primary)' }} />
                    LinkedIn
                    <ExternalLink className="w-3 h-3 opacity-60" />
                  </a>
                  <a
                    href={PROFILE.github}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium border transition-colors"
                    style={{
                      backgroundColor: 'var(--lux-surface-soft)',
                      borderColor: 'var(--lux-border)',
                      color: 'var(--lux-ink)',
                    }}
                  >
                    <Github className="w-3.5 h-3.5" style={{ color: 'var(--lux-primary)' }} />
                    GitHub
                    <ExternalLink className="w-3 h-3 opacity-60" />
                  </a>
                </div>
              </div>

              {/* Action Pills: Download CV + Download vCard */}
              <div className="grid grid-cols-2 gap-2.5 pt-2">
                <a
                  href={`${base}CV_Douae_RAHMANI.pdf`}
                  download="CV_Douae_RAHMANI.pdf"
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-semibold text-white transition-all hover:shadow-luxury-glow"
                  style={{ background: 'linear-gradient(135deg, var(--lux-primary-deep), var(--lux-primary))' }}
                >
                  <Download className="w-3.5 h-3.5" />
                  {lang === 'fr' ? 'Télécharger CV' : 'Download CV'}
                </a>
                <button
                  type="button"
                  onClick={downloadVCard}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full text-xs font-medium border transition-colors"
                  style={{
                    backgroundColor: 'var(--lux-surface-soft)',
                    borderColor: 'var(--lux-border-strong)',
                    color: 'var(--lux-ink)',
                  }}
                >
                  <Contact className="w-3.5 h-3.5" style={{ color: 'var(--lux-primary)' }} />
                  vCard (.vcf)
                </button>
              </div>
            </div>

            {/* Editorial Footer Signature */}
            <div className="px-2 flex items-center justify-between text-xs" style={{ color: 'var(--lux-ink-muted)' }}>
              <span className="editorial-italic text-base" style={{ color: 'var(--lux-primary)' }}>
                Beauty in design. Intelligence in data.
              </span>
              <span className="font-mono text-[11px]">© {new Date().getFullYear()} Douae Rahmani</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
