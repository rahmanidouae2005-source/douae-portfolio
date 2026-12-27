import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Columns2,
  FileSearch,
  FileText,
  Pin,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Lang } from '../../data/types';
import { ArcadeSettings } from '../../utils/gamification';
import { playAlert, playClick, playSuccess, triggerHaptic } from '../../utils/soundFx';

interface FraudDetectiveGameProps {
  lang: Lang;
  settings: ArcadeSettings;
  onExit: () => void;
  onComplete: (result: { score: number; xp: number; won: boolean }) => void;
  onSelectProject: (projectId: string) => void;
}

interface DossierDoc {
  id: string;
  code: string;
  title: { fr: string; en: string };
  date: string;
  summary: { fr: string; en: string };
  fields: { label: string; value: string; suspicious?: boolean; clueNote?: { fr: string; en: string } }[];
}

const DOSSIER_DOCS: DossierDoc[] = [
  {
    id: 'inv-408',
    code: 'DOC-01',
    title: { fr: 'Facture #F-408 (Fournisseur NordLog)', en: 'Invoice #F-408 (Vendor NordLog)' },
    date: '04/11/2026',
    summary: {
      fr: 'Prestation logistique mensuelle enregistrée deux fois sous #F-408 et #F-408-BIS.',
      en: 'Monthly logistics invoice entered twice as #F-408 and #F-408-BIS.',
    },
    fields: [
      { label: 'Référence', value: 'F-408 & F-408-BIS (même bon de livraison BL-882)', suspicious: true, clueNote: { fr: 'Doublon exact sur le même bon de livraison !', en: 'Exact duplicate referencing the same delivery note!' } },
      { label: 'Montant TTC', value: '48 500 MAD × 2 = 97 000 MAD', suspicious: true, clueNote: { fr: 'Chacune juste sous le seuil de 50 000 MAD.', en: 'Each split just below the 50,000 MAD threshold.' } },
      { label: 'RIB habituel', value: 'MA64 011 780 0000 1299 4410 88' },
    ],
  },
  {
    id: 'gl-912',
    code: 'DOC-02',
    title: { fr: 'Écriture comptable #EC-912', en: 'Accounting Entry #EC-912' },
    date: '06/11/2026',
    summary: {
      fr: 'Saisie manuelle des deux factures sur le compte 61425 (Transports) à 24 h d’intervalle.',
      en: 'Manual journal entry of both invoices to account 61425 (Transport) 24 hours apart.',
    },
    fields: [
      { label: 'Compte', value: '61425 — Transports sur achats' },
      { label: 'Saisie', value: '06/11 : 48 500 MAD · 07/11 : 48 500 MAD', suspicious: true, clueNote: { fr: 'Deux écritures identiques sans contrôle de doublon ERP.', en: 'Two identical entries with no ERP duplicate check.' } },
      { label: 'Validation', value: 'Opérateur Achats uniquement (pas de visa DAF)' },
    ],
  },
  {
    id: 'bank-stmt',
    code: 'DOC-03',
    title: { fr: 'Relevé bancaire (Novembre)', en: 'Bank Statement (November)' },
    date: '10/11/2026',
    summary: {
      fr: 'Deux virements de 48 500 MAD exécutés, dont le second vers un RIB inconnu.',
      en: 'Two 48,500 MAD wires executed, with the second routed to an unverified IBAN.',
    },
    fields: [
      { label: 'Virement #1 (08/11)', value: '48 500 MAD → MA64 011 ... 4410 88 (NordLog habituel)' },
      { label: 'Virement #2 (10/11)', value: '48 500 MAD → MA64 022 990 0000 8812 0091 14', suspicious: true, clueNote: { fr: 'RIB différent du fichier fournisseur certifié !', en: 'Bank account differs from certified vendor master file!' } },
    ],
  },
  {
    id: 'pay-77',
    code: 'DOC-04',
    title: { fr: 'Ordre de paiement #OP-77', en: 'Payment Order #OP-77' },
    date: '09/11/2026',
    summary: {
      fr: 'Ordre fractionné en deux tranches de 48 500 MAD pour éviter la double signature DAF.',
      en: 'Order split into two 48,500 MAD tranches to bypass CFO dual-signature.',
    },
    fields: [
      { label: 'Montant unitaire', value: '48 500 MAD (seuil DAF = 50 000 MAD)', suspicious: true, clueNote: { fr: 'Fractionnement intentionnel sous le seuil de contrôle.', en: 'Intentional split just beneath the approval threshold.' } },
      { label: 'Signataire', value: 'Responsable Achats seul (cumul création + validation)' },
    ],
  },
  {
    id: 'email-rib',
    code: 'DOC-05',
    title: { fr: 'Courriel interne — Changement de RIB', en: 'Internal Email — IBAN Change' },
    date: '09/11/2026',
    summary: {
      fr: 'Demande urgente reçue d’un domaine sosie (nord1og-ma.com) sans contre-appel téléphonique.',
      en: 'Urgent request from lookalike domain (nord1og-ma.com) with no callback verification.',
    },
    fields: [
      { label: 'Expéditeur', value: 'facturation@nord1og-ma.com (chiffre "1" au lieu de "l")', suspicious: true, clueNote: { fr: 'Usurpation de domaine (fraude au faux fournisseur) !', en: 'Lookalike domain spoofing (vendor impersonation fraud)!' } },
      { label: 'Vérification', value: 'Aucune — RIB modifié directement avant virement', suspicious: true, clueNote: { fr: 'Aucun contre-appel ni justificatif bancaire signé.', en: 'No independent callback or certified bank letter.' } },
    ],
  },
  {
    id: 'auth-matrix',
    code: 'DOC-06',
    title: { fr: 'Matrice d’autorisation & Procédure', en: 'Authorization Matrix & Policy' },
    date: 'Procédure v2.4',
    summary: {
      fr: 'Règles internes : double signature obligatoire >= 50 000 MAD, contre-appel obligatoire pour tout nouveau RIB.',
      en: 'Internal rules: dual approval required >= 50,000 MAD, mandatory callback for any IBAN change.',
    },
    fields: [
      { label: 'Seuil double signature', value: '>= 50 000 MAD (Visa DAF + Trésorerie)' },
      { label: 'Changement de RIB', value: 'Contre-appel obligatoire + validation indépendante DAF' },
      { label: 'Séparation des tâches', value: 'L’acheteur ne peut jamais modifier le RIB ni valider le paiement' },
    ],
  },
];

interface AnomalyEvidence {
  id: string;
  isReal: boolean;
  label: { fr: string; en: string };
  docRef: string;
}

const EVIDENCE_CARDS: AnomalyEvidence[] = [
  {
    id: 'dup-invoice',
    isReal: true,
    docRef: 'DOC-01 + DOC-02',
    label: { fr: 'Double facturation (#F-408 & #F-408-BIS sur même BL-882)', en: 'Duplicate invoicing (#F-408 & #F-408-BIS on same BL-882)' },
  },
  {
    id: 'threshold-split',
    isReal: true,
    docRef: 'DOC-04 + DOC-06',
    label: { fr: 'Fractionnement à 48 500 MAD pour contourner le seuil DAF (50 000 MAD)', en: 'Splitting at 48,500 MAD to bypass the 50,000 MAD CFO threshold' },
  },
  {
    id: 'rib-spoof',
    isReal: true,
    docRef: 'DOC-03 + DOC-05',
    label: { fr: 'Changement de RIB non vérifié via domaine sosie (nord1og-ma.com)', en: 'Unverified IBAN switch from spoofed domain (nord1og-ma.com)' },
  },
  {
    id: 'normal-vat',
    isReal: false,
    docRef: 'DOC-02',
    label: { fr: 'Imputation normale sur le compte 61425 Transports', en: 'Standard posting to account 61425 Transport' },
  },
  {
    id: 'normal-wire1',
    isReal: false,
    docRef: 'DOC-03',
    label: { fr: 'Premier virement sur le RIB historique certifié de NordLog', en: 'First wire to NordLog’s certified historical IBAN' },
  },
];

const REMEDIATIONS = [
  {
    id: 'coso-full',
    correct: true,
    label: {
      fr: 'Séparation stricte des tâches + blocage ERP des doublons + contre-appel indépendant sur tout changement de RIB',
      en: 'Strict Segregation of Duties + ERP duplicate block + independent callback on any IBAN change',
    },
  },
  {
    id: 'raise-limit',
    correct: false,
    label: {
      fr: 'Relever le seuil d’autorisation à 150 000 MAD pour accélérer les paiements',
      en: 'Raise approval threshold to 150,000 MAD to speed up payments',
    },
  },
  {
    id: 'email-only',
    correct: false,
    label: {
      fr: 'Se fier uniquement aux e-mails marqués « Urgent » du fournisseur',
      en: 'Rely solely on supplier emails marked "Urgent"',
    },
  },
];

export const FraudDetectiveGame: React.FC<FraudDetectiveGameProps> = ({
  lang,
  settings,
  onExit,
  onComplete,
  onSelectProject,
}) => {
  const [viewMode, setViewMode] = useState<'inspect' | 'compare' | 'timeline'>('inspect');
  const [docA, setDocA] = useState<string>('inv-408');
  const [docB, setDocB] = useState<string>('bank-stmt');
  const [magnifierOn, setMagnifierOn] = useState<boolean>(false);
  const [pinnedIds, setPinnedIds] = useState<string[]>([]);
  const [remediation, setRemediation] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState<boolean>(false);
  const [score, setScore] = useState<number>(0);

  const selectedDocA = DOSSIER_DOCS.find((d) => d.id === docA) || DOSSIER_DOCS[0];
  const selectedDocB = DOSSIER_DOCS.find((d) => d.id === docB) || DOSSIER_DOCS[2];

  const togglePin = (id: string) => {
    playClick(settings.soundEnabled);
    triggerHaptic(settings.hapticEnabled, 14);
    setPinnedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleDropOnBoard = (e: React.DragEvent) => {
    e.preventDefault();
    const id = e.dataTransfer.getData('text/plain');
    if (id && !pinnedIds.includes(id)) {
      togglePin(id);
    }
  };

  const handleSubmit = () => {
    const realIds = EVIDENCE_CARDS.filter((c) => c.isReal).map((c) => c.id);
    const truePositives = pinnedIds.filter((id) => realIds.includes(id)).length;
    const falsePositives = pinnedIds.filter((id) => !realIds.includes(id)).length;
    const rightRem = REMEDIATIONS.find((r) => r.id === remediation)?.correct ? 1 : 0;

    const computed = Math.max(
      15,
      Math.min(100, Math.round((truePositives / 3) * 70 - falsePositives * 15 + rightRem * 30))
    );
    const won = truePositives === 3 && falsePositives === 0 && rightRem === 1;
    setScore(computed);
    setSubmitted(true);
    if (won) playSuccess(settings.soundEnabled);
    else playAlert(settings.soundEnabled);
    triggerHaptic(settings.hapticEnabled, won ? [20, 40, 20] : 30);
    onComplete({ score: computed, xp: Math.round(computed * 1.25), won });
  };

  const resetCase = () => {
    setPinnedIds([]);
    setRemediation(null);
    setSubmitted(false);
    setScore(0);
    setMagnifierOn(false);
  };

  const renderDocCard = (doc: DossierDoc) => (
    <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/75 space-y-3">
      <div className="flex items-center justify-between gap-2">
        <span className="px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 font-mono text-[10px]">
          {doc.code}
        </span>
        <span className="text-[11px] font-mono text-slate-400">{doc.date}</span>
      </div>
      <div className="text-sm font-semibold text-white">{doc.title[lang]}</div>
      <p className="text-xs text-slate-400">{doc.summary[lang]}</p>
      <div className="space-y-2 pt-1">
        {doc.fields.map((f) => (
          <div
            key={f.label}
            className={`p-2.5 rounded-xl border text-xs transition ${
              magnifierOn && f.suspicious
                ? 'border-amber-400 bg-amber-500/15 text-amber-100'
                : 'border-slate-800 bg-slate-950/70 text-slate-200'
            }`}
          >
            <div className="text-[10px] font-mono uppercase text-slate-400">{f.label}</div>
            <div className="font-mono mt-0.5">{f.value}</div>
            {magnifierOn && f.suspicious && f.clueNote && (
              <div className="mt-1.5 text-[11px] text-amber-300 font-medium flex items-center gap-1">
                <Search className="w-3 h-3 shrink-0" />
                <span>{f.clueNote[lang]}</span>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="rounded-3xl border border-amber-500/30 bg-slate-950 text-white p-4 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onExit}
            className="p-2 rounded-lg border border-slate-800 text-slate-400 hover:text-white"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div>
            <div className="text-[10px] font-mono uppercase tracking-widest text-amber-400">
              THE FRAUD DETECTIVE · ATLAS NÉGOCE SARL ({lang === 'fr' ? 'DOSSIER 100 % FICTIF' : '100% FICTIONAL DOSSIER'})
            </div>
            <h3 className="text-lg font-display font-bold text-white">
              {lang === 'fr' ? 'Enquête Forensic & Contrôle Interne' : 'Forensic Audit & Internal Control Investigation'}
            </h3>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            data-testid="fraud-magnifier-btn"
            onClick={() => {
              playClick(settings.soundEnabled);
              setMagnifierOn((m) => !m);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border text-xs font-mono transition ${
              magnifierOn
                ? 'border-amber-400 bg-amber-500/20 text-amber-200'
                : 'border-slate-700 text-slate-300 hover:border-amber-400'
            }`}
          >
            <Search className="w-3.5 h-3.5" />
            <span>{lang === 'fr' ? (magnifierOn ? 'Loupe : Active' : 'Loupe Forensic') : magnifierOn ? 'Magnifier: ON' : 'Forensic Magnifier'}</span>
          </button>
          {(['inspect', 'compare', 'timeline'] as const).map((m) => (
            <button
              key={m}
              type="button"
              data-testid={`fraud-mode-${m}`}
              onClick={() => setViewMode(m)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-mono transition ${
                viewMode === m ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200' : 'border-slate-800 text-slate-400'
              }`}
            >
              {m === 'inspect' && <FileText className="w-3.5 h-3.5" />}
              {m === 'compare' && <Columns2 className="w-3.5 h-3.5" />}
              {m === 'timeline' && <Clock className="w-3.5 h-3.5" />}
              <span>
                {m === 'inspect'
                  ? lang === 'fr'
                    ? 'Pièces'
                    : 'Docs'
                  : m === 'compare'
                  ? lang === 'fr'
                    ? 'Comparer'
                    : 'Compare'
                  : lang === 'fr'
                  ? 'Chronologie'
                  : 'Timeline'}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Document Viewer Area */}
      {viewMode === 'inspect' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-4 space-y-2">
            {DOSSIER_DOCS.map((doc) => (
              <button
                key={doc.id}
                type="button"
                onClick={() => setDocA(doc.id)}
                className={`w-full text-left p-3 rounded-xl border transition ${
                  docA === doc.id
                    ? 'border-amber-400 bg-amber-500/15 text-white'
                    : 'border-slate-800 bg-slate-900/50 text-slate-300 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between text-[10px] font-mono text-amber-300">
                  <span>{doc.code}</span>
                  <span>{doc.date}</span>
                </div>
                <div className="text-xs font-semibold mt-0.5">{doc.title[lang]}</div>
              </button>
            ))}
          </div>
          <div className="lg:col-span-8">{renderDocCard(selectedDocA)}</div>
        </div>
      )}

      {viewMode === 'compare' && (
        <div className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              value={docA}
              onChange={(e) => setDocA(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-700 bg-slate-900 text-xs text-white"
            >
              {DOSSIER_DOCS.map((d) => (
                <option key={d.id} value={d.id}>
                  A · {d.code} — {d.title[lang]}
                </option>
              ))}
            </select>
            <select
              value={docB}
              onChange={(e) => setDocB(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-700 bg-slate-900 text-xs text-white"
            >
              {DOSSIER_DOCS.map((d) => (
                <option key={d.id} value={d.id}>
                  B · {d.code} — {d.title[lang]}
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {renderDocCard(selectedDocA)}
            {renderDocCard(selectedDocB)}
          </div>
        </div>
      )}

      {viewMode === 'timeline' && (
        <div className="p-4 rounded-2xl border border-slate-800 bg-slate-900/60 space-y-3">
          <div className="text-xs font-mono uppercase text-amber-300">
            {lang === 'fr' ? 'Chronologie des opérations suspectes' : 'Chronology of Suspect Operations'}
          </div>
          <div className="space-y-2.5 border-l-2 border-amber-500/40 pl-4">
            {DOSSIER_DOCS.map((d) => (
              <div key={d.id} className="text-xs">
                <span className="font-mono text-amber-300">{d.date}</span> ·{' '}
                <strong className="text-white">{d.title[lang]}</strong>
                <p className="text-slate-400 mt-0.5">{d.summary[lang]}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Interactive Investigation Board */}
      {!submitted ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 pt-2 border-t border-slate-800">
          <div className="lg:col-span-6 space-y-2.5">
            <div className="text-xs font-mono uppercase text-slate-400">
              {lang === 'fr'
                ? 'Indices disponibles (glissez-déposez ou cliquez pour épingler au tableau)'
                : 'Available Leads (drag-and-drop or click to pin to the board)'}
            </div>
            <div className="space-y-2">
              {EVIDENCE_CARDS.map((card) => {
                const pinned = pinnedIds.includes(card.id);
                return (
                  <button
                    key={card.id}
                    type="button"
                    draggable
                    data-testid={`fraud-ev-${card.id}`}
                    onDragStart={(e) => e.dataTransfer.setData('text/plain', card.id)}
                    onClick={() => togglePin(card.id)}
                    className={`w-full text-left p-3 rounded-xl border text-xs flex items-start justify-between gap-2 transition ${
                      pinned
                        ? 'border-amber-400 bg-amber-500/15 text-white'
                        : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:border-slate-600'
                    }`}
                  >
                    <div>
                      <span className="text-[10px] font-mono text-amber-300">{card.docRef}</span>
                      <div className="mt-0.5">{card.label[lang]}</div>
                    </div>
                    <Pin className={`w-3.5 h-3.5 shrink-0 mt-1 ${pinned ? 'text-amber-300' : 'text-slate-600'}`} />
                  </button>
                );
              })}
            </div>
          </div>

          <div
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDropOnBoard}
            className="lg:col-span-6 p-4 rounded-2xl border-2 border-dashed border-amber-500/35 bg-slate-900/40 space-y-4"
          >
            <div className="flex items-center justify-between">
              <div className="text-xs font-mono uppercase text-amber-300 flex items-center gap-1.5">
                <FileSearch className="w-4 h-4" />
                <span>{lang === 'fr' ? 'Tableau d’Enquête (3 anomalies à relier)' : 'Investigation Board (Link 3 Anomalies)'}</span>
              </div>
              <span className="text-xs font-mono text-slate-400">{pinnedIds.length} épinglé(s)</span>
            </div>

            {pinnedIds.length === 0 ? (
              <div className="py-6 text-center text-xs text-slate-500">
                {lang === 'fr'
                  ? 'Cliquez ou déposez ici les 3 anomalies réelles détectées dans les pièces.'
                  : 'Click or drop the 3 real anomalies detected across the documents here.'}
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {pinnedIds.map((id) => {
                  const ev = EVIDENCE_CARDS.find((c) => c.id === id);
                  return (
                    <span
                      key={id}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-500/20 border border-amber-500/40 text-amber-200 text-[11px]"
                    >
                      {ev?.docRef} · {ev?.label[lang].slice(0, 32)}…
                    </span>
                  );
                })}
              </div>
            )}

            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="text-xs font-semibold text-slate-200">
                {lang === 'fr' ? 'Mesure corrective COSO prioritaire :' : 'Priority COSO Corrective Control:'}
              </div>
              {REMEDIATIONS.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  data-testid={`fraud-rem-${r.id}`}
                  onClick={() => setRemediation(r.id)}
                  className={`w-full text-left p-2.5 rounded-xl border text-xs transition ${
                    remediation === r.id
                      ? 'border-cyan-400 bg-cyan-500/15 text-white'
                      : 'border-slate-800 bg-slate-950/60 text-slate-300'
                  }`}
                >
                  {r.label[lang]}
                </button>
              ))}
            </div>

            <button
              type="button"
              data-testid="fraud-submit-btn"
              disabled={pinnedIds.length === 0 || !remediation}
              onClick={handleSubmit}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500 disabled:opacity-40 hover:bg-amber-400 text-slate-950 font-semibold text-xs transition"
            >
              <ShieldCheck className="w-4 h-4" />
              <span>{lang === 'fr' ? 'Soumettre le rapport d’audit' : 'Submit Forensic Report'}</span>
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-3 border-t border-slate-800">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center gap-2 text-emerald-400 font-mono text-xs">
              <CheckCircle2 className="w-4 h-4" />
              <span>
                {lang === 'fr' ? `Rapport évalué · Score : ${score}/100` : `Report Evaluated · Score: ${score}/100`}
              </span>
            </div>
            <h4 className="text-lg font-bold text-white">
              {lang === 'fr' ? 'Correction argumentée & Principes COSO' : 'Argued Correction & COSO Principles'}
            </h4>
            <ul className="space-y-2 text-xs text-slate-300 list-disc pl-4">
              <li>
                <strong className="text-white">Double facturation (#F-408 / #F-408-BIS)</strong> : même bon de livraison BL-882 facturé deux fois (contrôle préventif manquant dans l’ERP).
              </li>
              <li>
                <strong className="text-white">Fractionnement sous seuil (48 500 MAD &lt; 50 000 MAD)</strong> : contournement volontaire de la matrice d’autorisation DAF.
              </li>
              <li>
                <strong className="text-white">Fraude au faux fournisseur (nord1og-ma.com)</strong> : changement de RIB accepté sans contre-appel indépendant ni séparation des tâches (principe COSO 10 &amp; 12).
              </li>
            </ul>
            <div className="flex flex-wrap gap-2 pt-2">
              <button
                type="button"
                onClick={resetCase}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-700 text-xs font-semibold hover:border-amber-400"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{lang === 'fr' ? 'Rejouer l’enquête' : 'Replay Investigation'}</span>
              </button>
              {[
                { id: 'dri', label: 'Stage DRI Tanger (Contrôle fiscal)' },
                { id: 'stm', label: 'Stage STM (Comptabilité & pièces)' },
                { id: 'tmsa', label: 'Stage TMSA (Risques & Gouvernance)' },
              ].map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectProject(p.id)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-cyan-500/15 border border-cyan-500/35 text-cyan-200 text-xs hover:bg-cyan-500/25"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>{p.label}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              ))}
            </div>
          </div>

          {/* 5x5 Risk Heat Map */}
          <div className="lg:col-span-5 p-4 rounded-2xl border border-slate-800 bg-slate-900/70 space-y-2">
            <div className="text-xs font-mono uppercase text-amber-300">
              {lang === 'fr' ? 'Cartographie des Risques 5×5 (Probabilité × Impact)' : '5×5 Risk Heat Map (Likelihood × Impact)'}
            </div>
            <div className="grid grid-cols-5 gap-1">
              {Array.from({ length: 25 }).map((_, idx) => {
                const row = 5 - Math.floor(idx / 5); // impact 5..1
                const col = (idx % 5) + 1; // likelihood 1..5
                const severity = row * col;
                const bg =
                  severity >= 15
                    ? 'bg-rose-500/35 border-rose-500/50'
                    : severity >= 8
                    ? 'bg-amber-500/25 border-amber-500/40'
                    : 'bg-emerald-500/20 border-emerald-500/35';
                const marker =
                  row === 5 && col === 4
                    ? 'RIB'
                    : row === 4 && col === 4
                    ? 'DUP'
                    : row === 4 && col === 3
                    ? 'SEUIL'
                    : '';
                return (
                  <div
                    key={idx}
                    className={`h-9 rounded border flex items-center justify-center text-[9px] font-mono font-bold ${bg}`}
                  >
                    {marker}
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between text-[10px] font-mono text-slate-400">
              <span>RIB = Faux RIB (20/25)</span>
              <span>DUP = Doublon (16/25)</span>
              <span>SEUIL = Split (12/25)</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default FraudDetectiveGame;
