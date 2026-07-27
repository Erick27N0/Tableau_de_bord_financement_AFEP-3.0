import React, { useState } from 'react';
import { Opportunity, ChecklistItem, EligibilityRequirement } from '../types';
import { 
  ShieldCheck, 
  CheckCircle2, 
  AlertTriangle, 
  XCircle, 
  FileText, 
  Plus, 
  Trash2, 
  Copy, 
  Check, 
  Building2, 
  Sparkles, 
  FileCheck, 
  Clock, 
  AlertCircle,
  HelpCircle
} from 'lucide-react';

interface EligibilityChecklistSectionProps {
  opportunities: Opportunity[];
  onUpdateOpportunity: (updated: Opportunity) => void;
  onShowFeedback: (msg: string, type: 'success' | 'info' | 'error') => void;
}

// Default standard checklist generator if an opp has none
const defaultChecklistTemplates: ChecklistItem[] = [
  { id: "def-1", label: "Statuts de l'ONG et Récépissé d'Agrément Officiel", categorie: "Administrative", statut: "Pret", obligatoire: true },
  { id: "def-2", label: "Rapports Financiers Audités des 2 Derniers Exercices", categorie: "Financiere", statut: "EnCours", obligatoire: true },
  { id: "def-3", label: "Note de Concept Technique & Cadre Logique", categorie: "Technique", statut: "EnCours", obligatoire: true },
  { id: "def-4", label: "Budget Détaillé Excel au Format du Bailleur", categorie: "Financiere", statut: "EnCours", obligatoire: true },
  { id: "def-5", label: "Relevé d'Identité Bancaire (RIB) Compte Dédié", categorie: "Administrative", statut: "Pret", obligatoire: true },
  { id: "def-6", label: "Lettres d'Engagement des Partenaires Locaux", categorie: "Gouvernance", statut: "Manquant", obligatoire: false }
];

const defaultEligibilityTemplates: EligibilityRequirement[] = [
  { id: "def-e1", critere: "Ancrage local effectif dans les pays cibles (Sénégal, Cameroun, Tchad)", statut: "Conforme", explication: "Bureaux et projets actifs identifiés." },
  { id: "def-e2", critere: "Capacité juridique et administrative à contracter la subvention", statut: "Conforme", explication: "Statut d'ONG régulièrement enregistrée." },
  { id: "def-e3", critere: "Alignement thématique avec les priorités du bailleur", statut: "Conforme", explication: "Projet cadré sur les domaines d'impact requis." },
  { id: "def-e4", critere: "Plafond budgétaire respecter et co-financement mobilisable", statut: "AVerifier", explication: "Vérifier la contribution minimale exigée." }
];

export function EligibilityChecklistSection({ opportunities, onUpdateOpportunity, onShowFeedback }: EligibilityChecklistSectionProps) {
  const [selectedOppId, setSelectedOppId] = useState<string>(opportunities[0]?.id || '');
  const [copied, setCopied] = useState(false);

  // States pour ajouter de nouveaux éléments
  const [newChecklistLabel, setNewChecklistLabel] = useState('');
  const [newChecklistCategory, setNewChecklistCategory] = useState<'Administrative' | 'Financiere' | 'Technique' | 'Gouvernance'>('Administrative');
  const [newChecklistObligatoire, setNewChecklistObligatoire] = useState(true);

  const [newCriteriaText, setNewCriteriaText] = useState('');

  const selectedOpp = opportunities.find(o => o.id === selectedOppId) || opportunities[0] || null;

  if (!selectedOpp) {
    return null;
  }

  // Assurer que l'opportunité a une checklist et des critères
  const currentChecklist: ChecklistItem[] = selectedOpp.checklist && selectedOpp.checklist.length > 0 
    ? selectedOpp.checklist 
    : defaultChecklistTemplates;

  const currentEligibility: EligibilityRequirement[] = selectedOpp.eligibilityCriteria && selectedOpp.eligibilityCriteria.length > 0
    ? selectedOpp.eligibilityCriteria
    : defaultEligibilityTemplates;

  // Calculs de scores & métriques
  const totalChecklist = currentChecklist.length;
  const readyChecklist = currentChecklist.filter(c => c.statut === 'Pret').length;
  const inProgressChecklist = currentChecklist.filter(c => c.statut === 'EnCours').length;
  const missingChecklist = currentChecklist.filter(c => c.statut === 'Manquant').length;
  const missingObligatory = currentChecklist.filter(c => c.obligatoire && c.statut === 'Manquant').length;

  const checklistScorePct = totalChecklist > 0 ? Math.round((readyChecklist / totalChecklist) * 100) : 0;

  const totalCriteria = currentEligibility.length;
  const conformCriteria = currentEligibility.filter(e => e.statut === 'Conforme').length;
  const nonConformCriteria = currentEligibility.filter(e => e.statut === 'NonConforme').length;
  const toVerifyCriteria = currentEligibility.filter(e => e.statut === 'AVerifier').length;

  const eligibilityScorePct = totalCriteria > 0 ? Math.round((conformCriteria / totalCriteria) * 100) : 0;

  // Mise à jour du statut d'une pièce de la checklist
  const handleToggleChecklistStatus = (itemId: string, newStatut: 'Pret' | 'EnCours' | 'Manquant') => {
    const updatedList = currentChecklist.map(item => item.id === itemId ? { ...item, statut: newStatut } : item);
    onUpdateOpportunity({
      ...selectedOpp,
      checklist: updatedList,
      eligibilityCriteria: currentEligibility
    });
  };

  // Mise à jour d'une note sur un document
  const handleUpdateChecklistNote = (itemId: string, notes: string) => {
    const updatedList = currentChecklist.map(item => item.id === itemId ? { ...item, notes } : item);
    onUpdateOpportunity({
      ...selectedOpp,
      checklist: updatedList,
      eligibilityCriteria: currentEligibility
    });
  };

  // Suppression d'une pièce
  const handleDeleteChecklistItem = (itemId: string) => {
    const updatedList = currentChecklist.filter(item => item.id !== itemId);
    onUpdateOpportunity({
      ...selectedOpp,
      checklist: updatedList,
      eligibilityCriteria: currentEligibility
    });
  };

  // Ajout d'une pièce à la checklist
  const handleAddChecklistItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChecklistLabel.trim()) return;

    const newItem: ChecklistItem = {
      id: `c-custom-${Date.now()}`,
      label: newChecklistLabel.trim(),
      categorie: newChecklistCategory,
      statut: 'Manquant',
      obligatoire: newChecklistObligatoire
    };

    onUpdateOpportunity({
      ...selectedOpp,
      checklist: [...currentChecklist, newItem],
      eligibilityCriteria: currentEligibility
    });

    setNewChecklistLabel('');
    onShowFeedback("Document ajouté à la check-list de candidature !", "success");
  };

  // Mise à jour du statut d'éligibilité
  const handleToggleEligibilityStatus = (critId: string, newStatut: 'Conforme' | 'AVerifier' | 'NonConforme') => {
    const updatedCrit = currentEligibility.map(c => c.id === critId ? { ...c, statut: newStatut } : c);
    onUpdateOpportunity({
      ...selectedOpp,
      checklist: currentChecklist,
      eligibilityCriteria: updatedCrit
    });
  };

  // Suppression critère
  const handleDeleteEligibilityCriteria = (critId: string) => {
    const updatedCrit = currentEligibility.filter(c => c.id !== critId);
    onUpdateOpportunity({
      ...selectedOpp,
      checklist: currentChecklist,
      eligibilityCriteria: updatedCrit
    });
  };

  // Ajout d'un critère d'éligibilité
  const handleAddEligibilityCriteria = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCriteriaText.trim()) return;

    const newCrit: EligibilityRequirement = {
      id: `e-custom-${Date.now()}`,
      critere: newCriteriaText.trim(),
      statut: 'AVerifier'
    };

    onUpdateOpportunity({
      ...selectedOpp,
      checklist: currentChecklist,
      eligibilityCriteria: [...currentEligibility, newCrit]
    });

    setNewCriteriaText('');
    onShowFeedback("Nouveau critère d'éligibilité ajouté !", "success");
  };

  // Copier le résumé du bilan pour l'équipe
  const handleCopySummary = () => {
    const missingDocs = currentChecklist
      .filter(c => c.statut !== 'Pret')
      .map(c => `- ${c.label} (${c.categorie} - ${c.statut === 'Manquant' ? '❌ MANQUANT' : '⏳ EN COURS'})`)
      .join('\n');

    const summaryText = `📋 AUDIT D'ÉLIGIBILITÉ & DOSSIER — ${selectedOpp.titre}
Bailleur : ${selectedOpp.bailleur} | Échéance : ${selectedOpp.echeance}
--------------------------------------------------
🎯 Score d'Éligibilité : ${eligibilityScorePct}% (${conformCriteria}/${totalCriteria} critères conformes)
📂 Conformité des Pièces : ${checklistScorePct}% (${readyChecklist}/${totalChecklist} pièces prêtes)

⚠️ DOCUMENTS RESTANT À FINALISER :
${missingDocs || 'Aucun document manquant ! Dossier prêt à 100%.'}
`;

    navigator.clipboard.writeText(summaryText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
    onShowFeedback("Résumé d'éligibilité copié dans le presse-papier !", "info");
  };

  return (
    <section className="bg-slate-900/40 backdrop-blur-md rounded-2xl p-6 border border-slate-800 shadow-xl space-y-6">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <h3 className="text-lg font-display font-semibold text-slate-100 flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-indigo-400" />
            <span>Matrice d'Éligibilité & Check-list de Candidature par Bailleur</span>
            <span className="text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded-full font-mono font-medium">
              Conformité Administrative
            </span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Vérifiez l'éligibilité légale et suivez la préparation de toutes les pièces exigées pour chaque bailleur.
          </p>
        </div>

        {/* COPY SUMMARY BUTTON */}
        <button
          onClick={handleCopySummary}
          className="self-start lg:self-center flex items-center gap-2 bg-slate-950 hover:bg-slate-900 border border-slate-800 text-slate-300 hover:text-slate-100 text-xs px-3.5 py-2 rounded-xl transition cursor-pointer font-medium"
        >
          {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4 text-slate-400" />}
          <span>{copied ? 'Résumé Copié !' : 'Copier le Bilan d\'Éligibilité'}</span>
        </button>
      </div>

      {/* SÉLECTEUR DE BAILLEUR / OPPORTUNITÉ */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
          <Building2 className="h-3.5 w-3.5 text-slate-400" />
          <span>Sélectionner l'Appel d'Offres à Auditer :</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {opportunities.map((opp) => {
            const isSelected = opp.id === selectedOpp.id;
            const oppChecklist = opp.checklist || defaultChecklistTemplates;
            const oppReady = oppChecklist.filter(c => c.statut === 'Pret').length;
            const oppTotal = oppChecklist.length;
            const oppPct = oppTotal > 0 ? Math.round((oppReady / oppTotal) * 100) : 0;

            return (
              <div
                key={opp.id}
                onClick={() => setSelectedOppId(opp.id)}
                className={`p-3 rounded-xl border text-left cursor-pointer transition duration-200 flex flex-col justify-between ${
                  isSelected 
                    ? 'bg-indigo-500/10 border-indigo-500/40 text-slate-100 shadow-lg' 
                    : 'bg-slate-950/60 hover:bg-slate-900/60 border-slate-850 text-slate-400'
                }`}
              >
                <div>
                  <div className="text-[10px] font-bold text-indigo-400 font-mono truncate">{opp.bailleur}</div>
                  <div className="text-xs font-semibold leading-tight line-clamp-1 mt-0.5 text-slate-200">{opp.titre}</div>
                </div>
                <div className="mt-2 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] font-mono">
                  <span>Échéance: {opp.echeance}</span>
                  <span className={`px-1.5 py-0.2 rounded font-bold ${
                    oppPct === 100 ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-300'
                  }`}>
                    {oppPct}% Prêt
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* DASHBOARD DE PROGRESSION & DIAGNOSTIC RAPIDE DE L'OPPORTUNITÉ SÉLECTIONNÉE */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950 p-4 rounded-2xl border border-slate-800">
        
        {/* SCORE ÉLIGIBILITÉ LÉGALE */}
        <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 flex items-center gap-3">
          <div className={`p-3 rounded-xl font-bold font-mono text-lg flex items-center justify-center shrink-0 ${
            eligibilityScorePct >= 80 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
            eligibilityScorePct >= 50 ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
            'bg-rose-500/10 text-rose-400 border border-rose-500/20'
          }`}>
            {eligibilityScorePct}%
          </div>
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Éligibilité Légale</span>
            <div className="text-xs font-semibold text-slate-200">
              {conformCriteria}/{totalCriteria} critères respectés
            </div>
            {nonConformCriteria > 0 && (
              <span className="text-[10px] text-rose-400 font-medium block">⚠️ {nonConformCriteria} critère bloquant</span>
            )}
          </div>
        </div>

        {/* PROGRESSION CHECK-LIST PIÈCES */}
        <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 flex items-center gap-3">
          <div className={`p-3 rounded-xl font-bold font-mono text-lg flex items-center justify-center shrink-0 ${
            checklistScorePct === 100 ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
            checklistScorePct >= 50 ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20' :
            'bg-slate-800 text-slate-300 border border-slate-700'
          }`}>
            {checklistScorePct}%
          </div>
          <div className="w-full">
            <div className="flex justify-between items-center text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              <span>Dossier de Candidature</span>
              <span className="font-mono text-slate-300">{readyChecklist}/{totalChecklist} Prêts</span>
            </div>
            {/* Barre de progression */}
            <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
              <div 
                className="bg-indigo-500 h-full transition-all duration-300" 
                style={{ width: `${checklistScorePct}%` }}
              ></div>
            </div>
          </div>
        </div>

        {/* ALERTE PIÈCES MANQUANTES */}
        <div className="p-3 bg-slate-900/60 rounded-xl border border-slate-800/80 flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Statut des Pièces</span>
            <div className="flex items-center gap-2 mt-1">
              <span className="text-xs px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-mono font-medium">
                {readyChecklist} Validées
              </span>
              <span className="text-xs px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-mono font-medium">
                {inProgressChecklist} En cours
              </span>
              {missingChecklist > 0 && (
                <span className="text-xs px-2 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/20 font-mono font-bold">
                  {missingChecklist} Manquantes
                </span>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* GRILLE DUAL: MATRICE D'ÉLIGIBILITÉ (GAUCHE) & CHECK-LIST DES PIÈCES (DROITE) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* COLONNE GAUCHE (5/12) : MATRICE D'ÉLIGIBILITÉ DU BAILLEUR */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-850 pb-3">
              <h4 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <FileCheck className="h-4 w-4 text-emerald-400" />
                <span>Critères d'Éligibilité Requises</span>
              </h4>
              <span className="text-[10px] text-slate-500 font-mono">{totalCriteria} Critères</span>
            </div>

            {/* Liste des critères */}
            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
              {currentEligibility.map((crit) => {
                return (
                  <div key={crit.id} className="p-3 bg-slate-900/70 border border-slate-800 rounded-xl space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-200 leading-snug">
                        {crit.critere}
                      </p>
                      <button
                        onClick={() => handleDeleteEligibilityCriteria(crit.id)}
                        className="text-slate-500 hover:text-rose-400 p-0.5 rounded transition"
                        title="Supprimer ce critère"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {crit.explication && (
                      <p className="text-[10px] text-slate-400 italic bg-slate-950 p-1.5 rounded border border-slate-850">
                        💡 {crit.explication}
                      </p>
                    )}

                    {/* Statut Selector */}
                    <div className="flex items-center gap-1.5 pt-1">
                      <button
                        onClick={() => handleToggleEligibilityStatus(crit.id, 'Conforme')}
                        className={`text-[10px] px-2 py-1 rounded-lg font-bold border transition cursor-pointer flex items-center gap-1 ${
                          crit.statut === 'Conforme'
                            ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                            : 'bg-slate-950 text-slate-500 border-slate-800 hover:text-slate-300'
                        }`}
                      >
                        <CheckCircle2 className="h-3 w-3" /> Conforme
                      </button>

                      <button
                        onClick={() => handleToggleEligibilityStatus(crit.id, 'AVerifier')}
                        className={`text-[10px] px-2 py-1 rounded-lg font-bold border transition cursor-pointer flex items-center gap-1 ${
                          crit.statut === 'AVerifier'
                            ? 'bg-amber-500/20 text-amber-400 border-amber-500/40'
                            : 'bg-slate-950 text-slate-500 border-slate-800 hover:text-slate-300'
                        }`}
                      >
                        <HelpCircle className="h-3 w-3" /> À Vérifier
                      </button>

                      <button
                        onClick={() => handleToggleEligibilityStatus(crit.id, 'NonConforme')}
                        className={`text-[10px] px-2 py-1 rounded-lg font-bold border transition cursor-pointer flex items-center gap-1 ${
                          crit.statut === 'NonConforme'
                            ? 'bg-rose-500/20 text-rose-400 border-rose-500/40'
                            : 'bg-slate-950 text-slate-500 border-slate-800 hover:text-slate-300'
                        }`}
                      >
                        <XCircle className="h-3 w-3" /> Non Conforme
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Ajouter un critère */}
            <form onSubmit={handleAddEligibilityCriteria} className="pt-2 border-t border-slate-850 flex items-center gap-2">
              <input
                type="text"
                value={newCriteriaText}
                onChange={(e) => setNewCriteriaText(e.target.value)}
                placeholder="Nouveau critère d'éligibilité (ex: Co-financement 15%)..."
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:ring-1 focus:ring-emerald-500"
              />
              <button
                type="submit"
                className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs px-3 py-1.5 rounded-lg transition shrink-0 cursor-pointer"
              >
                <Plus className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>

        {/* COLONNE DROITE (7/12) : CHECK-LIST INTERACTIVE DES PIÈCES DU DOSSIER */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-850 pb-3">
              <h4 className="text-sm font-bold text-slate-200 flex items-center gap-2">
                <FileText className="h-4 w-4 text-indigo-400" />
                <span>Check-list Administrative & Technique de Candidature</span>
              </h4>
              <span className="text-[10px] text-slate-500 font-mono">{readyChecklist}/{totalChecklist} Prêts</span>
            </div>

            {/* Liste des documents par catégories */}
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {currentChecklist.map((item) => {
                let catBadgeColor = "bg-slate-800 text-slate-300 border-slate-700";
                if (item.categorie === 'Administrative') catBadgeColor = "bg-blue-500/10 text-blue-400 border-blue-500/20";
                if (item.categorie === 'Financiere') catBadgeColor = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
                if (item.categorie === 'Technique') catBadgeColor = "bg-purple-500/10 text-purple-400 border-purple-500/20";
                if (item.categorie === 'Gouvernance') catBadgeColor = "bg-amber-500/10 text-amber-400 border-amber-500/20";

                return (
                  <div 
                    key={item.id} 
                    className={`p-3 rounded-xl border transition duration-150 space-y-2 ${
                      item.statut === 'Pret' 
                        ? 'bg-slate-900/40 border-slate-800' 
                        : item.statut === 'EnCours'
                        ? 'bg-amber-950/20 border-amber-900/30'
                        : 'bg-rose-950/20 border-rose-900/30'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-[9px] px-1.5 py-0.2 rounded border font-mono font-bold ${catBadgeColor}`}>
                            {item.categorie}
                          </span>
                          {item.obligatoire && (
                            <span className="text-[9px] bg-rose-500/10 text-rose-400 border border-rose-500/20 px-1 py-0.2 rounded font-bold">
                              Obligatoire
                            </span>
                          )}
                        </div>
                        <h5 className="text-xs font-bold text-slate-200">{item.label}</h5>
                      </div>

                      <button
                        onClick={() => handleDeleteChecklistItem(item.id)}
                        className="text-slate-500 hover:text-rose-400 p-1 rounded transition cursor-pointer"
                        title="Supprimer la pièce"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Statut Buttons Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleToggleChecklistStatus(item.id, 'Pret')}
                          className={`text-[10px] px-2.5 py-1 rounded-lg font-bold border transition cursor-pointer flex items-center gap-1 ${
                            item.statut === 'Pret'
                              ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-extrabold'
                              : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                          }`}
                        >
                          <CheckCircle2 className="h-3 w-3" /> Prêt / Validé
                        </button>

                        <button
                          onClick={() => handleToggleChecklistStatus(item.id, 'EnCours')}
                          className={`text-[10px] px-2.5 py-1 rounded-lg font-bold border transition cursor-pointer flex items-center gap-1 ${
                            item.statut === 'EnCours'
                              ? 'bg-amber-500 text-slate-950 border-amber-400 font-extrabold'
                              : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                          }`}
                        >
                          <Clock className="h-3 w-3" /> En Cours
                        </button>

                        <button
                          onClick={() => handleToggleChecklistStatus(item.id, 'Manquant')}
                          className={`text-[10px] px-2.5 py-1 rounded-lg font-bold border transition cursor-pointer flex items-center gap-1 ${
                            item.statut === 'Manquant'
                              ? 'bg-rose-500 text-slate-950 border-rose-400 font-extrabold'
                              : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-slate-200'
                          }`}
                        >
                          <AlertCircle className="h-3 w-3" /> Manquant
                        </button>
                      </div>

                      {/* Input note rapide */}
                      <input
                        type="text"
                        value={item.notes || ''}
                        onChange={(e) => handleUpdateChecklistNote(item.id, e.target.value)}
                        placeholder="Note / Responsable..."
                        className="bg-slate-900 border border-slate-800 text-[10px] text-slate-300 rounded px-2 py-0.5 outline-none focus:ring-1 focus:ring-indigo-500 w-36"
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* FORMULAIRE AJOUT DE NOUVELLE PIÈCE */}
            <form onSubmit={handleAddChecklistItem} className="pt-3 border-t border-slate-850 space-y-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                + Ajouter une pièce exigée au dossier de ce bailleur
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                <input
                  type="text"
                  required
                  value={newChecklistLabel}
                  onChange={(e) => setNewChecklistLabel(e.target.value)}
                  placeholder="Intitulé du document (ex: Attestation de non-faillite)..."
                  className="sm:col-span-6 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:ring-1 focus:ring-indigo-500"
                />
                
                <select
                  value={newChecklistCategory}
                  onChange={(e) => setNewChecklistCategory(e.target.value as any)}
                  className="sm:col-span-3 bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-xs text-slate-300 outline-none"
                >
                  <option value="Administrative">Administrative</option>
                  <option value="Financiere">Financière</option>
                  <option value="Technique">Technique</option>
                  <option value="Gouvernance">Gouvernance</option>
                </select>

                <button
                  type="submit"
                  className="sm:col-span-3 bg-indigo-500 hover:bg-indigo-600 text-slate-950 font-bold text-xs px-3 py-1.5 rounded-lg transition cursor-pointer flex items-center justify-center gap-1"
                >
                  <Plus className="h-4 w-4" /> Ajouter
                </button>
              </div>
            </form>

          </div>
        </div>

      </div>

    </section>
  );
}
