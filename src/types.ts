export interface Opportunity {
  id: string;
  titre: string;
  bailleur: string;
  thematique: string;
  pays: string[];
  domaine: string;
  montant: number;
  echeance: string; // YYYY-MM-DD
  criteres: string;
  url: string;
  publicVise: string;
  etape: string; // e.g. "identifie" | "qualification" | "redaction" | "soumis" | "obtenu" | "rejete"
  isExemple: boolean;
}

export interface ActionItem {
  id: string;
  titre: string;
  priorite: 'Haute' | 'Moyenne' | 'Basse';
  complete: boolean;
  echeance: string; // YYYY-MM-DD
  opportuniteId?: string; // Optional links to opportunity
}

export interface JournalEntry {
  id: string;
  date: string; // ISO String or nice French format
  texte: string;
}

export interface AppConfig {
  problemTitle: string;
  problemDesc: string;
  targetUser: string;
  targetAmount: number;
  targetPeriodMonths: number;
  countries: string[];
  domains: string[];
  stages: { key: string; label: string; color: string; bg: string }[];
  priorityColors: Record<string, string>;
}
