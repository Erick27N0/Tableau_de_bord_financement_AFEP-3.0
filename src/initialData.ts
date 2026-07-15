import { Opportunity, ActionItem, JournalEntry, AppConfig } from './types';

export const APP_CONFIG: AppConfig = {
  problemTitle: "Financements Afrique Subsaharienne",
  problemDesc: "Identifier, suivre et obtenir des financements pour des projets de développement en Afrique francophone au sud du Sahara (Sénégal, Cameroun et Tchad) pour l'ONG Les amis de AFEP.",
  targetUser: "ONG : les amis de AFEP",
  targetAmount: 300000,
  targetPeriodMonths: 18,
  countries: ["Sénégal", "Cameroun", "Tchad"],
  domains: ["Numérique", "Microfinance digitalisée", "Autonomisation des femmes rurales"],
  stages: [
    { key: "identifie", label: "Identifié", color: "text-blue-700 border-blue-200", bg: "bg-blue-50" },
    { key: "qualification", label: "Qualifié", color: "text-purple-700 border-purple-200", bg: "bg-purple-50" },
    { key: "redaction", label: "En rédaction", color: "text-amber-700 border-amber-200", bg: "bg-amber-50" },
    { key: "soumis", label: "Soumis", color: "text-indigo-700 border-indigo-200", bg: "bg-indigo-50" },
    { key: "obtenu", label: "Obtenu (Succès)", color: "text-emerald-700 border-emerald-200", bg: "bg-emerald-50" },
    { key: "rejete", label: "Rejeté", color: "text-rose-700 border-rose-200", bg: "bg-rose-50" }
  ],
  priorityColors: {
    "Haute": "bg-rose-100 text-rose-800 border-rose-200",
    "Moyenne": "bg-amber-100 text-amber-800 border-amber-200",
    "Basse": "bg-slate-100 text-slate-800 border-slate-200"
  }
};

export const INITIAL_DATA = {
  opportunites: [
    {
      id: "opp-1",
      titre: "Checks and balances to empower citizens in an automated society",
      bailleur: "Effective Institutions Project & Collective Intelligence Project",
      thematique: "Infrastructure institutionnelle de la démocratie à l'ère de l'intelligence artificielle",
      pays: ["Sénégal", "Cameroun", "Tchad"],
      domaine: "Numérique",
      montant: 85000,
      echeance: "2026-08-15",
      criteres: "Financement pour chercheurs, développeurs et militants sur la gouvernance technologique locale.",
      url: "https://effectiveinstitutions.org",
      publicVise: "Militants du numérique, développeurs, ONG locales",
      etape: "redaction",
      isExemple: true
    },
    {
      id: "opp-2",
      titre: "Autonomisation des femmes rurales par la microfinance digitalisée",
      bailleur: "Alliance pour l'Inclusion Financière (AFI)",
      thematique: "Transition digitale des tontines et groupements féminins d'épargne ruraux",
      pays: ["Sénégal"],
      domaine: "Autonomisation des femmes rurales",
      montant: 120000,
      echeance: "2026-07-20", // J-5 (Urgent J-7 !)
      criteres: "Groupements d'épargne féminins actifs, enregistrés comme associations de droit sénégalais.",
      url: "https://afi-global.org",
      publicVise: "Groupements de productrices de la région de Thiès et Kaolack",
      etape: "obtenu", // This secured money contributes to the €300,000 progress target!
      isExemple: true
    },
    {
      id: "opp-3",
      titre: "Fonds d'amorçage pour la Fintech inclusive au Sahel",
      bailleur: "Commission Européenne & Banque de Développement Africaine",
      thematique: "Digitalisation des micro-finances rurales pour l'agriculture",
      pays: ["Cameroun", "Tchad"],
      domaine: "Microfinance digitalisée",
      montant: 150000,
      echeance: "2026-07-28", // J-13 (Attention J-14 !)
      criteres: "Co-développement de plateformes d'épargne/crédit locales sans connexion continue requise.",
      url: "https://ec.europa.eu",
      publicVise: "Institutions de microfinance rurales, paysans et paysannes exclus",
      etape: "qualification",
      isExemple: true
    },
    {
      id: "opp-4",
      titre: "Subventions d'impact pour les technologies rurales",
      bailleur: "Fonds d'Impact Africain pour les Femmes",
      thematique: "Éducation financière et applications mobiles d'échange",
      pays: ["Cameroun"],
      domaine: "Autonomisation des femmes rurales",
      montant: 60000,
      echeance: "2026-08-12", // J-28 (À suivre J-30 !)
      criteres: "Démonstrateur existant et forte implantation communautaire.",
      url: "https://africanwomenimpact.org",
      publicVise: "Associations de femmes artisanes et agricultrices de l'Ouest Cameroun",
      etape: "identifie",
      isExemple: true
    }
  ] as Opportunity[],

  actions: [
    {
      id: "act-1",
      titre: "Finaliser la note de concept pour l'appel 'Checks & Balances'",
      priorite: "Haute" as const,
      complete: false,
      echeance: "2026-07-25",
      opportuniteId: "opp-1"
    },
    {
      id: "act-2",
      titre: "Vérifier la validité des comptes bancaires de l'association sénégalaise",
      priorite: "Haute" as const,
      complete: true,
      echeance: "2026-07-18",
      opportuniteId: "opp-2"
    },
    {
      id: "act-3",
      titre: "Prendre contact avec le partenaire local au Tchad pour la Fintech Sahel",
      priorite: "Moyenne" as const,
      complete: false,
      echeance: "2026-07-22",
      opportuniteId: "opp-3"
    },
    {
      id: "act-4",
      titre: "Traduire le résumé exécutif de l'appel d'offres en français simplifié",
      priorite: "Basse" as const,
      complete: false,
      echeance: "2026-07-30",
      opportuniteId: "opp-4"
    }
  ] as ActionItem[],

  journal: [
    {
      id: "log-1",
      date: "2026-07-10 14:32",
      texte: "Apprentissage clé : Les tontines au Sénégal préfèrent une interface vocale locale plutôt que du texte écrit pour l'utilisation de l'application de microfinance. Nous devons inclure un budget de traduction vocale Wolof/Sérère dans la proposition AFI."
    },
    {
      id: "log-2",
      date: "2026-07-12 11:05",
      texte: "Succès : L'appel d'offres AFI de 120k€ pour l'autonomisation des femmes rurale au Sénégal a été officiellement obtenu ! C'est notre premier gros succès, validant à 40% notre objectif global de 300 000 €."
    },
    {
      id: "log-3",
      date: "2026-07-14 09:15",
      texte: "Difficulté identifiée : Les critères d'éligibilité pour les financements tchadiens exigent souvent des rapports d'audit financier sur 3 ans que l'ONG locale partenaire peine à fournir. Nous devons cibler des montants plus modestes ou des bailleurs de type fondation privée moins bureaucratiques pour le Tchad."
    }
  ] as JournalEntry[]
};
