import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Contact,
  Copy,
  Download,
  ExternalLink,
  Github,
  Linkedin,
  Mail,
  Send,
  Sparkles,
} from 'lucide-react';
import { usePortfolioStore } from '../store/PortfolioStore';
import { Lang } from '../data/types';
import { QrCodeSvg } from './QrCodeSvg';

interface FooterContactProps {
  lang: Lang;
}

const PORTFOLIO_URL = 'https://rahmanidouae2005-source.github.io/douae-portfolio/';

const INTENTIONS = [
  { id: 'recruitment', fr: 'Opportunité de recrutement', en: 'Recruitment opportunity' },
  { id: 'internship', fr: 'Opportunité de stage PFE', en: 'Internship opportunity (PFE)' },
  { id: 'pro-collab', fr: 'Collaboration professionnelle', en: 'Professional collaboration' },
  { id: 'academic', fr: 'Collaboration académique', en: 'Academic collaboration' },
  { id: 'fin-project', fr: 'Projet financier / actuariel', en: 'Financial / actuarial project' },
  { id: 'general', fr: 'Question générale', en: 'General inquiry' },
] as const;

export const FooterContact: React.FC<FooterContactProps> = ({ lang }) => {
  const { data } = usePortfolioStore();
  const PROFILE = data.profile;
  const [step, setStep] = useState<1 | 2 | 3>(1);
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
  const isStep2Valid = senderName.trim().length >= 2 && isEmailValid && message.trim().length >= 8;

  const formattedSubject = useMemo(() => {
    const prefix = activeIntention[lang];
    return topic.trim() ? `[${prefix}] ${topic.trim()}` : `[${prefix}] — ${senderName.trim() || 'Portfolio Contact'}`;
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
    setTimeout(() => setCopiedEmail(false), 2000);
  };

  const copyFormatted = () => {
    navigator.clipboard?.writeText(`${formattedSubject}\n\n${formattedBody}`).catch(() => {});
    setCopiedMsg(true);
    setTimeout(() => setCopiedMsg(false), 2000);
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
      `NOTE:LinkedIn: ${PROFILE.linkedin} | Stage PFE 4 mois dès le 1er février 2027`,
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
    <footer id="contact" className="pt-20 pb-14 border-t border-slate-200/70 dark:border-slate-800/80 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          {/* Interactive Conversational Contact Flow */}
          <div className="lg:col-span-7 bento-card p-6 sm:p-8 space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-600 dark:text-cyan-300 text-xs font-semibold mb-3">
                <Sparkles className="w-3.5 h-3.5" />
                <span>{lang === 'fr' ? 'Expérience Contact Interactive' : 'Interactive Contact Experience'}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-white">
                {lang === 'fr'
                  ? 'Construisons quelque chose d’utile ensemble.'
                  : 'Let’s build something meaningful together.'}
              </h2>
              <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
                {PROFILE.availability[lang]}
              </p>
            </div>

            {/* Step Progress Bar */}
            <div className="space-y-2">
              <div className="flex justify-between text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                <span className={step >= 1 ? 'text-cyan-500' : ''}>1. {lang === 'fr' ? 'Intention' : 'Intent'}</span>
                <span className={step >= 2 ? 'text-cyan-500' : ''}>2. {lang === 'fr' ? 'Détails' : 'Details'}</span>
                <span className={step >= 3 ? 'text-cyan-500' : ''}>3. {lang === 'fr' ? 'Envoi' : 'Send'}</span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-cyan-400 to-indigo-400 transition-all duration-300"
                  style={{ width: `${(step / 3) * 100}%` }}
                />
              </div>
            </div>

            {/* STEP 1 */}
            {step === 1 && (
              <div className="space-y-4">
                <div className="text-sm font-medium text-slate-800 dark:text-slate-200">
                  {lang === 'fr'
                    ? 'Quel est l’objet de votre prise de contact ?'
                    : 'What brings you here today?'}
                </div>
                <div className="grid sm:grid-cols-2 gap-2.5">
                  {INTENTIONS.map((item) => {
                    const active = intentionId === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setIntentionId(item.id)}
                        className={`p-3.5 rounded-xl border text-left text-xs sm:text-sm font-medium transition ${
                          active
                            ? 'border-cyan-400 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300'
                            : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-cyan-400/40'
                        }`}
                      >
                        {item[lang]}
                      </button>
                    );
                  })}
                </div>
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold transition"
                  >
                    {lang === 'fr' ? 'Continuer' : 'Continue'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <div className="space-y-4">
                <div className="text-xs font-semibold text-cyan-500">
                  {activeIntention[lang]}
                </div>
                <div className="grid sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      {lang === 'fr' ? 'Votre nom *' : 'Your name *'}
                    </label>
                    <input
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder={lang === 'fr' ? 'Prénom Nom' : 'Full name'}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      {lang === 'fr' ? 'Email professionnel *' : 'Email *'}
                    </label>
                    <input
                      type="email"
                      value={senderEmail}
                      onChange={(e) => setSenderEmail(e.target.value)}
                      placeholder="nom@entreprise.com"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      {lang === 'fr' ? 'Organisation / École' : 'Organization / University'}
                    </label>
                    <input
                      type="text"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder={lang === 'fr' ? 'Banque, Assureur, Cabinet...' : 'Bank, Insurer, Firm...'}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                      {lang === 'fr' ? 'Poste / Sujet' : 'Role / Topic'}
                    </label>
                    <input
                      type="text"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      placeholder={lang === 'fr' ? 'Ex. Stage PFE Actuariat / Risques' : 'e.g. Actuarial / Risk PFE'}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                    {lang === 'fr' ? 'Votre message * (min. 8 caractères)' : 'Your message * (min. 8 chars)'}
                  </label>
                  <textarea
                    rows={3}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={
                      lang === 'fr'
                        ? 'Précisez les missions, la période ou le sujet d’échange...'
                        : 'Share the role, timeline, or collaboration details...'
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-100 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-sm text-slate-900 dark:text-white focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    {lang === 'fr' ? 'Retour' : 'Back'}
                  </button>
                  <button
                    type="button"
                    disabled={!isStep2Valid}
                    onClick={() => setStep(3)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 disabled:opacity-40 disabled:cursor-not-allowed text-slate-950 text-xs font-semibold transition"
                  >
                    {lang === 'fr' ? 'Prévisualiser le message' : 'Review Message'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-slate-100/80 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 text-xs space-y-2">
                  <div className="font-semibold text-slate-900 dark:text-white">
                    {lang === 'fr' ? 'Objet :' : 'Subject:'} {formattedSubject}
                  </div>
                  <pre className="whitespace-pre-wrap font-sans text-slate-600 dark:text-slate-300 leading-relaxed">
                    {formattedBody}
                  </pre>
                </div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    {lang === 'fr' ? 'Modifier' : 'Edit'}
                  </button>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={copyFormatted}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:border-cyan-400 transition"
                    >
                      {copiedMsg ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedMsg
                        ? lang === 'fr'
                          ? 'Message copié'
                          : 'Copied'
                        : lang === 'fr'
                        ? 'Copier le message'
                        : 'Copy message'}
                    </button>
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-semibold transition"
                    >
                      <Send className="w-3.5 h-3.5" />
                      {lang === 'fr' ? 'Ouvrir dans ma messagerie' : 'Open in Email App'}
                    </a>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500">
                  {lang === 'fr'
                    ? 'Site statique GitHub Pages : l’envoi s’effectue directement via votre messagerie (mailto:) ou par copie directe, sans stockage serveur tiers.'
                    : 'Static GitHub Pages site: sends directly via your email client (mailto:) or clipboard copy, with zero third-party server storage.'}
                </p>
              </div>
            )}
          </div>

          {/* Digital Business Card with Real Scannable QR Code + vCard */}
          <div className="lg:col-span-5 bento-card p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-cyan-500">
                  {lang === 'fr' ? 'Carte de Visite Digitale' : 'Digital Business Card'}
                </div>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-0.5">
                  {PROFILE.name}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                  {PROFILE.role[lang]}
                </p>
              </div>
              <QrCodeSvg
                value={PORTFOLIO_URL}
                size={104}
                label="Portfolio QR Code"
              />
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-3 rounded-xl bg-slate-100/80 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800">
                <span className="flex items-center gap-2 text-slate-800 dark:text-slate-200 font-mono truncate">
                  <Mail className="w-4 h-4 text-cyan-400 shrink-0" />
                  {PROFILE.email}
                </span>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-cyan-500/15 text-cyan-600 dark:text-cyan-300 font-semibold shrink-0"
                >
                  {copiedEmail ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  {copiedEmail ? (lang === 'fr' ? 'Copié' : 'Copied') : lang === 'fr' ? 'Copier' : 'Copy'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={`${base}CV_Douae_RAHMANI.pdf`}
                  download
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-semibold transition"
                >
                  <Download className="w-4 h-4" />
                  {lang === 'fr' ? 'CV PDF' : 'Resume PDF'}
                </a>
                <button
                  type="button"
                  onClick={downloadVCard}
                  className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border border-indigo-400/50 bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 hover:bg-indigo-500/20 font-semibold transition"
                >
                  <Contact className="w-4 h-4" />
                  {lang === 'fr' ? 'vCard (.vcf)' : 'vCard (.vcf)'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={PROFILE.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-cyan-400 transition"
                >
                  <Linkedin className="w-3.5 h-3.5 text-cyan-400" />
                  LinkedIn
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </a>
                <a
                  href={PROFILE.github}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-cyan-400 transition"
                >
                  <Github className="w-3.5 h-3.5 text-indigo-400" />
                  GitHub
                  <ExternalLink className="w-3 h-3 opacity-60" />
                </a>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-200/70 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-500">
              <span>{PROFILE.location[lang]}</span>
              <span>© {new Date().getFullYear()} {PROFILE.name}</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};
