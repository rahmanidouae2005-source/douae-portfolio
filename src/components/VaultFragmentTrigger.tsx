import React from 'react';
import { KeyRound, Check } from 'lucide-react';
import { Lang } from '../data/types';
import { VaultFragmentId } from '../utils/gamification';

interface VaultFragmentTriggerProps {
  fragmentId: VaultFragmentId;
  code: string;
  collected: boolean;
  lang: Lang;
  onCollect: (id: VaultFragmentId) => void;
  className?: string;
}

export const VaultFragmentTrigger: React.FC<VaultFragmentTriggerProps> = ({
  fragmentId,
  code,
  collected,
  lang,
  onCollect,
  className = '',
}) => {
  return (
    <button
      type="button"
      data-vault-fragment={fragmentId}
      onClick={() => onCollect(fragmentId)}
      title={
        collected
          ? lang === 'fr'
            ? `Fragment ${code} déjà collecté pour le Coffre Numérique`
            : `Fragment ${code} already collected for the Secret Vault`
          : lang === 'fr'
          ? `Indice caché Unlock My Portfolio : collecter le fragment ${code}`
          : `Hidden Unlock My Portfolio clue: collect fragment ${code}`
      }
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-mono border transition-all ${
        collected
          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-600 dark:text-emerald-300'
          : 'border-fuchsia-500/35 bg-fuchsia-500/10 text-fuchsia-600 dark:text-fuchsia-300 hover:border-fuchsia-400 hover:bg-fuchsia-500/20 hover:scale-[1.03]'
      } ${className}`}
    >
      {collected ? <Check className="w-3 h-3" /> : <KeyRound className="w-3 h-3" />}
      <span>{code}</span>
      <span className="hidden sm:inline opacity-80">
        {collected
          ? lang === 'fr'
            ? 'Collecté'
            : 'Collected'
          : lang === 'fr'
          ? 'Clé secrète'
          : 'Secret Key'}
      </span>
    </button>
  );
};
