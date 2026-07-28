export interface ChecklistItem {
  id: string;
  label: string;
  categorie: 'Administrative' | 'Financiere' | 'Technique' | 'Gouvernance';
  statut: 'Pret' | 'EnCours' | 'Manquant';
  obligatoire: boolean;
  notes?: string;
}

export interface EligibilityRequirement {
  id: string;
  critere: string;
  statut: 'Conforme' | 'AVerifier' | 'NonConforme';
  explication?: string;
}

export interface LogFrameRow {
  id: string;
  niveau: 'Impact' | 'Effet' | 'Extrant' | 'Activite';
  niveauLabel: string; // ex: "Objectif Global (Impact)", "Objectif Spécifique (Effet)", "Extrant 1 (Output)", "Activité 1.1"
  logiqueIntervention: string;
  indicateurs: string; // IOV (Indicateurs Objectivement Vérifiables)
  sourcesVerification: string; // SMV (Sources & Moyens de Vérification)
  hypotheses: string; // Hypothèses & Risques
}

export interface TheoryOfChange {
  problemeDefi: string;
  hypothesesCles: string;
  intrants: string[]; // ex: Financements, Équipe technique, Partenariats
  activitesCles: string[]; // ex: Ateliers de co-conception, Déploiement mobile
  extrants: string[]; // ex: 500 femmes formées, 1 plateforme active
  effetsMoyenTerme: string[]; // ex: +30% d'autonomie financière
  impactLongTerme: string; // ex: Inclusion financière pérenne des populations rurales
}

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
  impact?: number; // Score de 1 à 10
  effort?: number; // Score de 1 à 10 (Complexité/Ressources)
  checklist?: ChecklistItem[];
  eligibilityCriteria?: EligibilityRequirement[];
  logFrame?: LogFrameRow[];
  theoryOfChange?: TheoryOfChange;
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
