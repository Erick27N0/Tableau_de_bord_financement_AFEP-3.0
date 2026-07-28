import React, { useState } from 'react';
import { Opportunity, LogFrameRow, TheoryOfChange } from '../types';
import { 
  GitMerge, 
  Table, 
  Workflow, 
  Plus, 
  Trash2, 
  Copy, 
  Check, 
  Sparkles, 
  Edit3, 
  ArrowRight, 
  Target, 
  Zap, 
  Layers, 
  ShieldAlert, 
  Download, 
  Info,
  CheckCircle2,
  ListTodo
} from 'lucide-react';

interface LogFrameToCSectionProps {
  opportunities: Opportunity[];
  onUpdateOpportunity: (updated: Opportunity) => void;
  onShowFeedback: (msg: string, type: 'success' | 'info' | 'error') => void;
}

// Modèle par défaut de Cadre Logique standard si non défini
const createDefaultLogFrame = (opp: Opportunity): LogFrameRow[] => [
  {
    id: `lf-imp-${Date.now()}`,
    niveau: 'Impact',
    niveauLabel: 'Objectif Global (Impact)',
    logiqueIntervention: `Contribuer durablement à l'amélioration du domaine "${opp.domaine}" en faveur des populations cibles : ${opp.publicVise}.`,
    indicateurs: `Pourcentage d'amélioration mesuré chez ${opp.publicVise} d'ici 2028 (Cible: +35%).`,
    sourcesVerification: "Enquêtes d'impact indépendantes et rapports statistiques régionaux.",
    hypotheses: "Stabilité socio-politique et engagement soutenu des parties prenantes locales."
  },
  {
    id: `lf-eff-${Date.now()}`,
    niveau: 'Effet',
    niveauLabel: 'Objectif Spécifique (Effet)',
    logiqueIntervention: `Déployer et pérenniser l'action "${opp.titre}" auprès des acteurs locaux en ${opp.pays.join(', ')}.`,
    indicateurs: `Nombre d'organisations et bénéficiaires actifs utilisant la solution financée (${opp.montant.toLocaleString('fr-FR')} €).`,
    sourcesVerification: "Registres d'utilisation, procès-verbaux d'ateliers et bilans de suivi.",
    hypotheses: "Adhésion des bénéficiaires et appropriation des méthodologies par les équipes terrain."
  },
  {
    id: `lf-ext-${Date.now()}`,
    niveau: 'Extrant',
    niveauLabel: 'Extrant 1 (Output)',
    logiqueIntervention: "Livrables techniques, outils de formation et dispositifs opérationnels développés et validés.",
    indicateurs: "1 kit d'outils complet opérationnel + au moins 100 personnes formées.",
    sourcesVerification: "Rapports de livrables techniques, listes d'émargement et évaluations de formation.",
    hypotheses: "Disponibilité des ressources techniques et des formateurs qualifiés."
  },
  {
    id: `lf-act-${Date.now()}`,
    niveau: 'Activite',
    niveauLabel: 'Activité 1.1',
    logiqueIntervention: "Organisation d'ateliers de co-conception et déploiement initial des activités sur le terrain.",
    indicateurs: "3 ateliers régionaux réalisés dans les zones cibles.",
    sourcesVerification: "Procès-verbaux de réunions, photos d'ateliers et pièces justificatives comptables.",
    hypotheses: "Conditions sanitaires et sécuritaires favorables."
  }
];

const createDefaultTheoryOfChange = (opp: Opportunity): TheoryOfChange => ({
  problemeDefi: `Manque d'accès et d'outils adaptés dans le domaine "${opp.domaine}" pour ${opp.publicVise} en ${opp.pays.join(', ')}.`,
  hypothesesCles: "En renforçant les capacités locales et en fournissant des outils adaptés et financés, les bénéficiaires surmonteront les freins structurels.",
  intrants: [
    `Financement sollicité : ${opp.montant.toLocaleString('fr-FR')} € auprès de ${opp.bailleur}`,
    "Équipe d'experts techniques et facilitateurs locaux",
    "Partenariats institutionnels et associatifs"
  ],
  activitesCles: [
    "Conception et adaptation des outils de travail",
    "Session de formation et transfert de compétences",
    "Campagnes de sensibilisation et ateliers communautaires"
  ],
  extrants: [
    "1 dispositif complet fonctionnel",
    "Plusieurs centaines de bénéficiaires directes formées",
    "Guide méthodologique et données de suivi disponibles"
  ],
  effetsMoyenTerme: [
    "Autonomisation accrue des structures bénéficiaires",
    "Adoption pérenne de meilleures pratiques dans la communauté"
  ],
  impactLongTerme: `Transformation systémique et amélioration durable des conditions de vie pour ${opp.publicVise}.`
});

export function LogFrameToCSection({ opportunities, onUpdateOpportunity, onShowFeedback }: LogFrameToCSectionProps) {
  const [selectedOppId, setSelectedOppId] = useState<string>(opportunities[0]?.id || '');
  const [activeTab, setActiveTab] = useState<'logframe' | 'toc'>('logframe');
  const [copied, setCopied] = useState(false);

  // Édition d'une ligne du Cadre Logique
  const [editingRowId, setEditingRowId] = useState<string | null>(null);

  // Formulaire pour ajouter une ligne au Cadre Logique
  const [newRowNiveau, setNewRowNiveau] = useState<'Impact' | 'Effet' | 'Extrant' | 'Activite'>('Extrant');
  const [newRowLabel, setNewRowLabel] = useState('');
  const [newRowLogique, setNewRowLogique] = useState('');
  const [newRowIndicateurs, setNewRowIndicateurs] = useState('');
  const [newRowSources, setNewRowSources] = useState('');
  const [newRowHypotheses, setNewRowHypotheses] = useState('');

  // Formulaire pour ajouter des items dans ToC
  const [newTocItemText, setNewTocItemText] = useState('');
  const [newTocCategory, setNewTocCategory] = useState<'intrants' | 'activitesCles' | 'extrants' | 'effetsMoyenTerme'>('activitesCles');

  const selectedOpp = opportunities.find(o => o.id === selectedOppId) || opportunities[0] || null;

  if (!selectedOpp) return null;

  // Données actives (avec fallback généré si vide)
  const currentLogFrame: LogFrameRow[] = selectedOpp.logFrame && selectedOpp.logFrame.length > 0
    ? selectedOpp.logFrame
    : createDefaultLogFrame(selectedOpp);

  const currentToC: TheoryOfChange = selectedOpp.theoryOfChange && selectedOpp.theoryOfChange.problemeDefi
    ? selectedOpp.theoryOfChange
    : createDefaultTheoryOfChange(selectedOpp);

  // Mise à jour inline du Cadre Logique
  const handleUpdateLogFrameRow = (rowId: string, field: keyof LogFrameRow, value: string) => {
    const updatedLogFrame = currentLogFrame.map(row => {
      if (row.id === rowId) {
        return { ...row, [field]: value };
      }
      return row;
    });

    onUpdateOpportunity({
      ...selectedOpp,
      logFrame: updatedLogFrame,
      theoryOfChange: currentToC
    });
  };

  // Suppression d'une ligne du Cadre Logique
  const handleDeleteLogFrameRow = (rowId: string) => {
    const updatedLogFrame = currentLogFrame.filter(r => r.id !== rowId);
    onUpdateOpportunity({
      ...selectedOpp,
      logFrame: updatedLogFrame,
      theoryOfChange: currentToC
    });
    onShowFeedback("Ligne du Cadre Logique supprimée", "info");
  };

  // Ajout d'une ligne au Cadre Logique
  const handleAddLogFrameRow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRowLogique.trim()) return;

    const newRow: LogFrameRow = {
      id: `lf-custom-${Date.now()}`,
      niveau: newRowNiveau,
      niveauLabel: newRowLabel.trim() || `${newRowNiveau} Additionnel`,
      logiqueIntervention: newRowLogique.trim(),
      indicateurs: newRowIndicateurs.trim() || 'À définir',
      sourcesVerification: newRowSources.trim() || "Rapports d'exécution",
      hypotheses: newRowHypotheses.trim() || 'Aucun risque majeur'
    };

    onUpdateOpportunity({
      ...selectedOpp,
      logFrame: [...currentLogFrame, newRow],
      theoryOfChange: currentToC
    });

    setNewRowLabel('');
    setNewRowLogique('');
    setNewRowIndicateurs('');
    setNewRowSources('');
    setNewRowHypotheses('');
    onShowFeedback("Ligne ajoutée au Cadre Logique !", "success");
  };

  // Réinitialiser / Générer un Modèle Type
  const handleResetToTemplate = () => {
    const defaultLF = createDefaultLogFrame(selectedOpp);
    const defaultToC = createDefaultTheoryOfChange(selectedOpp);

    onUpdateOpportunity({
      ...selectedOpp,
      logFrame: defaultLF,
      theoryOfChange: defaultToC
    });

    onShowFeedback("Cadre Logique et Théorie du Changement réinitialisés sur le modèle type !", "success");
  };

  // Ajout d'un item dans la Théorie du Changement
  const handleAddTocItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTocItemText.trim()) return;

    const updatedCategoryArray = [...(currentToC[newTocCategory] || []), newTocItemText.trim()];
    const updatedToC: TheoryOfChange = {
      ...currentToC,
      [newTocCategory]: updatedCategoryArray
    };

    onUpdateOpportunity({
      ...selectedOpp,
      logFrame: currentLogFrame,
      theoryOfChange: updatedToC
    });

    setNewTocItemText('');
    onShowFeedback("Élément ajouté à la chaîne causale de la Théorie du Changement !", "success");
  };

  // Suppression d'un item dans la Théorie du Changement
  const handleDeleteTocItem = (category: 'intrants' | 'activitesCles' | 'extrants' | 'effetsMoyenTerme', index: number) => {
    const updatedCategoryArray = currentToC[category].filter((_, i) => i !== index);
    const updatedToC: TheoryOfChange = {
      ...currentToC,
      [category]: updatedCategoryArray
    };

    onUpdateOpportunity({
      ...selectedOpp,
      logFrame: currentLogFrame,
      theoryOfChange: updatedToC
    });
  };

  // Mise à jour d'un champ texte direct dans la ToC
  const handleUpdateTocField = (field: 'problemeDefi' | 'hypothesesCles' | 'impactLongTerme', value: string) => {
    const updatedToC: TheoryOfChange = {
      ...currentToC,
      [field]: value
    };

    onUpdateOpportunity({
      ...selectedOpp,
      logFrame: currentLogFrame,
      theoryOfChange: updatedToC
    });
  };

  // Copie Markdown pour insertion rapide dans la proposition commerciale ou bailleur
  const handleCopyMarkdown = () => {
    let md = `# STRUCTURATION DU DOSSIER : CADRE LOGIQUE & THÉORIE DU CHANGEMENT\n`;
    md += `**Projet** : ${selectedOpp.titre}\n`;
    md += `**Bailleur cible** : ${selectedOpp.bailleur} | **Montant** : ${selectedOpp.montant.toLocaleString('fr-FR')} €\n`;
    md += `**Domaine** : ${selectedOpp.domaine} | **Pays** : ${selectedOpp.pays.join(', ')}\n\n`;

    md += `## 1. MATRICE DU CADRE LOGIQUE (LOGFRAME)\n\n`;
    md += `| Niveau & Libellé | Logique d'Intervention | Indicateurs (IOV) | Sources de Vérification (SMV) | Hypothèses & Risques |\n`;
    md += `| --- | --- | --- | --- | --- |\n`;

    currentLogFrame.forEach(row => {
      md += `| **${row.niveauLabel}** | ${row.logiqueIntervention.replace(/\|/g, '-')} | ${row.indicateurs.replace(/\|/g, '-')} | ${row.sourcesVerification.replace(/\|/g, '-')} | ${row.hypotheses.replace(/\|/g, '-')} |\n`;
    });

    md += `\n## 2. THÉORIE DU CHANGEMENT (CHAÎNE CAUSALE)\n\n`;
    md += `**Problème / Défi Initial** :\n${currentToC.problemeDefi}\n\n`;
    md += `**Hypothèses Clés** :\n${currentToC.hypothesesCles}\n\n`;
    md += `**Intrants & Ressources** :\n` + currentToC.intrants.map(i => `- ${i}`).join('\n') + `\n\n`;
    md += `**Activités Clés** :\n` + currentToC.activitesCles.map(a => `- ${a}`).join('\n') + `\n\n`;
    md += `**Extrants Immédiats (Outputs)** :\n` + currentToC.extrants.map(e => `- ${e}`).join('\n') + `\n\n`;
    md += `**Effets à Moyen Terme (Outcomes)** :\n` + currentToC.effetsMoyenTerme.map(e => `- ${e}`).join('\n') + `\n\n`;
    md += `**Impact Long Terme** :\n${currentToC.impactLongTerme}\n`;

    navigator.clipboard.writeText(md);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
    onShowFeedback("Cadre Logique & Théorie du Changement copiés au format Markdown !", "info");
  };

  return (
    <section className="bg-slate-900/40 backdrop-blur-md rounded-2xl p-6 border border-slate-800 shadow-xl space-y-6">
      
      {/* HEADER SECTION */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <h3 className="text-lg font-display font-semibold text-slate-100 flex items-center gap-2">
            <GitMerge className="h-5 w-5 text-teal-400" />
            <span>Structuration de Dossier : Cadre Logique & Théorie du Changement</span>
            <span className="text-xs bg-teal-500/10 text-teal-400 border border-teal-500/20 px-2 py-0.5 rounded-full font-mono font-medium">
              Architecture de Projet (LogFrame)
            </span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Définissez la matrice de cadre logique (Impact, Effets, Extrants, Activités) et visualisez la chaîne causale d'impact pour la note de concept.
          </p>
        </div>

        {/* BOUTONS D'ACTION (COPIE MARKDOWN + RÉINITIALISATION TEMPLATE) */}
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={handleResetToTemplate}
            className="flex items-center gap-1.5 bg-slate-950 hover:bg-slate-900 text-slate-400 hover:text-slate-200 text-xs px-3 py-2 rounded-xl border border-slate-800 transition cursor-pointer font-medium"
            title="Réinitialiser avec la matrice modèle pré-remplie"
          >
            <Sparkles className="h-3.5 w-3.5 text-amber-400" />
            <span>Modèle Type</span>
          </button>

          <button
            onClick={handleCopyMarkdown}
            className="flex items-center gap-2 bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold text-xs px-3.5 py-2 rounded-xl transition cursor-pointer shadow-lg shadow-teal-500/10"
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'Copié en Markdown !' : 'Copier pour la Subvention (Markdown)'}</span>
          </button>
        </div>
      </div>

      {/* SÉLECTEUR DE L'OPPORTUNITÉ À STRUCTURER */}
      <div className="space-y-2">
        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider flex items-center gap-1.5">
          <Target className="h-3.5 w-3.5 text-teal-400" />
          <span>Sélectionner le dossier bailleur à structurer :</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
          {opportunities.map((opp) => {
            const isSelected = opp.id === selectedOpp.id;
            return (
              <div
                key={opp.id}
                onClick={() => setSelectedOppId(opp.id)}
                className={`p-3 rounded-xl border text-left cursor-pointer transition duration-200 flex flex-col justify-between ${
                  isSelected 
                    ? 'bg-teal-500/10 border-teal-500/40 text-slate-100 shadow-lg' 
                    : 'bg-slate-950/60 hover:bg-slate-900/60 border-slate-850 text-slate-400'
                }`}
              >
                <div>
                  <div className="text-[10px] font-bold text-teal-400 font-mono truncate">{opp.bailleur}</div>
                  <div className="text-xs font-semibold leading-tight line-clamp-1 mt-0.5 text-slate-200">{opp.titre}</div>
                </div>
                <div className="mt-2 pt-2 border-t border-slate-800/60 flex items-center justify-between text-[10px] font-mono">
                  <span className="text-slate-400">{opp.montant.toLocaleString('fr-FR')} €</span>
                  <span className="text-slate-400">{opp.pays.join(', ')}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* TABS CONTRÔLE DE VUE : CADRE LOGIQUE VS THÉORIE DU CHANGEMENT */}
      <div className="flex items-center gap-2 border-b border-slate-800 pb-2">
        <button
          onClick={() => setActiveTab('logframe')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === 'logframe'
              ? 'bg-teal-500 text-slate-950 shadow-md'
              : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <Table className="h-4 w-4" />
          <span>1. Matrice de Cadre Logique (LogFrame 4x4)</span>
        </button>

        <button
          onClick={() => setActiveTab('toc')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
            activeTab === 'toc'
              ? 'bg-teal-500 text-slate-950 shadow-md'
              : 'bg-slate-950 text-slate-400 hover:text-slate-200 border border-slate-800'
          }`}
        >
          <Workflow className="h-4 w-4" />
          <span>2. Théorie du Changement (Chaîne Causale Visuelle)</span>
        </button>
      </div>

      {/* VUE 1 : MATRICE DE CADRE LOGIQUE (LOGFRAME 4x4) */}
      {activeTab === 'logframe' && (
        <div className="space-y-4">
          <div className="bg-slate-950 rounded-2xl border border-slate-800 p-4 overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse min-w-[700px]">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px] uppercase tracking-wider bg-slate-900/60">
                  <th className="p-3 w-1/5">Niveau & Libellé</th>
                  <th className="p-3 w-1/4">Logique d'Intervention</th>
                  <th className="p-3 w-1/5">Indicateurs (IOV)</th>
                  <th className="p-3 w-1/5">Sources de Vérification (SMV)</th>
                  <th className="p-3 w-1/5">Hypothèses & Risques</th>
                  <th className="p-3 w-10 text-center"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850">
                {currentLogFrame.map((row) => {
                  let badgeBg = "bg-teal-500/10 text-teal-400 border-teal-500/20";
                  if (row.niveau === 'Impact') badgeBg = "bg-purple-500/10 text-purple-400 border-purple-500/20";
                  if (row.niveau === 'Effet') badgeBg = "bg-indigo-500/10 text-indigo-400 border-indigo-500/20";
                  if (row.niveau === 'Extrant') badgeBg = "bg-sky-500/10 text-sky-400 border-sky-500/20";
                  if (row.niveau === 'Activite') badgeBg = "bg-amber-500/10 text-amber-400 border-amber-500/20";

                  return (
                    <tr key={row.id} className="hover:bg-slate-900/40 transition">
                      
                      {/* Niveau */}
                      <td className="p-3 align-top space-y-1">
                        <span className={`text-[10px] px-2 py-0.5 rounded border font-mono font-bold block w-fit ${badgeBg}`}>
                          {row.niveau}
                        </span>
                        <input
                          type="text"
                          value={row.niveauLabel}
                          onChange={(e) => handleUpdateLogFrameRow(row.id, 'niveauLabel', e.target.value)}
                          className="font-bold text-slate-200 bg-transparent border-b border-transparent focus:border-teal-500 outline-none w-full text-xs"
                        />
                      </td>

                      {/* Logique d'Intervention */}
                      <td className="p-3 align-top">
                        <textarea
                          rows={3}
                          value={row.logiqueIntervention}
                          onChange={(e) => handleUpdateLogFrameRow(row.id, 'logiqueIntervention', e.target.value)}
                          className="w-full bg-slate-900/80 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 outline-none focus:ring-1 focus:ring-teal-500 resize-y"
                        />
                      </td>

                      {/* Indicateurs (IOV) */}
                      <td className="p-3 align-top">
                        <textarea
                          rows={3}
                          value={row.indicateurs}
                          onChange={(e) => handleUpdateLogFrameRow(row.id, 'indicateurs', e.target.value)}
                          className="w-full bg-slate-900/80 border border-slate-800 rounded-lg p-2 text-xs text-slate-300 outline-none focus:ring-1 focus:ring-teal-500 resize-y"
                        />
                      </td>

                      {/* Sources (SMV) */}
                      <td className="p-3 align-top">
                        <textarea
                          rows={3}
                          value={row.sourcesVerification}
                          onChange={(e) => handleUpdateLogFrameRow(row.id, 'sourcesVerification', e.target.value)}
                          className="w-full bg-slate-900/80 border border-slate-800 rounded-lg p-2 text-xs text-slate-300 outline-none focus:ring-1 focus:ring-teal-500 resize-y"
                        />
                      </td>

                      {/* Hypothèses & Risques */}
                      <td className="p-3 align-top">
                        <textarea
                          rows={3}
                          value={row.hypotheses}
                          onChange={(e) => handleUpdateLogFrameRow(row.id, 'hypotheses', e.target.value)}
                          className="w-full bg-slate-900/80 border border-slate-800 rounded-lg p-2 text-xs text-slate-400 outline-none focus:ring-1 focus:ring-teal-500 resize-y"
                        />
                      </td>

                      {/* Supprimer */}
                      <td className="p-3 align-top text-center">
                        <button
                          onClick={() => handleDeleteLogFrameRow(row.id)}
                          className="text-slate-600 hover:text-rose-400 p-1 rounded transition cursor-pointer"
                          title="Supprimer la ligne"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {/* FORMULAIRE D'AJOUT D'UNE LIGNE AU CADRE LOGIQUE */}
          <form onSubmit={handleAddLogFrameRow} className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-850 pb-2">
              <span className="text-xs font-bold text-slate-300 flex items-center gap-1.5">
                <Plus className="h-4 w-4 text-teal-400" /> Ajouter un élément au Cadre Logique
              </span>
              <span className="text-[10px] text-slate-500">Ajoutez des Extrants ou Activités spécifiques</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div>
                <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Niveau Cadre</label>
                <select
                  value={newRowNiveau}
                  onChange={(e) => setNewRowNiveau(e.target.value as any)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 outline-none"
                >
                  <option value="Impact">Impact (Global)</option>
                  <option value="Effet">Effet (Spécifique)</option>
                  <option value="Extrant">Extrant (Output)</option>
                  <option value="Activite">Activité (Input/Task)</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Libellé Ligne</label>
                <input
                  type="text"
                  placeholder="ex: Extrant 2 ou Activité 1.2..."
                  value={newRowLabel}
                  onChange={(e) => setNewRowLabel(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>

              <div className="md:col-span-2">
                <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">Logique d'Intervention</label>
                <input
                  type="text"
                  required
                  placeholder="Description claire du résultat ou de l'activité..."
                  value={newRowLogique}
                  onChange={(e) => setNewRowLogique(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 outline-none focus:ring-1 focus:ring-teal-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <input
                type="text"
                placeholder="Indicateur (IOV) ex: 50 participants formés..."
                value={newRowIndicateurs}
                onChange={(e) => setNewRowIndicateurs(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-300 outline-none"
              />
              <input
                type="text"
                placeholder="Source de vérification (SMV) ex: Liste d'émargement..."
                value={newRowSources}
                onChange={(e) => setNewRowSources(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-300 outline-none"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Hypothèses / Risques..."
                  value={newRowHypotheses}
                  onChange={(e) => setNewRowHypotheses(e.target.value)}
                  className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-300 outline-none"
                />
                <button
                  type="submit"
                  className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold text-xs px-4 py-2 rounded-lg transition shrink-0 cursor-pointer"
                >
                  Ajouter
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* VUE 2 : THÉORIE DU CHANGEMENT (CHAÎNE CAUSALE VISUELLE) */}
      {activeTab === 'toc' && (
        <div className="space-y-6">
          
          {/* CARTES DE DÉPART : PROBLÈME & HYPOTHÈSES */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Problème de départ */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-rose-900/30 space-y-2">
              <div className="flex items-center gap-2 text-rose-400 font-bold text-xs uppercase tracking-wider">
                <ShieldAlert className="h-4 w-4" />
                <span>1. Problème / Défi de Départ</span>
              </div>
              <textarea
                rows={3}
                value={currentToC.problemeDefi}
                onChange={(e) => handleUpdateTocField('problemeDefi', e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 outline-none focus:ring-1 focus:ring-rose-500 resize-y"
              />
            </div>

            {/* Hypothèses Clés */}
            <div className="bg-slate-950 p-4 rounded-2xl border border-amber-900/30 space-y-2">
              <div className="flex items-center gap-2 text-amber-400 font-bold text-xs uppercase tracking-wider">
                <Sparkles className="h-4 w-4" />
                <span>2. Hypothèses Clés de Changement</span>
              </div>
              <textarea
                rows={3}
                value={currentToC.hypothesesCles}
                onChange={(e) => handleUpdateTocField('hypothesesCles', e.target.value)}
                className="w-full bg-slate-900/90 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 outline-none focus:ring-1 focus:ring-amber-500 resize-y"
              />
            </div>

          </div>

          {/* FLUX CAUSAL EN 4 BLOCS CONNECTÉS PAR DES FLÈCHES */}
          <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800 space-y-4">
            <div className="text-xs font-bold text-slate-300 flex items-center gap-2">
              <Workflow className="h-4 w-4 text-teal-400" />
              <span>Chaîne Causale d'Impact : Des Intrants au Changement Systémique</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 relative">
              
              {/* BLOC 1 : INTRANTS (INPUTS) */}
              <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-teal-400 border-b border-slate-800 pb-2">
                  <span>Intrants (Inputs)</span>
                  <span className="text-[10px] font-mono text-slate-500">{currentToC.intrants.length}</span>
                </div>
                <div className="space-y-2">
                  {currentToC.intrants.map((item, idx) => (
                    <div key={idx} className="p-2 bg-slate-950 rounded-lg border border-slate-850 text-xs text-slate-300 flex justify-between items-start gap-1">
                      <span>• {item}</span>
                      <button onClick={() => handleDeleteTocItem('intrants', idx)} className="text-slate-600 hover:text-rose-400">
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* BLOC 2 : ACTIVITÉS */}
              <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-sky-400 border-b border-slate-800 pb-2">
                  <span>Activités Clés</span>
                  <span className="text-[10px] font-mono text-slate-500">{currentToC.activitesCles.length}</span>
                </div>
                <div className="space-y-2">
                  {currentToC.activitesCles.map((item, idx) => (
                    <div key={idx} className="p-2 bg-slate-950 rounded-lg border border-slate-850 text-xs text-slate-300 flex justify-between items-start gap-1">
                      <span>• {item}</span>
                      <button onClick={() => handleDeleteTocItem('activitesCles', idx)} className="text-slate-600 hover:text-rose-400">
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* BLOC 3 : EXTRANTS (OUTPUTS) */}
              <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-indigo-400 border-b border-slate-800 pb-2">
                  <span>Extrants (Outputs)</span>
                  <span className="text-[10px] font-mono text-slate-500">{currentToC.extrants.length}</span>
                </div>
                <div className="space-y-2">
                  {currentToC.extrants.map((item, idx) => (
                    <div key={idx} className="p-2 bg-slate-950 rounded-lg border border-slate-850 text-xs text-slate-300 flex justify-between items-start gap-1">
                      <span>• {item}</span>
                      <button onClick={() => handleDeleteTocItem('extrants', idx)} className="text-slate-600 hover:text-rose-400">
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* BLOC 4 : EFFETS (OUTCOMES) */}
              <div className="bg-slate-900/80 p-3.5 rounded-xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-purple-400 border-b border-slate-800 pb-2">
                  <span>Effets Moyen Terme</span>
                  <span className="text-[10px] font-mono text-slate-500">{currentToC.effetsMoyenTerme.length}</span>
                </div>
                <div className="space-y-2">
                  {currentToC.effetsMoyenTerme.map((item, idx) => (
                    <div key={idx} className="p-2 bg-slate-950 rounded-lg border border-slate-850 text-xs text-slate-300 flex justify-between items-start gap-1">
                      <span>• {item}</span>
                      <button onClick={() => handleDeleteTocItem('effetsMoyenTerme', idx)} className="text-slate-600 hover:text-rose-400">
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* FORMULAIRE D'AJOUT D'ÉLÉMENT À LA CHAÎNE CAUSALE */}
            <form onSubmit={handleAddTocItem} className="pt-3 border-t border-slate-850 flex flex-col sm:flex-row gap-2">
              <select
                value={newTocCategory}
                onChange={(e) => setNewTocCategory(e.target.value as any)}
                className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 outline-none"
              >
                <option value="intrants">Intrants (Inputs)</option>
                <option value="activitesCles">Activités Clés</option>
                <option value="extrants">Extrants (Outputs)</option>
                <option value="effetsMoyenTerme">Effets à Moyen Terme</option>
              </select>

              <input
                type="text"
                required
                placeholder="Nouvel élément (ex: 20 ateliers communautaires, 1 rapport de capitalisation)..."
                value={newTocItemText}
                onChange={(e) => setNewTocItemText(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 outline-none focus:ring-1 focus:ring-teal-500"
              />

              <button
                type="submit"
                className="bg-teal-500 hover:bg-teal-600 text-slate-950 font-bold text-xs px-4 py-1.5 rounded-lg transition shrink-0 cursor-pointer"
              >
                + Ajouter au flux
              </button>
            </form>
          </div>

          {/* IMPACT À LONG TERME (COURONNEMENT) */}
          <div className="bg-gradient-to-r from-purple-950/40 via-teal-950/30 to-slate-950 p-5 rounded-2xl border border-purple-500/30 space-y-2">
            <div className="flex items-center gap-2 text-purple-400 font-bold text-xs uppercase tracking-wider">
              <Zap className="h-4 w-4" />
              <span>3. Impact Sociétal / Systémique à Long Terme (Ultimate Impact)</span>
            </div>
            <textarea
              rows={2}
              value={currentToC.impactLongTerme}
              onChange={(e) => handleUpdateTocField('impactLongTerme', e.target.value)}
              className="w-full bg-slate-900/90 border border-purple-500/30 rounded-xl p-3 text-xs text-purple-100 font-semibold outline-none focus:ring-1 focus:ring-purple-400 resize-y"
            />
          </div>

        </div>
      )}

    </section>
  );
}
