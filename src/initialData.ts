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
      isExemple: true,
      impact: 8,
      effort: 6,
      eligibilityCriteria: [
        { id: "e1-1", critere: "Ancrage local et activités au Sénégal, Cameroun ou Tchad", statut: "Conforme", explication: "ONG AFEP active dans les 3 pays cibles." },
        { id: "e1-2", critere: "Structure juridique enregistrée sans but lucratif", statut: "Conforme", explication: "Statut d'ONG agréée vérifié." },
        { id: "e1-3", critere: "Démonstration d'alignement avec l'éthique de la gouvernance IA", statut: "AVerifier", explication: "Nécessite la finalisation de la note de concept éthique." },
        { id: "e1-4", critere: "Co-financement minimum de 10% requis", statut: "Conforme", explication: "Prévu sur fonds propres AFEP." }
      ],
      checklist: [
        { id: "c1-1", label: "Statuts de l'ONG & Récépissé d'Agrément Officiel", categorie: "Administrative", statut: "Pret", obligatoire: true },
        { id: "c1-2", label: "Rapports d'Activité et Financiers Audités (2024-2025)", categorie: "Financiere", statut: "Pret", obligatoire: true },
        { id: "c1-3", label: "Note de Concept Technique (3-5 pages)", categorie: "Technique", statut: "EnCours", obligatoire: true, notes: "Rédaction en cours par le pôle projet" },
        { id: "c1-4", label: "Budget Détaillé Excel au Format du Bailleur", categorie: "Financiere", statut: "EnCours", obligatoire: true },
        { id: "c1-5", label: "Lettre d'Engagement des Partenaires de la Société Civile", categorie: "Gouvernance", statut: "Manquant", obligatoire: true, notes: "Relancer le partenaire à Thiès" },
        { id: "c1-6", label: "Politique de Sauvegarde (Safeguarding) & Anti-Corruption", categorie: "Gouvernance", statut: "Pret", obligatoire: false }
      ],
      logFrame: [
        {
          id: "lf1-1",
          niveau: "Impact",
          niveauLabel: "Objectif Global (Impact)",
          logiqueIntervention: "Renforcer les mécanismes de contrôle citoyen et d'éthique sur les algorithmes d'IA au Sénégal, Cameroun et Tchad.",
          indicateurs: "Nombre d'organisations de la société civile utilisant la boîte à outils d'audit d'IA (Cible: 45 ONG en 2027).",
          sourcesVerification: "Rapports d'évaluation annuels et registres d'utilisation publics.",
          hypotheses: "Volonté politique des autorités régionales de maintenir un espace numérique ouvert."
        },
        {
          id: "lf1-2",
          niveau: "Effet",
          niveauLabel: "Objectif Spécifique (Effet)",
          logiqueIntervention: "Accroître la capacité des chercheurs et militants locaux à auditer les biais décisionnels automatisés.",
          indicateurs: "150 acteurs clés formés et certifiés en audit d'impact éthique des algorithmes.",
          sourcesVerification: "Procès-verbaux de formation et fiches de présence signées.",
          hypotheses: "Stabilité de la connectivité réseau dans les zones périurbaines."
        },
        {
          id: "lf1-3",
          niveau: "Extrant",
          niveauLabel: "Extrant 1 (Output)",
          logiqueIntervention: "Plateforme logicielle open-source de surveillance et signalement des biais algorithmiques déployée.",
          indicateurs: "1 outil web/mobile opérationnel avec guide méthodologique en 3 langues.",
          sourcesVerification: "Dépôt GitHub public et compte-rendu de recette technique.",
          hypotheses: "Adhésion de la communauté de développeurs open-source."
        },
        {
          id: "lf1-4",
          niveau: "Activite",
          niveauLabel: "Activité 1.1",
          logiqueIntervention: "Organisation de 3 hackathons citoyens de co-conception à Dakar, Yaoundé et N'Djamena.",
          indicateurs: "3 événements réalisés, au moins 90 participants (dont 40% de femmes).",
          sourcesVerification: "Photos, listes de présence et couverture médiatique locale.",
          hypotheses: "Disponibilité des salles et des formateurs experts."
        }
      ],
      theoryOfChange: {
        problemeDefi: "Absence de mécanismes de contrôle et d'audit citoyen sur les systèmes de décision automatisés au Sahel, entraînant un risque d'exclusion des populations marginalisées.",
        hypothesesCles: "Si les citoyens disposent d'outils simples d'audit et de formation, ils pourront interpeller les décideurs et exiger une transparence algorithmique.",
        intrants: ["Subvention 85 000 €", "3 experts en gouvernance IA", "Partenariats universitaires locaux"],
        activitesCles: ["Cartographie des biais algorithmiques", "Hackathons citoyens", "Rédaction du guide d'audit"],
        extrants: ["1 kit méthodologique d'audit", "150 militants formés", "3 plaidoyers nationaux publiés"],
        effetsMoyenTerme: ["Adoption de chartes éthiques par 20 institutions locales", "Détection précoce des discriminations"],
        impactLongTerme: "Une gouvernance numérique inclusive et protectrice des droits fondamentaux dans la sous-région."
      }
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
      isExemple: true,
      impact: 9,
      effort: 3,
      eligibilityCriteria: [
        { id: "e2-1", critere: "Groupements de femmes rurales enregistrés au Sénégal", statut: "Conforme", explication: "Bénéficiaires identifiées à Thiès et Kaolack." },
        { id: "e2-2", critere: "Expérience démontrée de 3+ ans en microfinance communautaire", statut: "Conforme", explication: "AFEP accompagne déjà 14 tontines." }
      ],
      checklist: [
        { id: "c2-1", label: "Convention de Subvention Signée", categorie: "Administrative", statut: "Pret", obligatoire: true },
        { id: "c2-2", label: "RIB Officiel Compte Dédié Projet", categorie: "Financiere", statut: "Pret", obligatoire: true },
        { id: "c2-3", label: "Dossier Complet de Soumission Soumis et Archivé", categorie: "Technique", statut: "Pret", obligatoire: true }
      ]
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
      isExemple: true,
      impact: 9,
      effort: 8,
      eligibilityCriteria: [
        { id: "e3-1", critere: "Présence légale au Cameroun ou au Tchad", statut: "Conforme", explication: "Bureau AFEP à N'Djamena et Yaoundé." },
        { id: "e3-2", critere: "Capacité à fournir des bilans certifiés sur 3 ans", statut: "AVerifier", explication: "Demande de certification auprès du cabinet comptable en cours." },
        { id: "e3-3", critere: "Consortium avec une Institution de Microfinance (IMF) agréée", statut: "NonConforme", explication: "Protocole d'accord avec l'IMF locale en attente de validation." }
      ],
      checklist: [
        { id: "c3-1", label: "Récépissé d'enregistrement légal au Cameroun/Tchad", categorie: "Administrative", statut: "Pret", obligatoire: true },
        { id: "c3-2", label: "Rapports Financiers Audités des 3 Derniers Exercices", categorie: "Financiere", statut: "EnCours", obligatoire: true },
        { id: "c3-3", label: "Accord de Partenariat/MOU avec une IMF locale", categorie: "Gouvernance", statut: "Manquant", obligatoire: true, notes: "Bloquant : Négociation en cours à N'Djamena" },
        { id: "c3-4", label: "Document de Spécifications Techniques Fintech Off-line", categorie: "Technique", statut: "EnCours", obligatoire: true },
        { id: "c3-5", label: "Matrice de Risques & Plan de Gestion Environnementale", categorie: "Technique", statut: "Manquant", obligatoire: false }
      ]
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
      isExemple: true,
      impact: 6,
      effort: 4,
      eligibilityCriteria: [
        { id: "e4-1", critere: "Organisation dirigée ou bénéficiant prioritairement aux femmes", statut: "Conforme", explication: "AFEP compte 65% de femmes bénéficiaires." }
      ],
      checklist: [
        { id: "c4-1", label: "Fiche de Présentation de l'ONG & Organigramme", categorie: "Administrative", statut: "Pret", obligatoire: true },
        { id: "c4-2", label: "Résumé du Démonstrateur/Prototype d'Application Mobile", categorie: "Technique", statut: "EnCours", obligatoire: true }
      ]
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
