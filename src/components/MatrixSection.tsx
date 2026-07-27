import React, { useState } from 'react';
import { Opportunity } from '../types';
import { Target, Zap, Rocket, AlertTriangle, Layers, Edit, Check, ChevronRight, Info } from 'lucide-react';

interface MatrixSectionProps {
  opportunities: Opportunity[];
  onUpdateOpportunity: (updated: Opportunity) => void;
  onOpenEditModal: (opp: Opportunity) => void;
}

export function MatrixSection({ opportunities, onUpdateOpportunity, onOpenEditModal }: MatrixSectionProps) {
  const [selectedOppId, setSelectedOppId] = useState<string | null>(opportunities[0]?.id || null);
  const [filterStage, setFilterStage] = useState<string>('Tous');

  const selectedOpp = opportunities.find(o => o.id === selectedOppId) || null;

  // Filtrer les opportunités à afficher sur la matrice
  const displayOpps = opportunities.filter(opp => {
    if (filterStage === 'Tous') return true;
    return opp.etape === filterStage;
  });

  // Fonction pour déterminer le quadrant
  const getQuadrant = (impact: number = 5, effort: number = 5) => {
    if (impact >= 5.5 && effort <= 5) {
      return {
        label: "Victoires Rapides (Quick Wins)",
        color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30",
        badgeBg: "bg-emerald-500",
        desc: "Projets à fort impact et faible complexité. Priorité absolue d'exécution !"
      };
    } else if (impact >= 5.5 && effort > 5) {
      return {
        label: "Projets Piliers / Majeurs",
        color: "text-indigo-400 bg-indigo-500/10 border-indigo-500/30",
        badgeBg: "bg-indigo-500",
        desc: "Fort rendement financier mais demande une préparation rigoureuse et du temps."
      };
    } else if (impact < 5.5 && effort <= 5) {
      return {
        label: "Tâches Opportunistes / Secondaires",
        color: "text-amber-400 bg-amber-500/10 border-amber-500/30",
        badgeBg: "bg-amber-500",
        desc: "Opportunités à traiter si l'équipe dispose de temps supplémentaire."
      };
    } else {
      return {
        label: "À Éviter / Bas Rendement",
        color: "text-rose-400 bg-rose-500/10 border-rose-500/30",
        badgeBg: "bg-rose-500",
        desc: "Lourd investissement en ressources pour un impact modeste. À réévaluer."
      };
    }
  };

  const handleSliderChange = (field: 'impact' | 'effort', value: number) => {
    if (!selectedOpp) return;
    const updated: Opportunity = {
      ...selectedOpp,
      [field]: value
    };
    onUpdateOpportunity(updated);
  };

  return (
    <section className="bg-slate-900/40 backdrop-blur-md rounded-2xl p-6 border border-slate-800 shadow-xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
        <div>
          <h3 className="text-lg font-display font-semibold text-slate-100 flex items-center gap-2">
            <Target className="h-5 w-5 text-emerald-400" />
            <span>Matrice Stratégique d'Arbitrage (Impact vs Effort)</span>
            <span className="text-xs bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full font-mono font-medium">
              Aide à la Décision 2D
            </span>
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Visualisez et priorisez vos opportunités de financement selon leur impact potentiel et l'effort de soumission requis.
          </p>
        </div>

        {/* Filtre par étape */}
        <div className="flex items-center gap-2 text-xs">
          <span className="text-slate-400">Filtrer l'étape :</span>
          <select 
            value={filterStage}
            onChange={(e) => setFilterStage(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 outline-none focus:ring-1 focus:ring-emerald-500"
          >
            <option value="Tous">Toutes les étapes</option>
            <option value="identifie">Identifié</option>
            <option value="qualification">Qualifié</option>
            <option value="redaction">En rédaction</option>
            <option value="soumis">Soumis</option>
            <option value="obtenu">Obtenu (Succès)</option>
            <option value="rejete">Rejeté</option>
          </select>
        </div>
      </div>

      {/* Grid 2 Colonnes : Matrice 2D + Inspecteur d'arbitrage */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* COLONNE GAUCHE (2/3) : LE QUADRANT INTERACTIF 2D */}
        <div className="lg:col-span-2 space-y-3">
          
          {/* Legend Quadrants */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
            <div className="p-2 rounded-lg bg-emerald-950/30 border border-emerald-900/40 text-emerald-300 flex items-center gap-1.5 font-medium">
              <Zap className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
              <span>1. Victoires Rapides</span>
            </div>
            <div className="p-2 rounded-lg bg-indigo-950/30 border border-indigo-900/40 text-indigo-300 flex items-center gap-1.5 font-medium">
              <Rocket className="h-3.5 w-3.5 text-indigo-400 shrink-0" />
              <span>2. Projets Majeurs</span>
            </div>
            <div className="p-2 rounded-lg bg-amber-950/30 border border-amber-900/40 text-amber-300 flex items-center gap-1.5 font-medium">
              <Target className="h-3.5 w-3.5 text-amber-400 shrink-0" />
              <span>3. Opportunistes</span>
            </div>
            <div className="p-2 rounded-lg bg-rose-950/30 border border-rose-900/40 text-rose-300 flex items-center gap-1.5 font-medium">
              <AlertTriangle className="h-3.5 w-3.5 text-rose-400 shrink-0" />
              <span>4. À Éviter</span>
            </div>
          </div>

          {/* Canvas Matrice 2D */}
          <div className="relative bg-slate-950 rounded-2xl border border-slate-800 p-6 min-h-[420px] flex flex-col justify-between overflow-hidden select-none">
            
            {/* Lignes médianes d'axes */}
            <div className="absolute inset-x-0 top-1/2 border-b border-dashed border-slate-800 z-0"></div>
            <div className="absolute inset-y-0 left-1/2 border-r border-dashed border-slate-800 z-0"></div>

            {/* Arrière-plans colorés légers des 4 Quadrants */}
            <div className="absolute top-0 left-0 w-1/2 h-1/2 bg-emerald-500/5 pointer-events-none p-3 text-[10px] font-bold font-mono text-emerald-500/40 uppercase">
              ⚡ Victoires Rapides (High Impact / Low Effort)
            </div>
            <div className="absolute top-0 right-0 w-1/2 h-1/2 bg-indigo-500/5 pointer-events-none p-3 text-right text-[10px] font-bold font-mono text-indigo-500/40 uppercase">
              🚀 Projets Majeurs (High Impact / High Effort)
            </div>
            <div className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-amber-500/5 pointer-events-none p-3 flex items-end text-[10px] font-bold font-mono text-amber-500/40 uppercase">
              🎯 Opportunistes (Low Impact / Low Effort)
            </div>
            <div className="absolute bottom-0 right-0 w-1/2 h-1/2 bg-rose-500/5 pointer-events-none p-3 flex items-end justify-end text-[10px] font-bold font-mono text-rose-500/40 uppercase">
              ⚠️ À Éviter (Low Impact / High Effort)
            </div>

            {/* Labels d'Axes */}
            <div className="absolute -left-12 top-1/2 -rotate-90 origin-center text-[10px] font-mono font-bold text-slate-500 tracking-wider uppercase pointer-events-none">
              Impact Stratégique →
            </div>
            <div className="absolute bottom-1 left-1/2 -translate-x-1/2 text-[10px] font-mono font-bold text-slate-500 tracking-wider uppercase pointer-events-none">
              Effort / Complexité de Montage →
            </div>

            {/* Points d'opportunités sur la matrice */}
            <div className="relative w-full h-[360px] my-auto z-10">
              {displayOpps.length === 0 ? (
                <div className="h-full flex items-center justify-center text-slate-500 text-xs italic">
                  Aucune opportunité dans cette catégorie.
                </div>
              ) : (
                displayOpps.map((opp) => {
                  const impactVal = opp.impact ?? 5;
                  const effortVal = opp.effort ?? 5;

                  // Calcul des coordonnées en % (Impact = Y inversé car 10 est en haut)
                  // Effort : 1 = 5%, 10 = 95%
                  // Impact : 10 = 5%, 1 = 95%
                  const posX = Math.max(8, Math.min(92, ((effortVal - 1) / 9) * 84 + 8));
                  const posY = Math.max(8, Math.min(92, 100 - (((impactVal - 1) / 9) * 84 + 8)));

                  const isSelected = selectedOppId === opp.id;

                  // Style de la puce selon statut
                  let dotBg = "bg-sky-500 ring-sky-500/30";
                  if (opp.etape === 'obtenu') dotBg = "bg-emerald-400 ring-emerald-400/40";
                  else if (opp.etape === 'rejete') dotBg = "bg-rose-500 ring-rose-500/30";
                  else if (opp.etape === 'redaction') dotBg = "bg-amber-400 ring-amber-400/30";
                  else if (opp.etape === 'soumis') dotBg = "bg-indigo-400 ring-indigo-400/30";

                  return (
                    <div
                      key={opp.id}
                      onClick={() => setSelectedOppId(opp.id)}
                      style={{ left: `${posX}%`, top: `${posY}%` }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all duration-300 group z-20 ${
                        isSelected ? 'scale-110 z-30' : 'hover:scale-105'
                      }`}
                    >
                      {/* Puce Visuelle */}
                      <div className={`relative flex items-center justify-center rounded-full transition-all ${
                        isSelected 
                          ? `${dotBg} ring-8 w-7 h-7 text-slate-950 font-bold text-xs shadow-lg` 
                          : `${dotBg} ring-4 w-5 h-5 text-slate-950 font-semibold text-[10px]`
                      }`}>
                        {opp.montant >= 100000 ? '€€' : '€'}
                      </div>

                      {/* Tooltip / Card au survol ou sélection */}
                      <div className={`absolute left-1/2 -translate-x-1/2 bottom-full mb-2 w-48 bg-slate-900 border text-slate-100 p-2 rounded-xl shadow-2xl pointer-events-none transition-all duration-200 ${
                        isSelected 
                          ? 'border-emerald-500/50 opacity-100 scale-100' 
                          : 'border-slate-800 opacity-0 group-hover:opacity-100 scale-95'
                      }`}>
                        <div className="text-[10px] font-bold text-emerald-400 truncate">{opp.bailleur}</div>
                        <div className="text-xs font-semibold leading-tight line-clamp-2 mt-0.5">{opp.titre}</div>
                        <div className="mt-1.5 flex items-center justify-between text-[10px] font-mono border-t border-slate-800 pt-1 text-slate-300">
                          <span>{opp.montant.toLocaleString('fr-FR')} €</span>
                          <span className="text-slate-400">Imp:{impactVal} | Eff:{effortVal}</span>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

          </div>
        </div>

        {/* COLONNE DROITE (1/3) : PANNEAU D'INSPECTION & AJUSTEMENT D'ARBITRAGE */}
        <div className="bg-slate-950 rounded-2xl border border-slate-800 p-5 space-y-4 flex flex-col justify-between">
          
          {selectedOpp ? (() => {
            const quad = getQuadrant(selectedOpp.impact ?? 5, selectedOpp.effort ?? 5);

            return (
              <div className="space-y-4">
                {/* Header Opportunité sélectionnée */}
                <div className="border-b border-slate-800/80 pb-3">
                  <div className="flex items-center justify-between text-[10px] text-slate-400 font-mono mb-1">
                    <span>SELECTIONNÉ SUR LA MATRICE</span>
                    <button 
                      onClick={() => onOpenEditModal(selectedOpp)}
                      className="text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Edit className="h-3 w-3" /> Éditer fiche
                    </button>
                  </div>
                  <h4 className="font-display font-bold text-sm text-slate-100 leading-snug">
                    {selectedOpp.titre}
                  </h4>
                  <p className="text-xs text-slate-400 font-medium mt-0.5">
                    {selectedOpp.bailleur}
                  </p>
                </div>

                {/* Badge Quadrant d'Arbitrage */}
                <div className={`p-3 rounded-xl border ${quad.color} space-y-1`}>
                  <div className="text-xs font-bold flex items-center gap-1.5">
                    <span className={`h-2 w-2 rounded-full ${quad.badgeBg}`}></span>
                    {quad.label}
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    {quad.desc}
                  </p>
                </div>

                {/* SLIDERS EN TEMPS RÉEL DE L'IMPACT ET DE L'EFFORT */}
                <div className="space-y-4 bg-slate-900/60 p-3.5 rounded-xl border border-slate-800">
                  <div className="text-xs font-bold text-slate-200 flex items-center justify-between">
                    <span>Ajuster l'Arbitrage</span>
                    <span className="text-[10px] text-slate-400 font-mono">Scores de 1 à 10</span>
                  </div>

                  {/* Slider Impact */}
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-300">Impact Stratégique & Financier :</span>
                      <span className="font-mono font-bold text-emerald-400">{selectedOpp.impact ?? 5} / 10</span>
                    </div>
                    <input 
                      type="range"
                      min="1"
                      max="10"
                      step="1"
                      value={selectedOpp.impact ?? 5}
                      onChange={(e) => handleSliderChange('impact', parseInt(e.target.value))}
                      className="w-full accent-emerald-400 bg-slate-800 rounded-lg h-2 cursor-pointer"
                    />
                    <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                      <span>1 (Modeste)</span>
                      <span>10 (Transformateur)</span>
                    </div>
                  </div>

                  {/* Slider Effort */}
                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between text-xs font-medium">
                      <span className="text-slate-300">Effort & Complexité de Rédaction :</span>
                      <span className="font-mono font-bold text-amber-400">{selectedOpp.effort ?? 5} / 10</span>
                    </div>
                    <input 
                      type="range"
                      min="1"
                      max="10"
                      step="1"
                      value={selectedOpp.effort ?? 5}
                      onChange={(e) => handleSliderChange('effort', parseInt(e.target.value))}
                      className="w-full accent-amber-400 bg-slate-800 rounded-lg h-2 cursor-pointer"
                    />
                    <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                      <span>1 (Simple)</span>
                      <span>10 (Très Lourd)</span>
                    </div>
                  </div>
                </div>

                {/* Métriques clés rapides */}
                <div className="grid grid-cols-2 gap-2 text-xs font-mono">
                  <div className="p-2 bg-slate-900 border border-slate-800 rounded-lg">
                    <span className="text-[10px] text-slate-500 block uppercase">Montant</span>
                    <span className="font-bold text-slate-200">{selectedOpp.montant.toLocaleString('fr-FR')} €</span>
                  </div>
                  <div className="p-2 bg-slate-900 border border-slate-800 rounded-lg">
                    <span className="text-[10px] text-slate-500 block uppercase">Échéance</span>
                    <span className="font-bold text-slate-200">{selectedOpp.echeance}</span>
                  </div>
                </div>

              </div>
            );
          })() : (
            <div className="h-full flex items-center justify-center text-center p-6 text-slate-500 text-xs italic">
              Cliquez sur une opportunité dans la matrice pour inspecter et ajuster ses scores.
            </div>
          )}

          <div className="text-[10px] text-slate-500 flex items-center gap-1.5 border-t border-slate-850 pt-3">
            <Info className="h-3.5 w-3.5 shrink-0 text-slate-400" />
            <span>Ajustez les sliders pour repositionner l'opportunité instantanément sur la matrice.</span>
          </div>

        </div>

      </div>
    </section>
  );
}
