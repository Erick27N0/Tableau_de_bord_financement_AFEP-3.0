import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Search, Filter, Plus, Edit, Trash2, Calendar as CalendarIcon, 
  FileDown, FileUp, AlertTriangle, CheckSquare, Square, 
  ChevronRight, Check, ArrowRight, BookOpen, MapPin, 
  Globe, Euro, BarChart3, PieChart, Activity, RefreshCw, X, HelpCircle
} from 'lucide-react';
import { Opportunity, ActionItem, JournalEntry } from './types';
import { APP_CONFIG, INITIAL_DATA } from './initialData';
import { MatrixSection } from './components/MatrixSection';
import { EligibilityChecklistSection } from './components/EligibilityChecklistSection';
import { LogFrameToCSection } from './components/LogFrameToCSection';

export default function App() {
  // --- ÉTAT GLOBAL DE L'APPLICATION ---
  const [opportunities, setOpportunities] = useState<Opportunity[]>(() => {
    try {
      const stored = localStorage.getItem('afep_funding_opportunities');
      return stored ? JSON.parse(stored) : INITIAL_DATA.opportunites;
    } catch (e) {
      console.error("Erreur de chargement des opportunités", e);
      return INITIAL_DATA.opportunites;
    }
  });

  const [actions, setActions] = useState<ActionItem[]>(() => {
    try {
      const stored = localStorage.getItem('afep_funding_actions');
      return stored ? JSON.parse(stored) : INITIAL_DATA.actions;
    } catch (e) {
      console.error("Erreur de chargement des actions", e);
      return INITIAL_DATA.actions;
    }
  });

  const [journal, setJournal] = useState<JournalEntry[]>(() => {
    try {
      const stored = localStorage.getItem('afep_funding_journal');
      return stored ? JSON.parse(stored) : INITIAL_DATA.journal;
    } catch (e) {
      console.error("Erreur de chargement du journal", e);
      return INITIAL_DATA.journal;
    }
  });

  // Sauvegarde persistante locale
  useEffect(() => {
    localStorage.setItem('afep_funding_opportunities', JSON.stringify(opportunities));
  }, [opportunities]);

  useEffect(() => {
    localStorage.setItem('afep_funding_actions', JSON.stringify(actions));
  }, [actions]);

  useEffect(() => {
    localStorage.setItem('afep_funding_journal', JSON.stringify(journal));
  }, [journal]);

  // --- ÉTATS D'INTERFACE (MODALS, FILTRES, RECHERCHE, ETC) ---
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCountry, setFilterCountry] = useState('Tous');
  const [filterDomain, setFilterDomain] = useState('Tous');
  const [filterStage, setFilterStage] = useState('Tous');
  const [filterType, setFilterType] = useState('Tous'); // "Tous", "Réel", "Exemple"
  const [sortField, setSortField] = useState<'echeance' | 'montant'>('echeance');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('asc');

  // État de l'action en cours d'ajout
  const [newActionText, setNewActionText] = useState('');
  const [newActionPriority, setNewActionPriority] = useState<'Haute' | 'Moyenne' | 'Basse'>('Moyenne');
  const [newActionOppId, setNewActionOppId] = useState('');

  // État du journal en cours d'ajout
  const [newJournalText, setNewJournalText] = useState('');

  // États des Modals (Ajout / Édition d'opportunités)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<'add' | 'edit'>('add');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Formulaire d'opportunité
  const [formTitre, setFormTitre] = useState('');
  const [formBailleur, setFormBailleur] = useState('');
  const [formThematique, setFormThematique] = useState('');
  const [formPays, setFormPays] = useState<string[]>([]);
  const [formDomaine, setFormDomaine] = useState('');
  const [formMontant, setFormMontant] = useState(0);
  const [formEcheance, setFormEcheance] = useState('');
  const [formCriteres, setFormCriteres] = useState('');
  const [formUrl, setFormUrl] = useState('');
  const [formPublicVise, setFormPublicVise] = useState('');
  const [formEtape, setFormEtape] = useState('identifie');
  const [formIsExemple, setFormIsExemple] = useState(false);
  const [formImpact, setFormImpact] = useState(7);
  const [formEffort, setFormEffort] = useState(5);

  // État du calendrier interactif
  const [selectedCalendarDate, setSelectedCalendarDate] = useState<string | null>(null);
  const [currentCalendarYear, setCurrentCalendarYear] = useState(2026);
  const [currentCalendarMonth, setCurrentCalendarMonth] = useState(7); // Juillet (1-indexé)

  // Message de feedback d'import/export
  const [feedbackMsg, setFeedbackMsg] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // --- COMPORTEMENTS IMPORT / EXPORT & RESET ---
  const handleExportJSON = () => {
    const dataToExport = {
      config: APP_CONFIG,
      opportunites: opportunities,
      actions: actions,
      journal: journal
    };
    const blob = new Blob([JSON.stringify(dataToExport, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `afep_suivi_projets_sauvegarde_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
    showFeedback("Configuration et données exportées en JSON avec succès !", "success");
  };

  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (parsed && Array.isArray(parsed.opportunites) && Array.isArray(parsed.actions) && Array.isArray(parsed.journal)) {
          setOpportunities(parsed.opportunites);
          setActions(parsed.actions);
          setJournal(parsed.journal);
          showFeedback("Données et pipeline importés avec succès !", "success");
        } else {
          showFeedback("Format de fichier invalide. Assurez-vous d'importer un fichier JSON exporté depuis cette application.", "error");
        }
      } catch (err) {
        showFeedback("Erreur de lecture du fichier JSON.", "error");
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  const handleExportCSV = () => {
    // Entêtes CSV
    const headers = ["ID", "Titre", "Bailleur", "Thematique", "Pays", "Domaine", "Montant", "Echeance", "Etape", "Type (Exemple/Reel)", "Public Vise", "Criteres", "Lien"];
    const rows = filteredOpportunities.map(opp => [
      opp.id,
      `"${opp.titre.replace(/"/g, '""')}"`,
      `"${opp.bailleur.replace(/"/g, '""')}"`,
      `"${opp.thematique.replace(/"/g, '""')}"`,
      `"${opp.pays.join(', ')}"`,
      `"${opp.domaine}"`,
      opp.montant,
      opp.echeance,
      opp.etape,
      opp.isExemple ? "Exemple" : "Reel",
      `"${opp.publicVise.replace(/"/g, '""')}"`,
      `"${opp.criteres.replace(/"/g, '""')}"`,
      `"${opp.url}"`
    ]);

    const csvContent = "\uFEFF" + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `afep_opportunites_finance_export.csv`;
    link.click();
    URL.revokeObjectURL(url);
    showFeedback("Tableau exporté en CSV pour Excel !", "success");
  };

  const handleResetToDefault = () => {
    if (window.confirm("Êtes-vous sûr de vouloir restaurer les données d'exemple initiales ? Toutes vos modifications locales actuelles seront écrasées.")) {
      setOpportunities(INITIAL_DATA.opportunites);
      setActions(INITIAL_DATA.actions);
      setJournal(INITIAL_DATA.journal);
      showFeedback("Données réinitialisées aux valeurs d'exemple !", "success");
    }
  };

  const showFeedback = (text: string, type: 'success' | 'error') => {
    setFeedbackMsg({ text, type });
    setTimeout(() => setFeedbackMsg(null), 4000);
  };

  // --- LOGIQUE FINANCIÈRE ET STATISTIQUES ---
  const totalTarget = APP_CONFIG.targetAmount; // 300 000 €
  
  // Somme des financements effectivement obtenus
  const totalObtained = useMemo(() => {
    return opportunities
      .filter(opp => opp.etape === 'obtenu')
      .reduce((sum, opp) => sum + opp.montant, 0);
  }, [opportunities]);

  // Valeur active du pipeline (toutes les opportunités qualifiées, en rédaction, soumises, hors obtenu et rejeté)
  const activePipelineValue = useMemo(() => {
    const activeStages = ['identifie', 'qualification', 'redaction', 'soumis'];
    return opportunities
      .filter(opp => activeStages.includes(opp.etape))
      .reduce((sum, opp) => sum + opp.montant, 0);
  }, [opportunities]);

  const progressPercentage = Math.min(100, Math.round((totalObtained / totalTarget) * 100));

  // Nombre de dossiers soumis (soumis + obtenu)
  const submittedCount = useMemo(() => {
    return opportunities.filter(opp => ['soumis', 'obtenu'].includes(opp.etape)).length;
  }, [opportunities]);

  // --- DATES ET ALERTES D'ÉCHÉANCES ---
  const currentDate = new Date('2026-07-15'); // Date de simulation actuelle de l'utilisateur

  const getDaysRemaining = (dateStr: string) => {
    const target = new Date(dateStr);
    const diffTime = target.getTime() - currentDate.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  // Liste des opportunités urgentes (échéance <= 30 jours et non encore obtenues ou rejetées)
  const urgentOpportunities = useMemo(() => {
    return opportunities
      .filter(opp => !['obtenu', 'rejete'].includes(opp.etape))
      .map(opp => ({
        ...opp,
        daysRemaining: getDaysRemaining(opp.echeance)
      }))
      .filter(opp => opp.daysRemaining <= 30)
      .sort((a, b) => a.daysRemaining - b.daysRemaining);
  }, [opportunities]);

  // --- FILTRAGE ET TRI DES OPPORTUNITÉS ---
  const filteredOpportunities = useMemo(() => {
    return opportunities.filter(opp => {
      // Recherche textuelle
      const textMatch = searchQuery === '' || 
        opp.titre.toLowerCase().includes(searchQuery.toLowerCase()) ||
        opp.bailleur.toLowerCase().includes(searchQuery.toLowerCase()) ||
        opp.thematique.toLowerCase().includes(searchQuery.toLowerCase()) ||
        opp.criteres.toLowerCase().includes(searchQuery.toLowerCase()) ||
        opp.publicVise.toLowerCase().includes(searchQuery.toLowerCase());

      // Filtre Pays
      const countryMatch = filterCountry === 'Tous' || opp.pays.includes(filterCountry);

      // Filtre Domaine
      const domainMatch = filterDomain === 'Tous' || opp.domaine === filterDomain;

      // Filtre Étape
      const stageMatch = filterStage === 'Tous' || opp.etape === filterStage;

      // Filtre Type (Exemple vs Réel)
      const typeMatch = filterType === 'Tous' || 
        (filterType === 'Exemple' && opp.isExemple) ||
        (filterType === 'Réel' && !opp.isExemple);

      return textMatch && countryMatch && domainMatch && stageMatch && typeMatch;
    }).sort((a, b) => {
      if (sortField === 'echeance') {
        const dateA = new Date(a.echeance).getTime();
        const dateB = new Date(b.echeance).getTime();
        return sortDirection === 'asc' ? dateA - dateB : dateB - dateA;
      } else {
        return sortDirection === 'asc' ? a.montant - b.montant : b.montant - a.montant;
      }
    });
  }, [opportunities, searchQuery, filterCountry, filterDomain, filterStage, filterType, sortField, sortDirection]);

  // --- CALCUL DES GRAPHOPHIQUES KPI (SVG SUR MESURE) ---

  // KPI 1: Par pays (Sénégal, Cameroun, Tchad)
  const kpiDataByCountry = useMemo(() => {
    const data: Record<string, { total: number; count: number }> = {};
    APP_CONFIG.countries.forEach(c => {
      data[c] = { total: 0, count: 0 };
    });

    opportunities.forEach(opp => {
      opp.pays.forEach(p => {
        if (data[p]) {
          data[p].total += opp.montant;
          data[p].count += 1;
        }
      });
    });

    return Object.entries(data).map(([pays, stats]) => ({
      name: pays,
      value: stats.total,
      count: stats.count
    }));
  }, [opportunities]);

  // KPI 2: Par domaine (Donut chart)
  const kpiDataByDomain = useMemo(() => {
    const data: Record<string, { total: number; count: number }> = {};
    APP_CONFIG.domains.forEach(d => {
      data[d] = { total: 0, count: 0 };
    });

    opportunities.forEach(opp => {
      if (data[opp.domaine]) {
        data[opp.domaine].total += opp.montant;
        data[opp.domaine].count += 1;
      }
    });

    return Object.entries(data).map(([domaine, stats]) => ({
      name: domaine,
      value: stats.total,
      count: stats.count
    }));
  }, [opportunities]);

  // KPI 3: Évolution et progression mensuelle (Line chart des échéances)
  const kpiTimelineData = useMemo(() => {
    // On regroupe les opportunités par mois en 2026
    const months = ["Jan", "Fév", "Mar", "Avr", "Mai", "Juin", "Juil", "Août", "Sept", "Oct", "Nov", "Déc"];
    const values = Array(12).fill(0).map(() => ({ obtained: 0, active: 0 }));

    opportunities.forEach(opp => {
      const d = new Date(opp.echeance);
      if (d.getFullYear() === 2026) {
        const mIdx = d.getMonth();
        if (opp.etape === 'obtenu') {
          values[mIdx].obtained += opp.montant;
        } else if (opp.etape !== 'rejete') {
          values[mIdx].active += opp.montant;
        }
      }
    });

    let cumulativeObtained = 0;
    return months.map((m, idx) => {
      cumulativeObtained += values[idx].obtained;
      return {
        month: m,
        obtained: values[idx].obtained,
        cumulativeObtained,
        active: values[idx].active
      };
    });
  }, [opportunities]);

  // --- ACTIONS ACTIONS ACTIONS COMPORTEMENT ---
  const handleAddAction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newActionText.trim()) return;

    const action: ActionItem = {
      id: `act-${Date.now()}`,
      titre: newActionText.trim(),
      priorite: newActionPriority,
      complete: false,
      echeance: currentDate.toISOString().split('T')[0], // Par défaut aujourd'hui
      opportuniteId: newActionOppId || undefined
    };

    setActions([action, ...actions]);
    setNewActionText('');
    setNewActionOppId('');
    showFeedback("Action ajoutée aux tâches prioritaires !", "success");
  };

  const handleToggleAction = (id: string) => {
    setActions(actions.map(act => act.id === id ? { ...act, complete: !act.complete } : act));
  };

  const handleDeleteAction = (id: string) => {
    setActions(actions.filter(act => act.id !== id));
    showFeedback("Action supprimée.", "success");
  };

  // --- JOURNAL DE BORD COMPORTEMENT ---
  const handleAddJournal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJournalText.trim()) return;

    const entry: JournalEntry = {
      id: `log-${Date.now()}`,
      date: new Date().toISOString().replace('T', ' ').substring(0, 16),
      texte: newJournalText.trim()
    };

    setJournal([entry, ...journal]);
    setNewJournalText('');
    showFeedback("Apprentissage consigné avec succès !", "success");
  };

  const handleDeleteJournal = (id: string) => {
    if (window.confirm("Supprimer cette note du journal des apprentissages ?")) {
      setJournal(journal.filter(j => j.id !== id));
      showFeedback("Note supprimée.", "success");
    }
  };

  // --- KANBAN COMPORTEMENT DRAG & DROP ---
  const [draggedCardId, setDraggedCardId] = useState<string | null>(null);

  const handleDragStart = (id: string) => {
    setDraggedCardId(id);
  };

  const handleDragOverColumn = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDropOnColumn = (targetStage: string) => {
    if (!draggedCardId) return;
    setOpportunities(opportunities.map(opp => {
      if (opp.id === draggedCardId) {
        // Si on passe à "obtenu" ou autre, on met à jour l'étape
        return { ...opp, etape: targetStage };
      }
      return opp;
    }));
    setDraggedCardId(null);
    showFeedback(`Opportunité déplacée vers l'étape : ${APP_CONFIG.stages.find(s => s.key === targetStage)?.label}`, "success");
  };

  const handleChangeStageViaMenu = (id: string, targetStage: string) => {
    setOpportunities(opportunities.map(opp => opp.id === id ? { ...opp, etape: targetStage } : opp));
    showFeedback(`Étape modifiée : ${APP_CONFIG.stages.find(s => s.key === targetStage)?.label}`, "success");
  };

  // --- MODAL AJOUT / EDITE OPPORTUNITÉ ---
  const openAddModal = () => {
    setModalMode('add');
    setEditingId(null);
    setFormTitre('');
    setFormBailleur('');
    setFormThematique('');
    setFormPays([]);
    setFormDomaine(APP_CONFIG.domains[0]);
    setFormMontant(0);
    setFormEcheance('2026-08-01');
    setFormCriteres('');
    setFormUrl('');
    setFormPublicVise('');
    setFormEtape('identifie');
    setFormIsExemple(false);
    setFormImpact(7);
    setFormEffort(5);
    setIsModalOpen(true);
  };

  const openEditModal = (opp: Opportunity) => {
    setModalMode('edit');
    setEditingId(opp.id);
    setFormTitre(opp.titre);
    setFormBailleur(opp.bailleur);
    setFormThematique(opp.thematique);
    setFormPays(opp.pays);
    setFormDomaine(opp.domaine);
    setFormMontant(opp.montant);
    setFormEcheance(opp.echeance);
    setFormCriteres(opp.criteres);
    setFormUrl(opp.url);
    setFormPublicVise(opp.publicVise);
    setFormEtape(opp.etape);
    setFormIsExemple(opp.isExemple);
    setFormImpact(opp.impact ?? 7);
    setFormEffort(opp.effort ?? 5);
    setIsModalOpen(true);
  };

  const handleUpdateOpportunity = (updated: Opportunity) => {
    setOpportunities(opportunities.map(o => o.id === updated.id ? updated : o));
  };

  const handleSaveOpportunity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitre.trim() || !formBailleur.trim() || formPays.length === 0) {
      alert("Veuillez remplir le titre, le bailleur et sélectionner au moins un pays.");
      return;
    }

    if (modalMode === 'add') {
      const newOpp: Opportunity = {
        id: `opp-${Date.now()}`,
        titre: formTitre.trim(),
        bailleur: formBailleur.trim(),
        thematique: formThematique.trim(),
        pays: formPays,
        domaine: formDomaine,
        montant: Number(formMontant) || 0,
        echeance: formEcheance,
        criteres: formCriteres.trim(),
        url: formUrl.trim(),
        publicVise: formPublicVise.trim(),
        etape: formEtape,
        isExemple: formIsExemple,
        impact: formImpact,
        effort: formEffort
      };
      setOpportunities([...opportunities, newOpp]);
      showFeedback("Nouvelle opportunité de financement ajoutée !", "success");
    } else {
      setOpportunities(opportunities.map(opp => opp.id === editingId ? {
        ...opp,
        titre: formTitre.trim(),
        bailleur: formBailleur.trim(),
        thematique: formThematique.trim(),
        pays: formPays,
        domaine: formDomaine,
        montant: Number(formMontant) || 0,
        echeance: formEcheance,
        criteres: formCriteres.trim(),
        url: formUrl.trim(),
        publicVise: formPublicVise.trim(),
        etape: formEtape,
        isExemple: formIsExemple,
        impact: formImpact,
        effort: formEffort
      } : opp));
      showFeedback("Opportunité mise à jour avec succès !", "success");
    }
    setIsModalOpen(false);
  };

  const handleDeleteOpportunity = (id: string) => {
    if (window.confirm("Êtes-vous absolument sûr de vouloir supprimer cette opportunité de financement ?")) {
      setOpportunities(opportunities.filter(opp => opp.id !== id));
      // Nettoyer aussi les actions orphelines
      setActions(actions.filter(act => act.opportuniteId !== id));
      showFeedback("Opportunité supprimée définitivement.", "success");
    }
  };

  // --- GESTION DU CALENDRIER ---
  const daysInMonth = (year: number, month: number) => new Date(year, month, 0).getDate();
  const startDayOfWeek = (year: number, month: number) => {
    // 0 = Dimanche, 1 = Lundi, etc. Convertissons pour Lundi = 0
    const d = new Date(year, month - 1, 1).getDay();
    return d === 0 ? 6 : d - 1;
  };

  const handlePrevMonth = () => {
    if (currentCalendarMonth === 1) {
      setCurrentCalendarMonth(12);
      setCurrentCalendarYear(currentCalendarYear - 1);
    } else {
      setCurrentCalendarMonth(currentCalendarMonth - 1);
    }
    setSelectedCalendarDate(null);
  };

  const handleNextMonth = () => {
    if (currentCalendarMonth === 12) {
      setCurrentCalendarMonth(1);
      setCurrentCalendarYear(currentCalendarYear + 1);
    } else {
      setCurrentCalendarMonth(currentCalendarMonth + 1);
    }
    setSelectedCalendarDate(null);
  };

  // Liste des opportunités associées au jour cliqué dans le calendrier
  const calendarSelectedOpps = useMemo(() => {
    if (!selectedCalendarDate) return [];
    return opportunities.filter(opp => opp.echeance === selectedCalendarDate);
  }, [selectedCalendarDate, opportunities]);

  // Regroupement des opportunités par date d'échéance pour une recherche rapide dans le calendrier
  const calendarEventsMap = useMemo(() => {
    const map: Record<string, Opportunity[]> = {};
    opportunities.forEach(opp => {
      if (!map[opp.echeance]) {
        map[opp.echeance] = [];
      }
      map[opp.echeance].push(opp);
    });
    return map;
  }, [opportunities]);

  const monthNamesFr = [
    "Janvier", "Février", "Mars", "Avril", "Mai", "Juin",
    "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"
  ];

  return (
    <div className="min-h-screen bg-slate-950 font-sans text-slate-100 antialiased selection:bg-emerald-500/20 pb-16">
      
      {/* BANDEAU DE SIGNALEMENT DE NOTIFICATION D'URGENCE (J-7) */}
      {urgentOpportunities.filter(opp => opp.daysRemaining > 0 && opp.daysRemaining <= 7).length > 0 && (
        <div className="bg-rose-600 text-white px-4 py-2.5 text-center text-sm font-medium flex items-center justify-center gap-2 shadow-inner">
          <AlertTriangle className="h-5 w-5 animate-pulse shrink-0" />
          <span>
            <strong>Alerte d'urgence :</strong> {urgentOpportunities.filter(opp => opp.daysRemaining > 0 && opp.daysRemaining <= 7).length} candidature(s) à soumettre sous 7 jours ! Consultez la vue Échéances ci-dessous.
          </span>
        </div>
      )}

      {/* EN-TÊTE PRINCIPAL */}
      <header className="bg-slate-900/80 backdrop-blur-md border-b border-slate-800/80 sticky top-0 z-10 shadow-lg shadow-slate-950/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 bg-slate-950 rounded-lg flex items-center justify-center text-white border border-slate-800 shadow-md">
              <Activity className="h-6 w-6 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400 bg-emerald-950/40 px-2 py-0.5 rounded border border-emerald-500/20">ONG Target</span>
                <span className="text-xs font-mono font-medium text-slate-400">Projet de Résolution</span>
              </div>
              <h1 className="text-xl sm:text-2xl font-display font-bold text-slate-100 tracking-tight">
                Dashboard de Résolution : Les Amis de l'AFEP
              </h1>
            </div>
          </div>

          {/* ACTIONS RAPIDES ET SAUVEGARDE */}
          <div className="flex flex-wrap items-center gap-2">
            <button 
              onClick={openAddModal}
              className="inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold text-sm px-4 py-2 rounded-lg transition shadow-md active:scale-95 cursor-pointer"
            >
              <Plus className="h-4 w-4 text-slate-950" />
              Nouvelle Opportunité
            </button>

            <button 
              onClick={handleExportJSON}
              title="Exporter l'intégralité du pipeline et des configurations en JSON"
              className="inline-flex items-center justify-center gap-2 border border-slate-800 bg-slate-900/60 text-slate-300 font-medium text-sm px-3 py-2 rounded-lg hover:bg-slate-800 hover:text-white transition active:scale-95 cursor-pointer"
            >
              <FileDown className="h-4 w-4" />
              Sauvegarder JSON
            </button>

            <label 
              title="Importer une sauvegarde JSON"
              className="inline-flex items-center justify-center gap-2 border border-slate-800 bg-slate-900/60 text-slate-300 font-medium text-sm px-3 py-2 rounded-lg hover:bg-slate-800 hover:text-white transition active:scale-95 cursor-pointer"
            >
              <FileUp className="h-4 w-4" />
              Restaurer JSON
              <input type="file" accept=".json" onChange={handleImportJSON} className="hidden" />
            </label>

            <button 
              onClick={handleResetToDefault}
              title="Réinitialiser l'application aux données d'exemples d'AFEP"
              className="inline-flex items-center justify-center border border-rose-900/50 bg-rose-950/20 text-rose-400 hover:bg-rose-950/40 p-2 rounded-lg transition active:scale-95 cursor-pointer"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
          </div>

        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">

        {/* FEEDBACK POPUP MESSAGE */}
        {feedbackMsg && (
          <div className={`p-4 rounded-xl shadow-lg border animate-bounce max-w-xl mx-auto flex items-center gap-3 ${
            feedbackMsg.type === 'success' ? 'bg-slate-900/90 border-emerald-500/30 text-emerald-400 backdrop-blur-md' : 'bg-slate-900/90 border-rose-500/30 text-rose-400 backdrop-blur-md'
          }`}>
            <div className={`h-2 w-2 rounded-full ${feedbackMsg.type === 'success' ? 'bg-emerald-500' : 'bg-rose-500'}`}></div>
            <p className="text-sm font-medium">{feedbackMsg.text}</p>
          </div>
        )}

        {/* SECTION 1: HEADER CADRE PROBLÈME & OBJECTIFS & SCORE GLOBAL */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Fiche Définition du Problème */}
          <div className="bg-slate-900/40 backdrop-blur-md rounded-2xl p-6 border border-slate-800 shadow-xl lg:col-span-2 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-indigo-400 bg-indigo-500/10 px-2 py-0.5 rounded border border-indigo-500/20">Problématique et Contexte</span>
                <span className="text-xs font-medium text-slate-400 flex items-center gap-1">
                  <Globe className="h-3 w-3 text-emerald-400" /> Afrique Subsaharienne (Sénégal, Cameroun, Tchad)
                </span>
              </div>
              <h3 className="text-lg font-display font-semibold text-slate-100 mb-2">
                Suivi stratégique des subventions et financements de développement
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed mb-4">
                <strong>Problème :</strong> {APP_CONFIG.problemDesc}
              </p>
              <div className="border-t border-slate-800/80 pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <h4 className="text-xs font-bold text-slate-450 uppercase tracking-wider mb-1">Cible de Succès</h4>
                  <p className="text-sm text-slate-300">
                    Soutenir le développement régional par un pipeline dynamique de dossiers qualifiés. Atteindre le montant critique de financement en 18 mois.
                  </p>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-slate-450 uppercase tracking-wider mb-1">Thématiques prioritaires</h4>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {APP_CONFIG.domains.map((dom, i) => (
                      <span key={i} className="text-[11px] font-medium bg-slate-950/60 text-slate-200 px-2 py-0.5 rounded border border-slate-800">
                        {dom}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="mt-4 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <span>Utilisateur principal : <strong className="text-slate-200">{APP_CONFIG.targetUser}</strong></span>
              <span className="font-mono">Date pivot : 15 Juillet 2026</span>
            </div>
          </div>

          {/* Jauge du Score Global et de Progression */}
          <div className="bg-slate-900/40 backdrop-blur-md rounded-2xl p-6 border border-slate-800 shadow-xl flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono font-bold uppercase tracking-wider text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">Score de Progression</span>
                <Euro className="h-4 w-4 text-emerald-400" />
              </div>
              <div className="text-center my-2">
                <div className="inline-block relative">
                  {/* Custom Circular SVG Gauge */}
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle cx="64" cy="64" r="54" stroke="#1e293b" strokeWidth="10" fill="transparent" />
                    <circle cx="64" cy="64" r="54" stroke="#34d399" strokeWidth="10" fill="transparent"
                            strokeDasharray={2 * Math.PI * 54}
                            strokeDashoffset={2 * Math.PI * 54 * (1 - progressPercentage / 100)}
                            strokeLinecap="round"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-2xl font-bold text-slate-100 font-display">{progressPercentage}%</span>
                    <span className="text-[10px] text-slate-400 font-medium">de l'objectif</span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2 mt-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Financement sécurisé (obtenu) :</span>
                  <span className="font-bold text-emerald-400 font-mono">{totalObtained.toLocaleString('fr-FR')} €</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Cible globale (18 mois) :</span>
                  <span className="font-bold text-slate-200 font-mono">{totalTarget.toLocaleString('fr-FR')} €</span>
                </div>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">Valeur active en cours d'étude :</span>
                  <span className="font-bold text-indigo-400 font-mono">{activePipelineValue.toLocaleString('fr-FR')} €</span>
                </div>
              </div>
            </div>

            <div className="mt-4 pt-3 border-t border-slate-800/80 grid grid-cols-2 gap-2 text-center">
              <div className="bg-slate-950/60 rounded p-2 border border-slate-800">
                <span className="block text-[10px] text-slate-400 font-medium uppercase">Soumis</span>
                <span className="text-sm font-bold text-slate-200">{submittedCount} dossiers</span>
              </div>
              <div className="bg-slate-950/60 rounded p-2 border border-slate-800">
                <span className="block text-[10px] text-slate-400 font-medium uppercase">Actifs</span>
                <span className="text-sm font-bold text-slate-200">{opportunities.filter(opp => ['identifie', 'qualification', 'redaction'].includes(opp.etape)).length} opportunités</span>
              </div>
            </div>
          </div>

        </section>

        {/* SECTION 2: MODULE D'INDICATEURS (KPI) - 3 GRAPHIQUES INTERACTIFS SVG */}
        <section className="bg-slate-900/40 backdrop-blur-md rounded-2xl p-6 border border-slate-800 shadow-xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6 pb-4 border-b border-slate-800/80">
            <div className="flex items-center gap-2">
              <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
                <BarChart3 className="h-5 w-5 text-indigo-400" />
              </div>
              <div>
                <h3 className="text-lg font-display font-semibold text-slate-100">Analyse de Performance & Répartition</h3>
                <p className="text-xs text-slate-400">Visualisation dynamique du pipeline d'opportunités de financement d'AFEP</p>
              </div>
            </div>
            <div className="text-[11px] font-mono text-slate-400 bg-slate-950 px-3 py-1 rounded border border-slate-800">
              Mis à jour en temps réel selon vos filtres
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            
            {/* KPI 1 : FINANCEMENTS PAR PAYS */}
            <div className="flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center justify-between">
                  <span>1. Financement par Pays (€)</span>
                  <MapPin className="h-3.5 w-3.5 text-slate-500" />
                </h4>
                
                {/* SVG Vertical Bar Chart */}
                <div className="h-44 flex items-end justify-around border-b border-slate-800 pb-2 relative px-2">
                  {kpiDataByCountry.map((item, idx) => {
                    const maxVal = Math.max(...kpiDataByCountry.map(d => d.value), 1);
                    const percentHeight = (item.value / maxVal) * 80; // max height 80%
                    return (
                      <div key={idx} className="flex flex-col items-center w-1/3 group relative">
                        {/* Tooltip on hover */}
                        <div className="absolute bottom-full mb-2 bg-slate-950 border border-slate-800 text-slate-100 text-[10px] py-1 px-2 rounded opacity-0 group-hover:opacity-100 transition duration-150 pointer-events-none z-10 whitespace-nowrap shadow-xl">
                          <p className="font-bold">{item.name}</p>
                          <p className="text-emerald-400">{item.value.toLocaleString('fr-FR')} €</p>
                          <p className="text-slate-400">({item.count} projet{item.count > 1 ? 's' : ''})</p>
                        </div>
                        
                        {/* Bar */}
                        <div 
                          className="w-10 bg-emerald-500 rounded-t hover:bg-emerald-450 transition-all duration-300 relative cursor-pointer" 
                          style={{ height: `${Math.max(4, percentHeight)}%` }}
                        >
                          <div className="absolute top-1 left-0 right-0 text-[9px] text-slate-950 font-bold text-center overflow-hidden whitespace-nowrap">
                            {item.value > 0 ? `${Math.round(item.value / 1000)}k` : ''}
                          </div>
                        </div>
                        
                        <span className="text-[11px] font-medium text-slate-300 mt-2 truncate max-w-full text-center">
                          {item.name}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
              <div className="text-[11px] text-slate-400 mt-3 pt-2 border-t border-slate-800/80 flex justify-between">
                <span>Total identifié :</span>
                <span className="font-bold font-mono text-emerald-400">{kpiDataByCountry.reduce((s, d) => s + d.value, 0).toLocaleString('fr-FR')} €</span>
              </div>
            </div>

            {/* KPI 2 : RÉPARTITION PAR DOMAINE D'INTERVENTION (DONUT CHART) */}
            <div className="flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center justify-between">
                  <span>2. Répartition par thématique</span>
                  <PieChart className="h-3.5 w-3.5 text-slate-500" />
                </h4>

                <div className="flex items-center justify-center gap-4 h-44">
                  {/* SVG Donut Chart with CSS Dasharray */}
                  {(() => {
                    const totalValue = kpiDataByDomain.reduce((sum, item) => sum + item.value, 0);
                    const colors = ["#34d399", "#f59e0b", "#6366f1"]; // Emerald, Amber, Indigo
                    
                    let accumulatedPercent = 0;
                    const circleRadius = 40;
                    const circumference = 2 * Math.PI * circleRadius; // ~251.3
                    
                    return (
                      <>
                        <div className="relative w-32 h-32">
                          <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                            {/* Base circle background */}
                            <circle cx="50" cy="50" r={circleRadius} stroke="#1e293b" strokeWidth="12" fill="transparent" />
                            {totalValue === 0 ? (
                              <circle cx="50" cy="50" r={circleRadius} stroke="#334155" strokeWidth="12" fill="transparent" />
                            ) : (
                              kpiDataByDomain.map((item, idx) => {
                                const percent = item.value / totalValue;
                                const strokeLength = percent * circumference;
                                const offset = circumference - (accumulatedPercent * circumference);
                                accumulatedPercent += percent;
                                
                                return (
                                  <circle 
                                    key={idx}
                                    cx="50"
                                    cy="50"
                                    r={circleRadius}
                                    stroke={colors[idx % colors.length]}
                                    strokeWidth="12"
                                    fill="transparent"
                                    strokeDasharray={`${strokeLength} ${circumference}`}
                                    strokeDashoffset={- (circumference - offset)}
                                    strokeLinecap="round"
                                    className="transition-all duration-500 hover:opacity-85 cursor-pointer"
                                  />
                                );
                              })
                            )}
                          </svg>
                          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                            <span className="text-[10px] text-slate-400 uppercase font-medium">Subventions</span>
                            <span className="text-sm font-bold text-slate-200 font-mono">
                              {totalValue > 1000 ? `${Math.round(totalValue / 1000)} k€` : `${totalValue} €`}
                            </span>
                          </div>
                        </div>

                        {/* Legends */}
                        <div className="flex flex-col gap-1.5 shrink-0 max-w-[50%]">
                          {kpiDataByDomain.map((item, idx) => (
                            <div key={idx} className="flex items-start gap-1.5">
                              <span className="h-2.5 w-2.5 rounded-full mt-1 shrink-0" style={{ backgroundColor: colors[idx % colors.length] }}></span>
                              <div className="text-[10px] leading-tight">
                                <span className="font-semibold block text-slate-250 truncate" title={item.name}>{item.name}</span>
                                <span className="text-slate-400 font-mono">
                                  {item.value.toLocaleString('fr-FR')} € ({item.count})
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>
              <div className="text-[11px] text-slate-400 mt-3 pt-2 border-t border-slate-800/80 flex justify-between">
                <span>Secteurs actifs :</span>
                <span className="font-semibold text-slate-200">3 thématiques clés</span>
              </div>
            </div>

            {/* KPI 3 : ÉVOLUTION ET PROGRES DU SCORE MENSUEL */}
            <div className="flex flex-col justify-between">
              <div>
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center justify-between">
                  <span>3. Progression cible 300 k€ (2026)</span>
                  <Activity className="h-3.5 w-3.5 text-slate-500" />
                </h4>

                {/* SVG Area/Line Chart representing cumulativeObtained vs Target */}
                <div className="h-44 relative border-b border-l border-slate-800 pb-1 pl-1">
                  <svg className="w-full h-full" viewBox="0 0 200 100" preserveAspectRatio="none">
                    {/* Target dashed line at 100% representation */}
                    <line x1="0" y1="20" x2="200" y2="20" stroke="#334155" strokeDasharray="3 3" strokeWidth="1" />
                    <text x="190" y="16" fill="#64748b" fontSize="6" textAnchor="end" fontWeight="bold">CIBLE 300K</text>
                    
                    {/* Actual cumulative line */}
                    {(() => {
                      const maxTarget = 300000;
                      const points = kpiTimelineData.map((d, idx) => {
                        const x = (idx / 11) * 200;
                        // Y coordinate: Target is 300k, let's map 0k to 95px, 300k to 20px (leaving some margin)
                        const y = 95 - (d.cumulativeObtained / maxTarget) * 75;
                        return { x, y, month: d.month, val: d.cumulativeObtained };
                      });

                      const pathD = points.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                      const areaD = `${pathD} L 200 95 L 0 95 Z`;

                      return (
                        <>
                          {/* Gradient Fill under the line */}
                          <path d={areaD} fill="url(#chartGrad)" opacity="0.15" />
                          <defs>
                            <linearGradient id="chartGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#34d399" />
                              <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
                            </linearGradient>
                          </defs>
                           
                          {/* Main line */}
                          <path d={pathD} fill="none" stroke="#34d399" strokeWidth="2.5" strokeLinecap="round" />
                          
                          {/* Circular nodes on the line for visual clarity */}
                          {points.filter((_, i) => i % 2 === 0 || i === 11).map((p, idx) => (
                            <g key={idx}>
                              <circle cx={p.x} cy={p.y} r="3.5" fill="#34d399" stroke="#0f172a" strokeWidth="1.5" />
                              {p.val > 0 && (
                                <text x={p.x} y={p.y - 6} fill="#34d399" fontSize="5" fontWeight="bold" textAnchor="middle">
                                  {Math.round(p.val / 1000)}k
                                </text>
                              )}
                            </g>
                          ))}
                        </>
                      );
                    })()}
                  </svg>
                  
                  {/* X-axis Month Labels */}
                  <div className="absolute bottom-1 left-1 right-0 flex justify-between px-1">
                    {["Jan", "Avr", "Juil", "Oct", "Déc"].map((m, idx) => (
                      <span key={idx} className="text-[8px] font-semibold text-slate-500">{m}</span>
                    ))}
                  </div>
                </div>
              </div>
              <div className="text-[11px] text-slate-400 mt-3 pt-2 border-t border-slate-800/80 flex justify-between">
                <span>État actuel :</span>
                <span className="font-bold text-slate-200">{totalObtained.toLocaleString('fr-FR')} € cumulés</span>
              </div>
            </div>

          </div>
        </section>

        {/* SECTION 3: PIPELINE KANBAN (GLISSER-DÉPOSER ET PARAMÉTRABLE) */}
        <section className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-display font-semibold text-slate-100 flex items-center gap-2">
                <span>Le Pipeline des Opportunités (Kanban interactif)</span>
                <span className="text-xs bg-slate-900 text-slate-300 border border-slate-800 px-2 py-0.5 rounded-full font-mono font-medium">Glisser-déposer actif</span>
              </h3>
              <p className="text-xs text-slate-400">
                Faites glisser une opportunité pour changer son statut ou utilisez le menu de la carte.
              </p>
            </div>
          </div>

          {/* Kanban Board Container */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4 overflow-x-auto pb-4">
            {APP_CONFIG.stages.map((stage) => {
              // Filtrer les opportunités appartenant à cette étape
              const stageOpps = opportunities.filter(opp => opp.etape === stage.key);
              const columnSum = stageOpps.reduce((sum, o) => sum + o.montant, 0);

              // Styles de colonnes sombres et élégants
              const colStyles: Record<string, { bg: string; border: string; accent: string }> = {
                identifie: { bg: 'bg-slate-900/30', border: 'border-slate-800/80', accent: 'bg-sky-500' },
                qualification: { bg: 'bg-purple-950/10', border: 'border-purple-900/20', accent: 'bg-purple-500' },
                redaction: { bg: 'bg-amber-950/10', border: 'border-amber-900/20', accent: 'bg-amber-500' },
                soumis: { bg: 'bg-indigo-950/10', border: 'border-indigo-900/20', accent: 'bg-indigo-500' },
                obtenu: { bg: 'bg-emerald-950/10', border: 'border-emerald-900/30', accent: 'bg-emerald-500' },
                rejete: { bg: 'bg-rose-950/10', border: 'border-rose-900/20', accent: 'bg-rose-500' }
              };
              const colStyle = colStyles[stage.key] || { bg: 'bg-slate-900/20', border: 'border-slate-800/80', accent: 'bg-slate-500' };

              return (
                <div 
                  key={stage.key}
                  onDragOver={handleDragOverColumn}
                  onDrop={() => handleDropOnColumn(stage.key)}
                  className={`rounded-xl p-3 border min-h-[350px] flex flex-col transition-all duration-200 ${colStyle.bg} ${colStyle.border} ${
                    draggedCardId ? 'border-dashed border-emerald-500/50 ring-2 ring-emerald-500/10' : ''
                  }`}
                >
                  {/* Colonne Header */}
                  <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800/60">
                    <div className="flex items-center gap-1.5 truncate">
                      <span className={`h-2 w-2 rounded-full shrink-0 ${colStyle.accent}`}></span>
                      <h4 className="font-display font-semibold text-xs text-slate-200 truncate" title={stage.label}>
                        {stage.label}
                      </h4>
                    </div>
                    <span className="text-[10px] font-mono font-bold bg-slate-950 border border-slate-800 text-slate-300 px-1.5 py-0.5 rounded">
                      {stageOpps.length}
                    </span>
                  </div>

                  {/* Somme financière colonne */}
                  <div className="text-[10px] font-mono font-bold text-slate-400 mb-3 bg-slate-950/60 px-2 py-1 rounded text-center border border-slate-800/80">
                    {columnSum.toLocaleString('fr-FR')} €
                  </div>

                  {/* Liste des Cartes */}
                  <div className="space-y-3 flex-1 overflow-y-auto max-h-[450px] pr-1">
                    {stageOpps.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-center p-4 border border-dashed border-slate-800/60 rounded-lg bg-slate-950/20">
                        <span className="text-[10px] text-slate-500 italic">Glissez un projet ici</span>
                      </div>
                    ) : (
                      stageOpps.map(opp => {
                        const daysRemaining = getDaysRemaining(opp.echeance);
                        
                        // Déterminer la couleur d'alerte pour l'échéance
                        let deadlineColor = "text-slate-400 bg-slate-900 border-slate-800";

                        if (opp.etape !== 'obtenu' && opp.etape !== 'rejete') {
                          if (daysRemaining <= 0) {
                            deadlineColor = "text-slate-400 bg-slate-800 border-slate-700 font-bold";
                          } else if (daysRemaining <= 7) {
                            deadlineColor = "text-rose-400 bg-rose-500/10 border-rose-500/20 font-bold animate-pulse";
                          } else if (daysRemaining <= 14) {
                            deadlineColor = "text-amber-400 bg-amber-500/10 border-amber-500/20 font-semibold";
                          } else if (daysRemaining <= 30) {
                            deadlineColor = "text-indigo-400 bg-indigo-500/10 border-indigo-500/20";
                          } else {
                            deadlineColor = "text-emerald-400 bg-emerald-500/10 border-emerald-500/20";
                          }
                        }

                        return (
                          <div
                            key={opp.id}
                            draggable
                            onDragStart={() => handleDragStart(opp.id)}
                            className="bg-slate-900 rounded-lg p-3 border border-slate-800/85 shadow-md hover:shadow-emerald-950/10 hover:border-emerald-500/30 transition duration-200 cursor-grab active:cursor-grabbing group relative flex flex-col justify-between gap-2"
                          >
                            <div>
                              {/* Statut Exemple vs Réel */}
                              {opp.isExemple && (
                                <span className="inline-block text-[9px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded mb-1">
                                  EXEMPLE — à vérifier
                                </span>
                              )}

                              {/* Titre */}
                              <h5 className="font-display font-bold text-xs text-slate-100 group-hover:text-emerald-400 transition leading-snug line-clamp-2" title={opp.titre}>
                                {opp.titre}
                              </h5>
                              
                              <p className="text-[10px] text-slate-450 font-medium mt-1 truncate" title={`Bailleur: ${opp.bailleur}`}>
                                {opp.bailleur}
                              </p>
                            </div>

                            {/* Tags Pays et Secteur */}
                            <div className="space-y-1">
                              <div className="flex flex-wrap gap-0.5">
                                {opp.pays.map((p, i) => (
                                  <span key={i} className="text-[9px] bg-slate-950 text-slate-300 px-1.5 py-0.5 rounded font-medium flex items-center gap-0.5 border border-slate-800">
                                    <MapPin className="h-2 w-2 shrink-0 text-slate-500" /> {p}
                                  </span>
                                ))}
                              </div>
                              <span className="inline-block text-[9px] font-semibold text-indigo-400 bg-indigo-500/10 border border-indigo-500/10 px-1.5 py-0.5 rounded truncate max-w-full">
                                {opp.domaine}
                              </span>
                            </div>

                            {/* Échéance et Montant */}
                            <div className="flex items-center justify-between mt-1 pt-2 border-t border-slate-800/80">
                              <span className="text-xs font-mono font-bold text-slate-100">
                                {opp.montant.toLocaleString('fr-FR')} €
                              </span>
                              
                              <span className={`text-[9px] px-1.5 py-0.5 rounded border ${deadlineColor} truncate`} title={`Échéance: ${opp.echeance}`}>
                                {opp.etape === 'obtenu' ? 'Obtenu' : opp.etape === 'rejete' ? 'Clos' : (
                                  daysRemaining <= 0 ? 'Dépassé' : `J-${daysRemaining}`
                                )}
                              </span>
                            </div>

                            {/* Actions Hover & Quick Select Menu */}
                            <div className="mt-2 flex items-center justify-between border-t border-slate-800/80 pt-2 text-[10px]">
                              {/* Menu déroulant de changement d'étape (mobile-friendly) */}
                              <select 
                                value={opp.etape}
                                onChange={(e) => handleChangeStageViaMenu(opp.id, e.target.value)}
                                className="text-[10px] bg-slate-950 border border-slate-800 rounded px-1 py-0.5 text-slate-300 font-medium focus:ring-1 focus:ring-emerald-500 outline-none cursor-pointer"
                              >
                                {APP_CONFIG.stages.map(s => (
                                  <option key={s.key} value={s.key}>{s.label}</option>
                                ))}
                              </select>

                              {/* Édition / Suppression */}
                              <div className="flex items-center gap-1.5">
                                <button 
                                  onClick={() => openEditModal(opp)}
                                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-slate-100 rounded transition cursor-pointer"
                                  title="Modifier"
                                >
                                  <Edit className="h-3 w-3" />
                                </button>
                                <button 
                                  onClick={() => handleDeleteOpportunity(opp.id)}
                                  className="p-1 hover:bg-rose-950/30 text-slate-400 hover:text-rose-400 rounded transition cursor-pointer"
                                  title="Supprimer"
                                >
                                  <Trash2 className="h-3 w-3" />
                                </button>
                              </div>
                            </div>

                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION 3.5 : MATRICE STRATÉGIQUE D'ARBITRAGE ET PRIORISATION (IMPACT VS EFFORT) */}
        <MatrixSection 
          opportunities={opportunities}
          onUpdateOpportunity={handleUpdateOpportunity}
          onOpenEditModal={openEditModal}
        />

        {/* SECTION 3.6 : MATRICE D'ÉLIGIBILITÉ ET CHECK-LIST DE CANDIDATURE PAR BAILLEUR */}
        <EligibilityChecklistSection 
          opportunities={opportunities}
          onUpdateOpportunity={handleUpdateOpportunity}
          onShowFeedback={showFeedback}
        />

        {/* SECTION 3.7 : STRUCTURATION DE DOSSIER - CADRE LOGIQUE (LOGFRAME) & THÉORIE DU CHANGEMENT */}
        <LogFrameToCSection 
          opportunities={opportunities}
          onUpdateOpportunity={handleUpdateOpportunity}
          onShowFeedback={showFeedback}
        />

        {/* SECTION 4: TABLEAU DE SUIVI FILTRABLE ET TRIABLE */}
        <section className="bg-slate-900/40 backdrop-blur-md rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
            <div>
              <h3 className="text-lg font-display font-semibold text-slate-100 flex items-center gap-2">
                <span>Tableau de Suivi Complet</span>
                <span className="text-xs bg-indigo-500/10 text-indigo-400 border border-indigo-500/20 px-2 py-0.5 rounded font-mono font-medium">
                  {filteredOpportunities.length} opportunités affichées
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Visualisation tabulaire exhaustive, triable et exportable de tous les appels à projet.
              </p>
            </div>
            
            <button 
              onClick={handleExportCSV}
              className="inline-flex items-center gap-2 border border-slate-700 bg-slate-800 hover:bg-slate-750 text-slate-200 font-medium text-xs px-3 py-2 rounded-lg transition active:scale-95 cursor-pointer"
            >
              <FileDown className="h-3.5 w-3.5" />
              Exporter Tableau en CSV
            </button>
          </div>

          {/* BARRE DE FILTRES ET RECHERCHE */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 bg-slate-950 p-3 rounded-xl border border-slate-850">
            
            {/* Recherche textuelle */}
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-500" />
              <input 
                type="text" 
                placeholder="Rechercher titre, bailleur..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg pl-9 pr-3 py-1.5 text-xs text-slate-200 focus:outline-hidden focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500"
              />
            </div>

            {/* Filtre Pays */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0">Pays:</span>
              <select 
                value={filterCountry}
                onChange={(e) => setFilterCountry(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              >
                <option value="Tous">Tous</option>
                {APP_CONFIG.countries.map((c, i) => <option key={i} value={c}>{c}</option>)}
              </select>
            </div>

            {/* Filtre Domaine */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0">Thème:</span>
              <select 
                value={filterDomain}
                onChange={(e) => setFilterDomain(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              >
                <option value="Tous">Tous</option>
                {APP_CONFIG.domains.map((d, i) => <option key={i} value={d}>{d}</option>)}
              </select>
            </div>

            {/* Filtre Étape */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0">Étape:</span>
              <select 
                value={filterStage}
                onChange={(e) => setFilterStage(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              >
                <option value="Tous">Toutes les étapes</option>
                {APP_CONFIG.stages.map(s => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
            </div>

            {/* Filtre Origine / Type (Exemple / Réel) */}
            <div className="flex items-center gap-1.5">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0">Type:</span>
              <select 
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
                className="w-full bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-200 focus:ring-1 focus:ring-emerald-500 focus:border-emerald-500 outline-none"
              >
                <option value="Tous">Tous les projets</option>
                <option value="Réel">Projets réels</option>
                <option value="Exemple">Exemples uniquement</option>
              </select>
            </div>

          </div>

          {/* EN-TÊTES DE TRI RAPIDE */}
          <div className="flex items-center justify-end gap-3 text-xs text-slate-400">
            <span>Trier par :</span>
            <button 
              onClick={() => {
                if (sortField === 'echeance') {
                  setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
                } else {
                  setSortField('echeance');
                  setSortDirection('asc');
                }
              }}
              className={`px-2.5 py-1 rounded border transition cursor-pointer ${
                sortField === 'echeance' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-450 font-semibold' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              Échéance {sortField === 'echeance' ? (sortDirection === 'asc' ? '↑' : '↓') : ''}
            </button>
            <button 
              onClick={() => {
                if (sortField === 'montant') {
                  setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
                } else {
                  setSortField('montant');
                  setSortDirection('desc'); // Par défaut du plus grand montant au plus petit
                }
              }}
              className={`px-2.5 py-1 rounded border transition cursor-pointer ${
                sortField === 'montant' ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-450 font-semibold' : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-slate-200'
              }`}
            >
              Montant (€) {sortField === 'montant' ? (sortDirection === 'asc' ? '↑' : '↓') : ''}
            </button>
          </div>

          {/* TABLEAU RESPONSIVE */}
          <div className="overflow-x-auto border border-slate-800/80 rounded-xl">
            <table className="w-full border-collapse text-left text-xs text-slate-300">
              <thead className="bg-slate-950/80 text-slate-400 uppercase tracking-wider text-[10px] border-b border-slate-800">
                <tr>
                  <th scope="col" className="px-4 py-3 font-bold">Appel / Opportunité</th>
                  <th scope="col" className="px-4 py-3 font-bold">Bailleur & Lien</th>
                  <th scope="col" className="px-4 py-3 font-bold">Pays</th>
                  <th scope="col" className="px-4 py-3 font-bold">Domaine d'impact</th>
                  <th scope="col" className="px-4 py-3 font-bold">Montant (€)</th>
                  <th scope="col" className="px-4 py-3 font-bold">Échéance</th>
                  <th scope="col" className="px-4 py-3 font-bold">Étape du Pipeline</th>
                  <th scope="col" className="px-4 py-3 font-bold text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-850 bg-slate-900/10">
                {filteredOpportunities.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="px-4 py-8 text-center text-slate-500 italic">
                      Aucune opportunité ne correspond à vos critères de recherche actuels.
                    </td>
                  </tr>
                ) : (
                  filteredOpportunities.map((opp) => {
                    const days = getDaysRemaining(opp.echeance);
                    let badgeClass = "bg-slate-950 text-slate-400 border-slate-850";
                    if (opp.etape === 'obtenu') badgeClass = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
                    else if (opp.etape === 'rejete') badgeClass = "bg-rose-500/10 text-rose-400 border-rose-500/20";
                    else if (opp.etape === 'redaction') badgeClass = "bg-amber-500/10 text-amber-400 border-amber-500/20";

                    return (
                      <tr key={opp.id} className="hover:bg-slate-950/30 transition">
                        
                        {/* Titre & Thématique */}
                        <td className="px-4 py-3.5 max-w-[280px]">
                          <div className="space-y-1">
                            {opp.isExemple && (
                              <span className="text-[9px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-1.5 py-0.5 rounded">
                                EXEMPLE — à vérifier
                              </span>
                            )}
                            <div className="font-semibold text-slate-200 leading-snug break-words">
                              {opp.titre}
                            </div>
                            <div className="text-[11px] text-slate-500 line-clamp-2" title={opp.thematique}>
                              {opp.thematique}
                            </div>
                          </div>
                        </td>

                        {/* Bailleur & URL */}
                        <td className="px-4 py-3.5">
                          <div className="space-y-1">
                            <span className="font-medium text-slate-300">{opp.bailleur}</span>
                            {opp.url && (
                              <a 
                                href={opp.url} 
                                target="_blank" 
                                rel="noreferrer" 
                                className="block text-emerald-400 hover:underline hover:text-emerald-300 text-[10px] truncate max-w-[150px]"
                                title={opp.url}
                              >
                                Visiter le site externe ↗
                              </a>
                            )}
                          </div>
                        </td>

                        {/* Pays multi-tags */}
                        <td className="px-4 py-3.5">
                          <div className="flex flex-col gap-0.5">
                            {opp.pays.map((p, i) => (
                              <span key={i} className="text-[10px] font-medium bg-slate-950 border border-slate-800 px-1.5 py-0.5 rounded inline-flex items-center gap-1 w-max text-slate-300">
                                <span className="h-1.5 w-1.5 rounded-full bg-slate-600"></span>
                                {p}
                              </span>
                            ))}
                          </div>
                        </td>

                        {/* Domaine */}
                        <td className="px-4 py-3.5">
                          <span className="text-[10px] font-semibold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded">
                            {opp.domaine}
                          </span>
                        </td>

                        {/* Montant */}
                        <td className="px-4 py-3.5 font-bold font-mono text-slate-100 text-sm">
                          {opp.montant.toLocaleString('fr-FR')} €
                        </td>

                        {/* Échéance & Compte à rebours */}
                        <td className="px-4 py-3.5">
                          <div className="space-y-1 font-mono">
                            <div className="font-medium text-slate-350">{opp.echeance}</div>
                            {opp.etape !== 'obtenu' && opp.etape !== 'rejete' && (
                              <div className={`text-[10px] font-bold px-1.5 py-0.5 rounded border text-center ${
                                days <= 0 ? 'bg-slate-900 text-slate-550 border-slate-800' :
                                days <= 7 ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20 animate-pulse' :
                                days <= 14 ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                                'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                              }`}>
                                {days <= 0 ? 'Dépassé' : (
                                  days === 1 ? 'Demain !' : `J-${days} restants`
                                )}
                              </div>
                            )}
                          </div>
                        </td>

                        {/* Étape du pipeline */}
                        <td className="px-4 py-3.5">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold border ${badgeClass}`}>
                            {APP_CONFIG.stages.find(s => s.key === opp.etape)?.label || opp.etape}
                          </span>
                        </td>

                        {/* Actions boutons */}
                        <td className="px-4 py-3.5">
                          <div className="flex items-center justify-center gap-1">
                            <button 
                              onClick={() => openEditModal(opp)}
                              className="p-1.5 hover:bg-slate-800 text-slate-400 hover:text-emerald-400 rounded-lg transition cursor-pointer"
                              title="Modifier les critères, montants, et détails"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => handleDeleteOpportunity(opp.id)}
                              className="p-1.5 hover:bg-rose-950/30 text-slate-500 hover:text-rose-400 rounded-lg transition cursor-pointer"
                              title="Supprimer"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                        </td>

                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>

        {/* SECTION 5: GRID DEUX COLONNES - CALENDRIER CHRONOLOGIE & JOURNAL DES APPRENTISSAGES */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          
          {/* COLONNE GAUCHE: ÉCHÉANCES, TIMELINE ET CALENDRIER MENSUEL */}
          <div className="bg-slate-900/40 backdrop-blur-md rounded-2xl p-6 border border-slate-800 shadow-xl space-y-6 flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between border-b border-slate-800/65 pb-4 mb-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-rose-500/10 rounded-lg border border-rose-500/20">
                    <CalendarIcon className="h-5 w-5 text-rose-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-display font-semibold text-slate-100">Échéancier & Calendrier de Soumission</h3>
                    <p className="text-xs text-slate-400">Alertes visuelles automatiques J-30 (Amber), J-14 (Orange) et J-7 (Rouge)</p>
                  </div>
                </div>
              </div>

              {/* CALENDRIER MENSUEL INTERACTIF */}
              <div className="bg-slate-950 rounded-xl p-4 border border-slate-850 mb-6">
                <div className="flex items-center justify-between mb-3 px-1">
                  <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wider font-mono">
                    {monthNamesFr[currentCalendarMonth - 1]} {currentCalendarYear}
                  </h4>
                  <div className="flex items-center gap-1">
                    <button 
                      onClick={handlePrevMonth}
                      className="p-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded text-slate-300 text-xs cursor-pointer"
                    >
                      ←
                    </button>
                    <button 
                      onClick={handleNextMonth}
                      className="p-1 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded text-slate-300 text-xs cursor-pointer"
                    >
                      →
                    </button>
                  </div>
                </div>

                {/* Grid Calendar Jours de la semaine */}
                <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-2">
                  <span>Lun</span><span>Mar</span><span>Mer</span><span>Jeu</span><span>Ven</span><span>Sam</span><span>Dim</span>
                </div>

                {/* Grid des Jours */}
                <div className="grid grid-cols-7 gap-1">
                  {/* Espaces vides pour le décalage de début de mois */}
                  {Array.from({ length: startDayOfWeek(currentCalendarYear, currentCalendarMonth) }).map((_, i) => (
                    <div key={`empty-${i}`} className="h-9"></div>
                  ))}

                  {/* Jours réels du mois */}
                  {Array.from({ length: daysInMonth(currentCalendarYear, currentCalendarMonth) }).map((_, i) => {
                    const dayNum = i + 1;
                    const dateString = `${currentCalendarYear}-${String(currentCalendarMonth).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
                    const hasEvents = calendarEventsMap[dateString] || [];
                    const isSelected = selectedCalendarDate === dateString;

                    // Déterminer la couleur de fond ou bord si une opportunité a son échéance ici
                    let borderStyle = "border-slate-800/60";
                    let bgStyle = "bg-slate-900 text-slate-300 hover:bg-slate-800";
                    let markerColor = "";

                    if (hasEvents.length > 0) {
                      // On prend l'échéance la plus critique des événements de ce jour
                      const activeEvents = hasEvents.filter(e => !['obtenu', 'rejete'].includes(e.etape));
                      if (activeEvents.length > 0) {
                        const minRemaining = Math.min(...activeEvents.map(e => getDaysRemaining(e.echeance)));
                        if (minRemaining <= 7) {
                          bgStyle = "bg-rose-500/10 text-rose-450 font-bold hover:bg-rose-500/20";
                          borderStyle = "border-rose-500/30";
                          markerColor = "bg-rose-500";
                        } else if (minRemaining <= 14) {
                          bgStyle = "bg-amber-500/10 text-amber-450 font-bold hover:bg-amber-500/20";
                          borderStyle = "border-amber-500/30";
                          markerColor = "bg-amber-500";
                        } else {
                          bgStyle = "bg-indigo-500/10 text-indigo-450 font-bold hover:bg-indigo-500/20";
                          borderStyle = "border-indigo-500/30";
                          markerColor = "bg-indigo-500";
                        }
                      } else {
                        // Événement mais déjà obtenu ou archivé
                        bgStyle = "bg-slate-800 text-slate-400 hover:bg-slate-750";
                        borderStyle = "border-slate-700";
                        markerColor = "bg-slate-500";
                      }
                    }

                    if (isSelected) {
                      bgStyle = "bg-emerald-500 text-slate-950 font-bold ring-2 ring-emerald-500 ring-offset-2 ring-offset-slate-950";
                      borderStyle = "border-emerald-500";
                    }

                    return (
                      <button
                        key={dayNum}
                        onClick={() => setSelectedCalendarDate(isSelected ? null : dateString)}
                        className={`h-9 rounded-lg border text-xs flex flex-col items-center justify-between p-1 transition relative cursor-pointer ${bgStyle} ${borderStyle}`}
                        title={hasEvents.length > 0 ? `${hasEvents.length} échéance(s) : ${hasEvents.map(e => e.titre).join(', ')}` : ''}
                      >
                        <span className="font-mono text-[10px]">{dayNum}</span>
                        {hasEvents.length > 0 && (
                          <span className={`h-1.5 w-1.5 rounded-full ${markerColor}`}></span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* LISTE DES CANDIDATURES DU JOUR SÉLECTIONNÉ */}
              {selectedCalendarDate && (
                <div className="bg-slate-950 text-slate-100 p-4 rounded-xl border border-slate-800 animate-fadeIn mb-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">Échéance du {selectedCalendarDate}</span>
                    <button onClick={() => setSelectedCalendarDate(null)} className="text-slate-500 hover:text-slate-200 cursor-pointer">
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                  {calendarSelectedOpps.length === 0 ? (
                    <p className="text-xs text-slate-450 italic">Aucun appel n'expire ce jour-là.</p>
                  ) : (
                    <div className="space-y-3">
                      {calendarSelectedOpps.map((opp, idx) => (
                        <div key={idx} className="border-l-2 border-emerald-500 pl-3 py-1">
                          <h5 className="text-xs font-bold text-slate-100">{opp.titre}</h5>
                          <p className="text-[10px] text-slate-400 font-medium">Bailleur : {opp.bailleur} — Montant : {opp.montant.toLocaleString('fr-FR')} €</p>
                          <button 
                            onClick={() => {
                              openEditModal(opp);
                              setSelectedCalendarDate(null);
                            }}
                            className="mt-1.5 text-[9px] text-emerald-400 hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            Consulter & Modifier <ChevronRight className="h-2.5 w-2.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* CHRONOLOGIE COMPLETE ET ALERTES */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Toutes les dates clés triées par urgence</h4>
                <div className="space-y-2 max-h-[250px] overflow-y-auto pr-2">
                  {urgentOpportunities.length === 0 ? (
                    <p className="text-xs text-slate-500 italic">Aucune échéance active à venir.</p>
                  ) : (
                    urgentOpportunities.map((opp, i) => {
                      let alertBadge = "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
                      let alertLabel = `Dans ${opp.daysRemaining} jours`;

                      if (opp.daysRemaining <= 0) {
                        alertBadge = "bg-slate-900 text-slate-500 border-slate-800";
                        alertLabel = "Dépassé / Clos";
                      } else if (opp.daysRemaining <= 7) {
                        alertBadge = "bg-rose-500/10 text-rose-450 border border-rose-500/20 font-bold animate-pulse";
                        alertLabel = `⚠️ URGENT - J-${opp.daysRemaining}`;
                      } else if (opp.daysRemaining <= 14) {
                        alertBadge = "bg-amber-500/10 text-amber-450 border border-amber-500/20 font-bold";
                        alertLabel = `⏳ ATTENTION - J-${opp.daysRemaining}`;
                      } else if (opp.daysRemaining <= 30) {
                        alertBadge = "bg-indigo-500/10 text-indigo-400 border border-indigo-500/20";
                        alertLabel = `Suivi - J-${opp.daysRemaining}`;
                      }

                      return (
                        <div key={i} className="flex items-center justify-between p-2.5 bg-slate-950/40 hover:bg-slate-900/40 border border-slate-850 rounded-lg text-xs transition">
                          <div className="truncate max-w-[65%]">
                            <span className="font-bold text-slate-200 truncate block">{opp.titre}</span>
                            <span className="text-[10px] text-slate-500 truncate block">Bailleur : {opp.bailleur}</span>
                          </div>
                          <div className="flex flex-col items-end gap-1 shrink-0">
                            <span className="font-mono text-[11px] text-slate-350">{opp.echeance}</span>
                            <span className={`text-[9px] px-1.5 py-0.5 rounded border font-mono ${alertBadge}`}>
                              {alertLabel}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 pt-4 border-t border-slate-800 text-[11px] text-slate-500 flex items-center justify-between">
              <span>ONG : Les amis de AFEP</span>
              <span>Afrique Subsaharienne (Sen, Cmr, Tcd)</span>
            </div>
          </div>

          {/* COLONNE DROITE: ACTIONS PRIORISÉES ET JOURNAL DES APPRENTISSAGES (TEXTE LIBRE HORODATÉ) */}
          <div className="space-y-8">
            
            {/* BLOC 1: TÂCHES ET ACTIONS PRIORISÉES */}
            <div className="bg-slate-900/40 backdrop-blur-md rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-2">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-indigo-500/10 rounded-lg border border-indigo-500/20">
                    <CheckSquare className="h-5 w-5 text-indigo-450" />
                  </div>
                  <div>
                    <h3 className="text-lg font-display font-semibold text-slate-100">Plan d'Actions Prioritaires</h3>
                    <p className="text-xs text-slate-400">Liste des tâches clés par niveau de priorité pour maximiser le succès</p>
                  </div>
                </div>
              </div>

              {/* Formulaire ajout d'action */}
              <form onSubmit={handleAddAction} className="grid grid-cols-1 sm:grid-cols-4 gap-2 bg-slate-950 p-2.5 rounded-xl border border-slate-850">
                <input 
                  type="text" 
                  value={newActionText}
                  onChange={(e) => setNewActionText(e.target.value)}
                  placeholder="Nouvelle tâche prioritaire (ex: appeler partenaire...)"
                  className="sm:col-span-2 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs text-slate-250 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                />
                
                <select 
                  value={newActionPriority}
                  onChange={(e) => setNewActionPriority(e.target.value as any)}
                  className="bg-slate-900 border border-slate-800 rounded-lg px-2 py-1.5 text-xs text-slate-300 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                >
                  <option value="Haute">Haute</option>
                  <option value="Moyenne">Moyenne</option>
                  <option value="Basse">Basse</option>
                </select>

                <button 
                  type="submit"
                  className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs px-3 py-1.5 rounded-lg transition active:scale-95 cursor-pointer"
                >
                  Ajouter
                </button>

                {/* Optionnel: Lier à une opportunité existante */}
                <div className="sm:col-span-4 mt-1.5 pt-1.5 border-t border-slate-800/80 flex items-center gap-2 text-[10px]">
                  <span className="text-slate-400">Lier à un appel :</span>
                  <select
                    value={newActionOppId}
                    onChange={(e) => setNewActionOppId(e.target.value)}
                    className="bg-slate-900 border border-slate-800 rounded px-1.5 py-0.5 text-slate-300 text-[10px] outline-none"
                  >
                    <option value="">-- Aucun lien (Action générale) --</option>
                    {opportunities.map(opp => (
                      <option key={opp.id} value={opp.id}>{opp.titre.substring(0, 45)}...</option>
                    ))}
                  </select>
                </div>
              </form>

              {/* Liste des actions */}
              <div className="space-y-2 max-h-[220px] overflow-y-auto pr-2">
                {actions.length === 0 ? (
                  <p className="text-xs text-slate-500 italic text-center py-4">Aucune action en cours. Ajoutez-en une ci-dessus !</p>
                ) : (
                  actions.map((act) => {
                    const oppLink = opportunities.find(o => o.id === act.opportuniteId);
                    
                    const priorityColorMap: Record<string, string> = {
                      "Haute": "bg-rose-500/10 text-rose-450 border-rose-500/25",
                      "Moyenne": "bg-amber-500/10 text-amber-450 border-amber-500/25",
                      "Basse": "bg-slate-800 text-slate-400 border-slate-700"
                    };

                    return (
                      <div 
                        key={act.id} 
                        className={`flex items-start justify-between p-2.5 bg-slate-950 border rounded-xl hover:border-slate-800 transition duration-150 ${
                          act.complete ? 'border-slate-900 bg-slate-900/15 opacity-60' : 'border-slate-850'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 max-w-[80%]">
                          <button 
                            onClick={() => handleToggleAction(act.id)} 
                            className="mt-0.5 text-slate-500 hover:text-emerald-400 transition cursor-pointer"
                          >
                            {act.complete ? (
                              <CheckSquare className="h-4.5 w-4.5 text-emerald-400 fill-emerald-500/10" />
                            ) : (
                              <Square className="h-4.5 w-4.5" />
                            )}
                          </button>
                          
                          <div>
                            <span className={`text-xs block ${act.complete ? 'line-through text-slate-500' : 'font-medium text-slate-200'}`}>
                              {act.titre}
                            </span>
                            {oppLink && (
                              <span className="text-[9px] font-semibold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-1 py-0.2 rounded mt-1 inline-block truncate max-w-xs">
                                Référence : {oppLink.titre.substring(0, 50)}...
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <span className={`text-[9px] px-1.5 py-0.5 rounded border font-bold ${priorityColorMap[act.priorite] || "bg-slate-800 text-slate-400"}`}>
                            {act.priorite}
                          </span>
                          <button 
                            onClick={() => handleDeleteAction(act.id)}
                            className="text-slate-500 hover:text-rose-400 p-1 rounded-md transition cursor-pointer"
                            title="Supprimer"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* BLOC 2: JOURNAL DES APPRENTISSAGES (REQUIS) */}
            <div className="bg-slate-900/40 backdrop-blur-md rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-2">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-amber-500/10 rounded-lg border border-amber-500/20">
                    <BookOpen className="h-5 w-5 text-amber-400" />
                  </div>
                  <div>
                    <h3 className="text-lg font-display font-semibold text-slate-100">Journal des Apprentissages & Retours</h3>
                    <p className="text-xs text-slate-400">Consignez vos apprentissages stratégiques clés pour affiner la recherche de fonds d'AFEP</p>
                  </div>
                </div>
              </div>

              {/* Formulaire Journal */}
              <form onSubmit={handleAddJournal} className="space-y-2">
                <textarea
                  rows={2}
                  value={newJournalText}
                  onChange={(e) => setNewJournalText(e.target.value)}
                  placeholder="Exemple : Bailleurs très sensibles à la microfinance locale gérée par des femmes autonomes..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-hidden focus:ring-1 focus:ring-emerald-500"
                />
                <div className="flex justify-between items-center">
                  <span className="text-[10px] text-slate-500 italic">Prenez note des blocages et opportunités rencontrés.</span>
                  <button
                    type="submit"
                    className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs px-3.5 py-1.5 rounded-lg transition active:scale-95 cursor-pointer border-none"
                  >
                    Consigner l'apprentissage
                  </button>
                </div>
              </form>

              {/* Liste des notes horodatées */}
              <div className="space-y-3 max-h-[220px] overflow-y-auto pr-2">
                {journal.length === 0 ? (
                  <p className="text-xs text-slate-500 italic text-center py-4">Aucune note consignée. Documentez vos apprentissages ci-dessus !</p>
                ) : (
                  journal.map((log) => (
                    <div key={log.id} className="p-3 bg-slate-950 border border-slate-850 rounded-xl hover:border-slate-800 transition relative group">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[9px] font-mono font-bold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                          ⏱ {log.date}
                        </span>
                        <button
                          onClick={() => handleDeleteJournal(log.id)}
                          className="text-slate-500 hover:text-rose-450 p-0.5 rounded opacity-0 group-hover:opacity-100 transition cursor-pointer"
                          title="Supprimer la note"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-slate-350 leading-relaxed font-sans font-medium whitespace-pre-wrap">
                        {log.texte}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </section>

      </main>

      {/* --- MODAL AJOUT / ÉDITION D'UNE OPPORTUNITÉ --- */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
          <div className="bg-slate-900 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl shadow-slate-950/85 border border-slate-800">
            
            {/* Header Modal */}
            <div className="flex items-center justify-between p-4 border-b border-slate-800/80">
              <div>
                <h3 className="text-base font-display font-bold text-slate-100">
                  {modalMode === 'add' ? 'Ajouter une opportunité' : 'Modifier l\'opportunité'}
                </h3>
                <p className="text-xs text-slate-450">Remplissez les critères et les détails clés de l'appel d'offres.</p>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-250 p-1 rounded-lg hover:bg-slate-800 transition cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Formulaire */}
            <form onSubmit={handleSaveOpportunity} className="p-5 space-y-4">
              
              {/* Statut Exemple vs Réel */}
              <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-3 flex items-center gap-3">
                <input 
                  type="checkbox"
                  id="formIsExemple"
                  checked={formIsExemple}
                  onChange={(e) => setFormIsExemple(e.target.checked)}
                  className="h-4.5 w-4.5 text-amber-500 bg-slate-950 rounded focus:ring-amber-500 border-amber-500/20 cursor-pointer"
                />
                <label htmlFor="formIsExemple" className="text-xs font-semibold text-amber-400 cursor-pointer">
                  Marquer comme "EXEMPLE — à vérifier" (Cochez s'il s'agit d'une simulation ou d'une donnée d'exemple)
                </label>
              </div>

              {/* Titre & Bailleur */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-350 uppercase mb-1">Titre de l'Appel *</label>
                  <input 
                    type="text"
                    required
                    value={formTitre}
                    onChange={(e) => setFormTitre(e.target.value)}
                    placeholder="ex: Checks and balances to empower citizens..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:ring-1 focus:ring-emerald-500 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-350 uppercase mb-1">Bailleur / Donateur *</label>
                  <input 
                    type="text"
                    required
                    value={formBailleur}
                    onChange={(e) => setFormBailleur(e.target.value)}
                    placeholder="ex: Effective Institutions Project"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:ring-1 focus:ring-emerald-500 outline-hidden"
                  />
                </div>
              </div>

              {/* Thématique détaillée */}
              <div>
                <label className="block text-xs font-bold text-slate-350 uppercase mb-1">Thématique & Objectifs détaillés</label>
                <input 
                  type="text"
                  value={formThematique}
                  onChange={(e) => setFormThematique(e.target.value)}
                  placeholder="ex: Financement de l'infrastructure d'une démocratie locale face à l'IA"
                  className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:ring-1 focus:ring-emerald-500 outline-hidden"
                />
              </div>

              {/* Multi-sélection Pays (Sénégal, Cameroun, Tchad) */}
              <div>
                <label className="block text-xs font-bold text-slate-350 uppercase mb-1">Pays d'impact cibles (Sélectionnez au moins un pays) *</label>
                <div className="flex gap-4 p-2 bg-slate-950 border border-slate-800 rounded-lg">
                  {APP_CONFIG.countries.map(country => {
                    const isChecked = formPays.includes(country);
                    return (
                      <label key={country} className="flex items-center gap-2 text-xs font-medium text-slate-300 cursor-pointer">
                        <input 
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => {
                            if (isChecked) {
                              setFormPays(formPays.filter(p => p !== country));
                            } else {
                              setFormPays([...formPays, country]);
                            }
                          }}
                          className="rounded text-emerald-500 focus:ring-emerald-500 border-slate-750 h-4 w-4"
                        />
                        {country}
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Domaine & Étape */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-350 uppercase mb-1">Domaine d'impact</label>
                  <select
                    value={formDomaine}
                    onChange={(e) => setFormDomaine(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 outline-hidden focus:ring-1 focus:ring-emerald-500"
                  >
                    {APP_CONFIG.domains.map((dom, i) => <option key={i} value={dom}>{dom}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-350 uppercase mb-1">Étape actuelle du Pipeline</label>
                  <select
                    value={formEtape}
                    onChange={(e) => setFormEtape(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 outline-hidden focus:ring-1 focus:ring-emerald-500"
                  >
                    {APP_CONFIG.stages.map(stage => <option key={stage.key} value={stage.key}>{stage.label}</option>)}
                  </select>
                </div>
              </div>

              {/* Montant & Échéance */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-350 uppercase mb-1">Montant Estimé (€)</label>
                  <input 
                    type="number"
                    value={formMontant}
                    onChange={(e) => setFormMontant(Number(e.target.value))}
                    placeholder="Montant du financement"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:ring-1 focus:ring-emerald-500 outline-hidden font-mono"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-350 uppercase mb-1">Date d'Échéance de Soumission</label>
                  <input 
                    type="date"
                    value={formEcheance}
                    onChange={(e) => setFormEcheance(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:ring-1 focus:ring-emerald-500 outline-hidden font-mono"
                  />
                </div>
              </div>

              {/* Arbitrage 2D : Impact & Effort pour la Matrice */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-3 bg-slate-950 border border-slate-800 rounded-xl">
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-bold text-slate-350 uppercase">Impact Stratégique (1 à 10)</label>
                    <span className="font-mono font-bold text-xs text-emerald-400">{formImpact} / 10</span>
                  </div>
                  <input 
                    type="range"
                    min="1"
                    max="10"
                    step="1"
                    value={formImpact}
                    onChange={(e) => setFormImpact(Number(e.target.value))}
                    className="w-full accent-emerald-400 bg-slate-900 rounded-lg h-2 cursor-pointer"
                  />
                  <span className="text-[10px] text-slate-500 italic block mt-0.5">Pour le positionnement sur la Matrice</span>
                </div>
                <div>
                  <div className="flex justify-between items-center mb-1">
                    <label className="text-xs font-bold text-slate-350 uppercase">Effort de Rédaction (1 à 10)</label>
                    <span className="font-mono font-bold text-xs text-amber-400">{formEffort} / 10</span>
                  </div>
                  <input 
                    type="range"
                    min="1"
                    max="10"
                    step="1"
                    value={formEffort}
                    onChange={(e) => setFormEffort(Number(e.target.value))}
                    className="w-full accent-amber-400 bg-slate-900 rounded-lg h-2 cursor-pointer"
                  />
                  <span className="text-[10px] text-slate-500 italic block mt-0.5">Niveau de complexité / ressources requises</span>
                </div>
              </div>

              {/* Public visé & Lien */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-350 uppercase mb-1">Public Visé / Cible d'impact</label>
                  <input 
                    type="text"
                    value={formPublicVise}
                    onChange={(e) => setFormPublicVise(e.target.value)}
                    placeholder="ex: Chercheurs, femmes entrepreneures rurales"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:ring-1 focus:ring-emerald-500 outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-350 uppercase mb-1">Lien de l'Appel (URL)</label>
                  <input 
                    type="url"
                    value={formUrl}
                    onChange={(e) => setFormUrl(e.target.value)}
                    placeholder="https://example-grant.org/apply"
                    className="w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:ring-1 focus:ring-emerald-500 outline-hidden"
                  />
                </div>
              </div>

              {/* Critères d'éligibilité (Texte libre) */}
              <div>
                <label className="block text-xs font-bold text-slate-350 uppercase mb-1">Critères d'Éligibilité Spécifiques</label>
                <textarea 
                  rows={3}
                  value={formCriteres}
                  onChange={(e) => setFormCriteres(e.target.value)}
                  placeholder="Quelles sont les conditions requises pour soumettre la candidature ? (Rapports audités, pays spécifiques...)"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:ring-1 focus:ring-emerald-500 outline-hidden"
                />
              </div>

              {/* Footer Modal */}
              <div className="flex justify-end gap-2 pt-4 border-t border-slate-800/80">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="border border-slate-700 hover:bg-slate-800 text-slate-300 font-medium text-xs px-4 py-2 rounded-lg transition cursor-pointer"
                >
                  Annuler
                </button>
                <button 
                  type="submit" 
                  className="bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-bold text-xs px-5 py-2 rounded-lg transition active:scale-95 cursor-pointer border-none"
                >
                  {modalMode === 'add' ? 'Ajouter au Pipeline' : 'Enregistrer les Modifications'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <footer className="mt-16 border-t border-slate-900 bg-slate-950 py-8 text-center text-xs text-slate-500">
        <div className="max-w-7xl mx-auto px-4">
          <p>© 2026 - Tableau de bord de Résolution de Problème - Développé pour l'ONG <strong>Les amis de AFEP</strong>.</p>
          <p className="mt-1">Persistance locale activée (localStorage) — Sauvegardez un fichier JSON pour conserver vos modifications.</p>
        </div>
      </footer>

    </div>
  );
}
