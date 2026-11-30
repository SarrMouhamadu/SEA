import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Sparkles, 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  Send, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  Zap, 
  Leaf, 
  BarChart3, 
  RotateCcw, 
  Printer,
  ChevronDown,
  ChevronUp,
  Sliders,
  HelpCircle,
  Lightbulb,
  ShieldCheck,
  MapPin
} from 'lucide-react';
import { 
  SECTEURS_ACTIVITE, 
  TRANCHES_EFFECTIF, 
  TRANCHES_CA, 
  TYPES_ABONNEMENT, 
  FILIERES_DECHETS, 
  BAREME_REPONSES, 
  MODULES_CONFIG, 
  calculateAutoDiagnostic 
} from '../data/autodiagnosticData';
import { amountToWordsFCFA, quantityToWords } from '../utils/numberToWords';

const STORAGE_KEY_PROFIL = 'sea_autodiag_profil_v1';
const STORAGE_KEY_REPONSES = 'sea_autodiag_reponses_v1';

export default function AutoDiagnostic() {
  // Navigation du parcours global : 
  // 1 = Intro
  // 2 = Profil Entreprise (Ultra-simplifié avec puces cliquables et curseurs)
  // 3 à 8 = Modules 1 à 6 (Questionnaire)
  // 9 = Synthèse & Résultats
  // 10 = Analyse détaillée & Alertes
  // 11 = Demande d'accompagnement
  const [currentStep, setCurrentStep] = useState(1);
  const [profileSubStep, setProfileSubStep] = useState(1);
  const [resultsTab, setResultsTab] = useState('priorites'); // 'priorites' | 'dimensions' | 'alertes' | 'contact'

  // Sections repliables optionnelles
  const [showAdvancedCombustibles, setShowAdvancedCombustibles] = useState(false);
  const [showAdvancedEnvironnement, setShowAdvancedEnvironnement] = useState(false);

  // Données du Profil (avec persistance locale)
  const [profil, setProfil] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_PROFIL);
      return saved ? JSON.parse(saved) : {
        typeAbonnement: TYPES_ABONNEMENT[1], // Moyenne tension par défaut
        exportUE: 'Non',
        demandeESG: 'Non',
        eauTraitee: 'Non',
        potentielValDechets: 'Non',
        consentement: 'Oui'
      };
    } catch {
      return {
        typeAbonnement: TYPES_ABONNEMENT[1],
        exportUE: 'Non',
        demandeESG: 'Non',
        eauTraitee: 'Non',
        potentielValDechets: 'Non',
        consentement: 'Oui'
      };
    }
  });

  // Réponses aux 36 affirmations
  const [reponses, setReponses] = useState(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_REPONSES);
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  // Demande de contact & vérification d'entreprise
  const [contactForm, setContactForm] = useState({
    nom: '',
    email: '',
    telephone: '',
    fonction: '',
    nomEntreprise: '',
    nineaRccm: '',
    recontact: 'Oui',
    theme: '',
    echeance: '',
    message: ''
  });
  const [contactStatus, setContactStatus] = useState({ loading: false, success: false, message: '' });

  // Synchronisation des coordonnées du contact depuis le profil
  useEffect(() => {
    setContactForm(prev => ({
      ...prev,
      nom: prev.nom || profil.nomPrenom || '',
      email: prev.email || profil.email || '',
      telephone: prev.telephone || profil.telephone || '',
      fonction: prev.fonction || profil.fonction || '',
      nomEntreprise: prev.nomEntreprise || profil.raisonSociale || '',
      nineaRccm: prev.nineaRccm || profil.nineaRccm || ''
    }));
  }, [profil]);

  // Sauvegarde automatique
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PROFIL, JSON.stringify(profil));
    } catch (e) { console.error(e); }
  }, [profil]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_REPONSES, JSON.stringify(reponses));
    } catch (e) { console.error(e); }
  }, [reponses]);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [currentStep, profileSubStep]);

  // Calcul dynamique des résultats
  const diagnosticResults = calculateAutoDiagnostic(profil, reponses);

  const handleProfilChange = (e) => {
    const { name, value, type, checked } = e.target;
    setProfil(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (checked ? 'Oui' : 'Non') : value
    }));
  };

  const setProfilValue = (name, value) => {
    setProfil(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAnswerSelect = (questionId, points) => {
    setReponses(prev => ({
      ...prev,
      [questionId]: points
    }));
  };

  const handleReset = () => {
    if (window.confirm("Souhaitez-vous réinitialiser votre autodiagnostic ? Toutes les données saisies seront effacées.")) {
      localStorage.removeItem(STORAGE_KEY_PROFIL);
      localStorage.removeItem(STORAGE_KEY_REPONSES);
      setProfil({
        typeAbonnement: TYPES_ABONNEMENT[1],
        exportUE: 'Non',
        demandeESG: 'Non',
        eauTraitee: 'Non',
        potentielValDechets: 'Non',
        consentement: 'Oui'
      });
      setReponses({});
      setProfileSubStep(1);
      setCurrentStep(1);
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    setContactStatus({ loading: true, success: false, message: '' });

    const finalNom = contactForm.nom?.trim() || profil.nomPrenom?.trim() || 'Répondant Autodiagnostic';
    const finalEmail = contactForm.email?.trim() || profil.email?.trim();
    const finalTel = contactForm.telephone?.trim() || profil.telephone?.trim() || '';
    const finalFonction = contactForm.fonction?.trim() || profil.fonction?.trim() || '';
    const finalEntreprise = contactForm.nomEntreprise?.trim() || profil.raisonSociale?.trim() || 'Entreprise non précisée';
    const finalSecteur = profil.secteurActivite || 'Industrie & Énergie';
    const finalFacture = diagnosticResults.indicateurs?.factureTotale
      ? `${diagnosticResults.indicateurs.factureTotale.toLocaleString('fr-FR')} FCFA/an`
      : (profil.factureElec ? `${profil.factureElec} FCFA/an` : 'Non renseigné');
    const finalScore = diagnosticResults.scoreGlobal || 0;
    const finalNiveau = diagnosticResults.niveauGlobal?.niveau || 'Diagnostic complété';

    if (!finalEmail) {
      setContactStatus({
        loading: false,
        success: false,
        message: "Veuillez renseigner votre adresse e-mail professionnelle pour transmettre votre demande."
      });
      return;
    }

    const payload = {
      name: finalNom,
      email: finalEmail,
      phone: finalTel,
      company: finalEntreprise,
      subject: `[AUTODIAGNOSTIC & VÉRIFICATION] Score ${finalScore}/100 - ${finalEntreprise}`,
      message: `RÉSUMÉ DE L'AUTODIAGNOSTIC & DEMANDE DE RAPPORT COMPLET :
Score Global : ${finalScore}/100 (${finalNiveau})
Entreprise : ${finalEntreprise}
Immatriculation (NINEA / RCCM) : ${contactForm.nineaRccm || profil.nineaRccm || 'Non renseigné'}
Secteur : ${finalSecteur}
Contact : ${finalNom} (${finalFonction || 'Responsable'})
Email : ${finalEmail}
Téléphone : ${finalTel}
Facture énergétique : ${finalFacture}

DEMANDE DU RAPPORT D'INGÉNIERIE COMPLET :
Vérification d'entreprise demandée pour l'envoi du dossier d'audit détaillé.
Priorité détectée : ${contactForm.theme || diagnosticResults.priorites?.[0]?.title || 'Efficacité globale'}
Précisions / Attentes : ${contactForm.message || 'Aucun commentaire'}`
    };

    try {
      // 1. Enregistrement de l'autodiagnostic structuré pour l'administration (/api/diagnostics)
      const diagRes = await fetch('/api/diagnostics', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contact: {
            nom: finalNom,
            email: finalEmail,
            telephone: finalTel,
            fonction: finalFonction,
            recontact: 'Oui',
            nineaRccm: contactForm.nineaRccm || profil.nineaRccm || '',
            theme: contactForm.theme || diagnosticResults.priorites?.[0]?.title || 'Efficacité globale',
            echeance: contactForm.echeance || '',
            commentaire: contactForm.message || ''
          },
          generalInfo: {
            nomEntreprise: finalEntreprise,
            nineaRccm: contactForm.nineaRccm || profil.nineaRccm || '',
            secteurActivite: finalSecteur,
            pays: profil.pays || 'Sénégal',
            region: profil.ville || '',
            factureAnnuelle: finalFacture
          },
          scores: {
            globalScore: finalScore,
            niveau: finalNiveau,
            priorites: (diagnosticResults.priorites || []).map(p => ({
              title: p.title,
              scorePct: p.scorePct,
              recommendation: p.recommendation
            }))
          },
          reponses: reponses
        })
      });

      // 2. Message de contact également (/api/contact) pour notification immédiate dans le dashboard
      const contactRes = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await contactRes.json();

      if (diagRes.ok || contactRes.ok) {
        setContactStatus({
          loading: false,
          success: true,
          message: "Votre demande de rapport complet a été transmise avec succès. Après vérification de l'existence et de l'immatriculation de votre entreprise par nos experts, votre dossier technique complet et votre feuille de route d'ingénierie vous seront envoyés par e-mail sous 24h à 48h."
        });
      } else {
        setContactStatus({
          loading: false,
          success: false,
          message: data.message || "Erreur lors de la transmission. Veuillez réessayer."
        });
      }
    } catch (err) {
      console.error('Erreur transmission autodiagnostic:', err);
      setContactStatus({
        loading: false,
        success: false,
        message: "Une erreur réseau est survenue lors de l'envoi. Veuillez vérifier votre connexion et réessayer."
      });
    }
  };

  const progressPercent = Math.min(100, Math.round(((currentStep - 1) / 8) * 100));

  const getStepLabel = () => {
    if (currentStep === 1) return "Démarrage";
    if (currentStep === 2) return `Profil (${profileSubStep}/2)`;
    if (currentStep >= 3 && currentStep <= 8) return `Module ${currentStep - 2}/6`;
    return "Résultats & Restitution";
  };

  return (
    <div className="autodiag-page-container">
      <div className="autodiag-wrapper">

        {/* Barre de navigation haute */}
        <div className="autodiag-top-bar">
          <div className="autodiag-brand">
            <span className="autodiag-badge">AUTODIAGNOSTIC OFFICIEL</span>
            <span className="autodiag-tagline">Énergie • Environnement • Climat • ESG</span>
          </div>
          <div className="autodiag-actions-top">
            {currentStep > 1 && (
              <button onClick={handleReset} className="autodiag-btn-link text-muted" title="Recommencer à zéro">
                <RotateCcw size={14} /> Réinitialiser
              </button>
            )}
            <div className="autodiag-progress-pill">
              {getStepLabel()}
            </div>
          </div>
        </div>

        {/* Barre de progression fluide */}
        <div className="autodiag-progress-track">
          <div className="autodiag-progress-fill" style={{ width: `${Math.max(5, progressPercent)}%` }}></div>
        </div>

        {/* ========================================================================= */}
        {/* ÉCRAN 1 : INTRODUCTION & CADRE                                            */}
        {/* ========================================================================= */}
        {currentStep === 1 && (
          <div className="autodiag-page-card autodiag-fade-in">
            <div className="autodiag-badge-category">Outil d'Évaluation de la Maturité</div>
            <h1 className="autodiag-title-hero">
              Évaluez la maturité énergie, climat et ESG de votre entreprise
            </h1>
            <p className="autodiag-lead">
              En quelques minutes, situez vos pratiques sur 6 dimensions clés, obtenez vos ordres de grandeur d'émissions (Scopes 1 & 2) et identifiez vos économies d'énergie potentielles.
            </p>

            <div className="autodiag-feature-grid">
              <div className="autodiag-feature-box">
                <Clock className="text-orange" size={26} />
                <h3>Saisie rapide & fluide</h3>
                <p>Répondez simplement en cochant des puces sans devoir chercher des chiffres complexes.</p>
              </div>
              <div className="autodiag-feature-box">
                <BarChart3 className="text-orange" size={26} />
                <h3>Indicateurs calculés</h3>
                <p>Scopes 1 & 2 (tCO₂e), facture annuelle consolidée et gisements d'économies en FCFA.</p>
              </div>
              <div className="autodiag-feature-box">
                <Leaf className="text-orange" size={26} />
                <h3>Priorités d'action</h3>
                <p>Identification automatique de vos 3 chantiers prioritaires et de vos opportunités.</p>
              </div>
            </div>

            {/* Disclaimer & Modalité d'accès aux résultats */}
            <div style={{
              background: 'rgba(232, 113, 43, 0.08)',
              border: '1px solid rgba(232, 113, 43, 0.25)',
              borderRadius: '12px',
              padding: '16px 20px',
              margin: '24px 0',
              fontSize: '13.5px',
              color: 'var(--theme-text)',
              lineHeight: '1.6'
            }}>
              <strong>⚠️ Avertissement & Conditions de restitution :</strong><br />
              Cet outil d'autoévaluation préliminaire est réservé aux acteurs professionnels et industriels. À l'issue du questionnaire, <strong>seul un résumé du résultat sera affiché en ligne</strong>. Pour des impératifs de confidentialité et de rigueur méthodologique, <strong>les résultats complets et détaillés seront envoyés après vérification de l'existence légale de l'entreprise</strong> par les ingénieurs de SEnergyS Africa.
            </div>

            <div className="autodiag-footer-nav" style={{ borderTop: 'none', paddingTop: 0 }}>
              <div></div>
              <button onClick={() => { setProfileSubStep(1); setCurrentStep(2); }} className="btn-pill btn-pill-orange">
                Démarrer l'autodiagnostic <ArrowRight size={16} />
              </button>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* ÉCRAN 2 : PROFIL DE L'ENTREPRISE (SECTION UNIQUE SUR PLEINE LARGEUR)      */}
        {/* ========================================================================= */}
        {currentStep === 2 && (
          <div className="autodiag-page-card autodiag-fade-in">
            
            {/* En-tête plein format : Titre + Progression */}
            <div className="autodiag-profile-header">
              <div className="autodiag-profile-titles">
                <span className="autodiag-badge-category">Étape 2 sur 8 — Profil de l'entreprise</span>
                <h2 className="autodiag-title-screen">Vos coordonnées & contexte d'activité</h2>
                <p className="autodiag-subtext" style={{ marginBottom: 0 }}>
                  Renseignez vos informations clés pour calibrer automatiquement vos ordres de grandeur d'émissions (Scopes 1 & 2) et d'économies d'énergie.
                </p>
              </div>
            </div>

            <form onSubmit={(e) => { e.preventDefault(); setCurrentStep(3); }}>
              
              {/* Section 1 : Identité et Coordonnées */}
              <div className="autodiag-section-block">
                <div className="autodiag-block-heading">
                  <span className="autodiag-block-num">1</span>
                  <div>
                    <h3 className="autodiag-block-title">Identité & Coordonnées du répondant</h3>
                    <p className="autodiag-block-subtitle">Informations de contact pour vous transmettre votre rapport de synthèse.</p>
                  </div>
                </div>

                <div className="autodiag-form-grid">
                  <div className="autodiag-field">
                    <label>Raison sociale de l'entreprise <span className="req">*</span></label>
                    <input
                      type="text"
                      name="raisonSociale"
                      required
                      value={profil.raisonSociale || ''}
                      onChange={handleProfilChange}
                      placeholder="Ex : Conserverie Atlantique SA"
                    />
                  </div>

                  <div className="autodiag-field">
                    <label>Secteur d'activité</label>
                    <select name="secteurActivite" value={profil.secteurActivite || ''} onChange={handleProfilChange}>
                      <option value="">Sélectionner un secteur...</option>
                      {SECTEURS_ACTIVITE.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>

                  <div className="autodiag-field">
                    <label>Nom et prénom <span className="req">*</span></label>
                    <input
                      type="text"
                      name="nomPrenom"
                      required
                      value={profil.nomPrenom || ''}
                      onChange={handleProfilChange}
                      placeholder="Ex : Moussa Diop"
                    />
                  </div>

                  <div className="autodiag-field">
                    <label>Fonction <span className="req">*</span></label>
                    <input
                      type="text"
                      name="fonction"
                      required
                      value={profil.fonction || ''}
                      onChange={handleProfilChange}
                      placeholder="Ex : Responsable QHSE / Directeur Technique"
                    />
                  </div>

                  <div className="autodiag-field">
                    <label>Email professionnel <span className="req">*</span></label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={profil.email || ''}
                      onChange={handleProfilChange}
                      placeholder="m.diop@entreprise.sn"
                    />
                  </div>

                  <div className="autodiag-field">
                    <label>Téléphone professionnel <span className="req">*</span></label>
                    <input
                      type="tel"
                      name="telephone"
                      required
                      value={profil.telephone || ''}
                      onChange={handleProfilChange}
                      placeholder="+221 77 000 00 00"
                    />
                  </div>
                </div>
              </div>

              {/* Section 2 : Marchés & Parties prenantes */}
              <div className="autodiag-section-block">
                <div className="autodiag-block-heading">
                  <span className="autodiag-block-num">2</span>
                  <div>
                    <h3 className="autodiag-block-title">Marchés & Parties prenantes</h3>
                    <p className="autodiag-block-subtitle">Exigences réglementaires et pressions de vos partenaires financiers.</p>
                  </div>
                </div>

                <div className="autodiag-form-grid">
                  <div className="autodiag-field">
                    <label>Exportez-vous vers l'Union européenne ?</label>
                    <div className="quick-pills-row">
                      <button
                        type="button"
                        onClick={() => setProfilValue('exportUE', 'Non')}
                        className={`quick-pill-btn ${profil.exportUE === 'Non' ? 'active' : ''}`}
                      >
                        Non
                      </button>
                      <button
                        type="button"
                        onClick={() => setProfilValue('exportUE', 'Oui')}
                        className={`quick-pill-btn ${profil.exportUE === 'Oui' ? 'active' : ''}`}
                      >
                        Oui (Exposition MACF potentielle)
                      </button>
                    </div>
                  </div>

                  <div className="autodiag-field">
                    <label>Demande ESG de vos clients ou banques ?</label>
                    <div className="quick-pills-row">
                      <button
                        type="button"
                        onClick={() => setProfilValue('demandeESG', 'Non')}
                        className={`quick-pill-btn ${profil.demandeESG === 'Non' ? 'active' : ''}`}
                      >
                        Non
                      </button>
                      <button
                        type="button"
                        onClick={() => setProfilValue('demandeESG', 'Oui')}
                        className={`quick-pill-btn ${profil.demandeESG === 'Oui' ? 'active' : ''}`}
                      >
                        Oui
                      </button>
                      <button
                        type="button"
                        onClick={() => setProfilValue('demandeESG', 'Je ne sais pas')}
                        className={`quick-pill-btn ${profil.demandeESG === 'Je ne sais pas' ? 'active' : ''}`}
                      >
                        Je ne sais pas
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 3 : Électricité & Factures */}
              <div className="autodiag-section-block">
                <div className="autodiag-block-heading">
                  <span className="autodiag-block-num">3</span>
                  <div>
                    <h3 className="autodiag-block-title">Profil Énergétique & Factures</h3>
                    <p className="autodiag-block-subtitle">Éléments essentiels pour le calcul du Scope 1 & 2 et de votre potentiel d'économies.</p>
                  </div>
                </div>

                <div className="autodiag-form-grid">
                  <div className="autodiag-field" style={{ gridColumn: '1 / -1' }}>
                    <label>Type d'abonnement électrique <span className="req">*</span></label>
                    <div className="quick-pills-row">
                      {TYPES_ABONNEMENT.map(ab => (
                        <button
                          key={ab}
                          type="button"
                          onClick={() => setProfilValue('typeAbonnement', ab)}
                          className={`quick-pill-btn ${profil.typeAbonnement === ab ? 'active' : ''}`}
                        >
                          {ab}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="autodiag-field">
                    <label>Facture annuelle électricité (FCFA)</label>
                    <input
                      type="number"
                      min="0"
                      name="factureElec"
                      value={profil.factureElec || ''}
                      onChange={handleProfilChange}
                      placeholder="Ex : 50 000 000"
                    />
                    {amountToWordsFCFA(profil.factureElec) && (
                      <div className="amount-in-words-pill">
                        <span className="words-label">En lettres :</span>
                        <strong className="words-text">{amountToWordsFCFA(profil.factureElec)}</strong>
                      </div>
                    )}
                    <div className="quick-presets">
                      <span className="preset-label">Exemples :</span>
                      <button type="button" onClick={() => setProfilValue('factureElec', 25000000)}>25M</button>
                      <button type="button" onClick={() => setProfilValue('factureElec', 100000000)}>100M</button>
                      <button type="button" onClick={() => setProfilValue('factureElec', 250000000)}>250M</button>
                    </div>
                  </div>

                  <div className="autodiag-field">
                    <label>Facture annuelle combustibles (FCFA)</label>
                    <input
                      type="number"
                      min="0"
                      name="factureComb"
                      value={profil.factureComb || ''}
                      onChange={handleProfilChange}
                      placeholder="Ex : 30 000 000"
                    />
                    {amountToWordsFCFA(profil.factureComb) && (
                      <div className="amount-in-words-pill">
                        <span className="words-label">En lettres :</span>
                        <strong className="words-text">{amountToWordsFCFA(profil.factureComb)}</strong>
                      </div>
                    )}
                    <div className="quick-presets">
                      <span className="preset-label">Exemples :</span>
                      <button type="button" onClick={() => setProfilValue('factureComb', 15000000)}>15M</button>
                      <button type="button" onClick={() => setProfilValue('factureComb', 80000000)}>80M</button>
                      <button type="button" onClick={() => setProfilValue('factureComb', 200000000)}>200M</button>
                    </div>
                  </div>

                  <div className="autodiag-field">
                    <label>Consommation électricité (kWh/an) — optionnel</label>
                    <input
                      type="number"
                      min="0"
                      name="consoElec"
                      value={profil.consoElec || ''}
                      onChange={handleProfilChange}
                      placeholder="Ex : 2 400 000"
                    />
                    {quantityToWords(profil.consoElec, 'kWh / an') && (
                      <div className="amount-in-words-pill">
                        <span className="words-label">En lettres :</span>
                        <strong className="words-text">{quantityToWords(profil.consoElec, 'kWh / an')}</strong>
                      </div>
                    )}
                  </div>

                  <div className="autodiag-field">
                    <label>Gasoil / Fuel annuel (Litres) — optionnel</label>
                    <input
                      type="number"
                      min="0"
                      name="qGasoil"
                      value={profil.qGasoil || ''}
                      onChange={handleProfilChange}
                      placeholder="Ex : 60 000"
                    />
                    {quantityToWords(profil.qGasoil, 'litres / an') && (
                      <div className="amount-in-words-pill">
                        <span className="words-label">En lettres :</span>
                        <strong className="words-text">{quantityToWords(profil.qGasoil, 'litres / an')}</strong>
                      </div>
                    )}
                  </div>
                </div>

                {/* Bloc repliable pour les détails combustibles et installations secondaires */}
                <details className="autodiag-details-box" style={{ marginTop: '16px' }}>
                  <summary className="autodiag-details-summary">
                    <span>+ Préciser d'autres installations (Solaire, Eaux usées, Déchets...)</span>
                    <ChevronDown size={15} className="details-arrow" />
                  </summary>
                  <div className="autodiag-form-grid" style={{ marginTop: '14px' }}>
                    <div className="autodiag-field">
                      <label>Solaire photovoltaïque (kWc)</label>
                      <input
                        type="number"
                        min="0"
                        name="solaireKwc"
                        value={profil.solaireKwc || ''}
                        onChange={handleProfilChange}
                        placeholder="Ex : 150"
                      />
                      {quantityToWords(profil.solaireKwc, 'kWc') && (
                        <div className="amount-in-words-pill">
                          <span className="words-label">En lettres :</span>
                          <strong className="words-text">{quantityToWords(profil.solaireKwc, 'kWc')}</strong>
                        </div>
                      )}
                    </div>
                    <div className="autodiag-field">
                      <label>Les eaux usées sont-elles traitées avant rejet ?</label>
                      <select name="eauTraitee" value={profil.eauTraitee || 'Non'} onChange={handleProfilChange}>
                        <option value="Non">Non</option>
                        <option value="Oui">Oui</option>
                      </select>
                    </div>
                    <div className="autodiag-field">
                      <label>Potentiel de valorisation énergétique des déchets ?</label>
                      <select name="potentielValDechets" value={profil.potentielValDechets || 'Non'} onChange={handleProfilChange}>
                        <option value="Non">Non</option>
                        <option value="Oui">Oui (Biogaz, méthanisation, CSR...)</option>
                      </select>
                    </div>
                  </div>
                </details>
              </div>

              {/* Consentement légal */}
              <div className="autodiag-consent-box">
                <label>
                  <input
                    type="checkbox"
                    name="consentement"
                    required
                    checked={profil.consentement === 'Oui'}
                    onChange={(e) => setProfil(prev => ({ ...prev, consentement: e.target.checked ? 'Oui' : 'Non' }))}
                  />
                  <span>
                    J'accepte que les données saisies soient traitées par SEnergyS Africa pour l'analyse de cet autodiagnostic (loi sénégalaise n° 2008-12 sur les données personnelles) <span className="req">*</span>
                  </span>
                </label>
              </div>

              <div className="autodiag-footer-nav">
                <button type="button" onClick={() => setCurrentStep(1)} className="btn-pill btn-pill-outline-gold">
                  <ArrowLeft size={16} /> Précédent
                </button>
                <button type="submit" className="btn-pill btn-pill-orange">
                  Passer à l'évaluation (36 affirmations) <ArrowRight size={16} />
                </button>
              </div>
            </form>

          </div>
        )}

        {/* ========================================================================= */}
        {/* ÉCRANS 3 à 8 : LES 6 MODULES D'ÉVALUATION (QUESTIONNAIRE)                  */}
        {/* ========================================================================= */}
        {currentStep >= 3 && currentStep <= 8 && (() => {
          const moduleIndex = currentStep - 3;
          const currentModule = MODULES_CONFIG[moduleIndex];

          return (
            <div className="autodiag-page-card autodiag-fade-in" key={currentModule.id}>
              <div className="autodiag-badge-category">
                Module {currentModule.num} sur 6 — Barème 0 à 3
              </div>
              <h2 className="autodiag-title-screen">{currentModule.title}</h2>
              <p className="autodiag-subtext">
                Cliquez directement sur l'état d'avancement pour chaque affirmation :
              </p>

              <div className="autodiag-questions-list">
                {currentModule.questions.map((q) => {
                  const currentValue = reponses[q.id];
                  const hasAnswered = currentValue !== undefined && currentValue !== null;
                  const showRec = hasAnswered && Number(currentValue) <= 1;

                  return (
                    <div className={`autodiag-q-card ${hasAnswered ? 'answered' : ''}`} key={q.id}>
                      <div className="autodiag-q-main">
                        <div className="autodiag-q-header">
                          <span className="autodiag-q-num">{q.id}</span>
                          <div className="autodiag-q-text">{q.text}</div>
                        </div>

                        {showRec && (
                          <div className="autodiag-q-rec">
                            <span className="rec-icon"><Lightbulb size={15} /></span>
                            <div className="rec-content">
                              <strong>Action recommandée :</strong> {q.rec}
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="autodiag-q-scale">
                        {BAREME_REPONSES.map((b) => {
                          const isSelected = currentValue === b.val;
                          return (
                            <button
                              key={b.val}
                              type="button"
                              onClick={() => handleAnswerSelect(q.id, b.val)}
                              className={`autodiag-scale-btn ${isSelected ? 'selected' : ''}`}
                            >
                              <span className="scale-pts">{b.val}</span>
                              <span className="scale-txt">{b.short}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="autodiag-footer-nav">
                <button 
                  type="button" 
                  onClick={() => {
                    if (currentStep === 3) {
                      setProfileSubStep(2);
                      setCurrentStep(2);
                    } else {
                      setCurrentStep(currentStep - 1);
                    }
                  }} 
                  className="btn-pill btn-pill-outline-gold"
                >
                  <ArrowLeft size={16} /> Précédent
                </button>
                <button 
                  type="button" 
                  onClick={() => setCurrentStep(currentStep + 1)} 
                  className="btn-pill btn-pill-orange"
                >
                  {currentStep === 8 ? "Calculer mes résultats" : "Module suivant"} <ArrowRight size={16} />
                </button>
              </div>
            </div>
          );
        })()}

        {/* ========================================================================= */}
        {/* ÉCRAN RÉSULTATS : RÉSUMÉ EN LIGNE & VÉRIFICATION D'ENTREPRISE             */}
        {/* ========================================================================= */}
        {currentStep >= 9 && (
          <div className="autodiag-page-card autodiag-fade-in">
            <div className="autodiag-badge-category">Partie C — Restitution & Résumé en Ligne</div>
            <h2 className="autodiag-title-screen">Synthèse Préliminaire de votre Diagnostic</h2>
            <p className="autodiag-subtext">
              Aperçu macro de maturité énergétique et environnementale calculé à partir de vos déclarations.
            </p>

            {/* AVERTISSEMENT & DISCLAIMER OBLIGATOIRE */}
            <div className="autodiag-disclaimer" style={{ 
              borderLeft: '4px solid #f97316', 
              background: 'rgba(249, 115, 22, 0.08)', 
              padding: '16px 20px', 
              borderRadius: '8px',
              marginBottom: '24px'
            }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px' }}>
                <AlertTriangle size={24} className="text-orange flex-shrink-0" style={{ marginTop: '2px' }} />
                <div style={{ fontSize: '0.92rem', lineHeight: '1.5', color: 'var(--theme-text)' }}>
                  <strong>Avertissement & Procédure de délivrance :</strong>
                  <p style={{ margin: '6px 0 0 0' }}>
                    Ce diagnostic en ligne fournit une pré-évaluation indicative. Conformément aux standards de rigueur de SEnergyS Africa, <strong>seul ce résumé macro est affiché en ligne</strong>. 
                    Le <strong>rapport technique complet</strong> (audit exhaustif des 6 axes, modélisation des flux, quantification financière et plan d'actions certifié) est <strong>transmis sous 24h à 48h après vérification de l'existence légale de l'entreprise (NINEA / RCCM)</strong>.
                  </p>
                </div>
              </div>
            </div>

            {/* Score Global Hero */}
            <div className="autodiag-hero-score">
              <div className="autodiag-hero-info">
                <span className="autodiag-hero-tag">Niveau de maturité global</span>
                <h3 className="autodiag-hero-level">{diagnosticResults.niveauGlobal.niveau}</h3>
                <p className="autodiag-hero-desc">« {diagnosticResults.niveauGlobal.desc} »</p>
                <div className="autodiag-hero-meta">
                  <span>Entreprise : <strong>{profil.raisonSociale || '(Non renseigné)'}</strong></span>
                  <span>Secteur : <strong>{profil.secteurActivite || '—'}</strong></span>
                </div>
              </div>

              <div className="autodiag-score-badge">
                <div className="autodiag-score-circle">
                  <span className="autodiag-score-val">{diagnosticResults.scoreGlobal}</span>
                  <span className="autodiag-score-max">/ 100</span>
                </div>
              </div>
            </div>

            {/* 3 Indicateurs Clés Macro : Résumé en ligne */}
            <div className="autodiag-kpi-grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))' }}>
              <div className="autodiag-kpi-card">
                <div className="autodiag-kpi-label">Maturité Globale</div>
                <div className="autodiag-kpi-value">
                  {diagnosticResults.scoreGlobal} <span className="unit">/ 100</span>
                </div>
                <div className="autodiag-kpi-sub">
                  Niveau {diagnosticResults.niveauGlobal.niveau}
                </div>
              </div>

              <div className="autodiag-kpi-card">
                <div className="autodiag-kpi-label">Chantier Clé Identifié</div>
                <div className="autodiag-kpi-value" style={{ fontSize: '1.05rem', lineHeight: '1.3' }}>
                  {diagnosticResults.priorites[0]?.title || 'Efficacité globale'}
                </div>
                <div className="autodiag-kpi-sub">
                  Priorité d'optimisation n°1
                </div>
              </div>

              <div className="autodiag-kpi-card highlight">
                <div className="autodiag-kpi-label text-orange">Potentiel d'Optimisation</div>
                <div className="autodiag-kpi-value text-orange" style={{ fontSize: '1.25rem' }}>
                  {Math.round(diagnosticResults.indicateurs.economiesBas / 1000000).toLocaleString('fr-FR')} à {Math.round(diagnosticResults.indicateurs.economiesHaut / 1000000).toLocaleString('fr-FR')} <span className="unit">M FCFA/an</span>
                </div>
                <div className="autodiag-kpi-sub text-orange">
                  Gisement d'économies indicatif
                </div>
              </div>
            </div>

            {/* FORMULAIRE DE VÉRIFICATION DE L'ENTREPRISE & TRANSMISSION DU RAPPORT COMPLET */}
            <div style={{
              marginTop: '32px',
              padding: '28px',
              borderRadius: '12px',
              border: '1px solid rgba(249, 115, 22, 0.3)',
              background: 'var(--theme-surface-alt, #131b2e)'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                <ShieldCheck size={26} className="text-orange" />
                <h3 className="autodiag-section-title" style={{ margin: 0 }}>
                  Vérification d'Entreprise & Réception du Rapport Complet
                </h3>
              </div>
              <p className="autodiag-subtext" style={{ marginBottom: '20px' }}>
                Pour préserver la confidentialité et la précision des données, le rapport exhaustif (analyse détaillée des 6 modules, plan d'action opérationnel et chiffrage des solutions) est délivré après vérification de l'existence de votre entreprise.
              </p>

              <form onSubmit={handleContactSubmit}>
                {contactStatus.message && (
                  <div className={`autodiag-status-banner ${contactStatus.success ? 'status-success' : 'status-error'}`} style={{ marginBottom: '20px' }}>
                    {contactStatus.success ? <CheckCircle2 size={18} /> : <AlertTriangle size={18} />}
                    <span>{contactStatus.message}</span>
                  </div>
                )}

                <div className="autodiag-form-grid">
                  <div className="autodiag-field">
                    <label>Entreprise / Raison sociale <span className="req">*</span></label>
                    <input
                      type="text"
                      name="nomEntreprise"
                      required
                      value={contactForm.nomEntreprise}
                      onChange={(e) => setContactForm({ ...contactForm, nomEntreprise: e.target.value })}
                      placeholder="Ex : Société Industrielle d'Agroalimentaire"
                    />
                  </div>

                  <div className="autodiag-field">
                    <label>N° d'immatriculation (NINEA ou RCCM) <span className="req">*</span></label>
                    <input
                      type="text"
                      name="nineaRccm"
                      required
                      value={contactForm.nineaRccm}
                      onChange={(e) => setContactForm({ ...contactForm, nineaRccm: e.target.value })}
                      placeholder="Ex : SN-DKR-2023-B-12345 / NINEA 001234567"
                    />
                  </div>

                  <div className="autodiag-field">
                    <label>Nom et Prénom du déclarant <span className="req">*</span></label>
                    <input
                      type="text"
                      name="nom"
                      required
                      value={contactForm.nom}
                      onChange={(e) => setContactForm({ ...contactForm, nom: e.target.value })}
                      placeholder="Ex : Amadou Diallo"
                    />
                  </div>

                  <div className="autodiag-field">
                    <label>Fonction au sein de l'organisation <span className="req">*</span></label>
                    <input
                      type="text"
                      name="fonction"
                      required
                      value={contactForm.fonction}
                      onChange={(e) => setContactForm({ ...contactForm, fonction: e.target.value })}
                      placeholder="Ex : Directeur Technique / Responsable QHSE / DG"
                    />
                  </div>

                  <div className="autodiag-field">
                    <label>Email professionnel de réception <span className="req">*</span></label>
                    <input
                      type="email"
                      name="email"
                      required
                      value={contactForm.email}
                      onChange={(e) => setContactForm({ ...contactForm, email: e.target.value })}
                      placeholder="a.diallo@entreprise.com"
                    />
                  </div>

                  <div className="autodiag-field">
                    <label>Téléphone / WhatsApp professionnel <span className="req">*</span></label>
                    <input
                      type="tel"
                      name="telephone"
                      required
                      value={contactForm.telephone}
                      onChange={(e) => setContactForm({ ...contactForm, telephone: e.target.value })}
                      placeholder="+221 77 000 00 00"
                    />
                  </div>

                  <div className="autodiag-field">
                    <label>Sujet prioritaire d'intérêt</label>
                    <select 
                      name="theme" 
                      value={contactForm.theme || diagnosticResults.priorites[0]?.title || ''} 
                      onChange={(e) => setContactForm({ ...contactForm, theme: e.target.value })}
                    >
                      {MODULES_CONFIG.map(m => (
                        <option key={m.id} value={m.title}>
                          {m.title} {m.id === diagnosticResults.priorites[0]?.id ? '(Priorité n°1)' : ''}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="autodiag-field">
                    <label>Précision ou contrainte spécifique</label>
                    <input
                      type="text"
                      name="echeance"
                      value={contactForm.echeance}
                      onChange={(e) => setContactForm({ ...contactForm, echeance: e.target.value })}
                      placeholder="Ex : Audit obligatoire, projet solaire, conformité client..."
                    />
                  </div>

                  <div className="autodiag-field" style={{ gridColumn: '1 / -1' }}>
                    <label>Commentaire ou demande particulière</label>
                    <textarea
                      rows="3"
                      name="message"
                      value={contactForm.message}
                      onChange={(e) => setContactForm({ ...contactForm, message: e.target.value })}
                      placeholder="Précisez tout élément utile pour nos ingénieurs..."
                    ></textarea>
                  </div>
                </div>

                <div className="autodiag-contact-box" style={{ marginTop: '16px' }}>
                  <MapPin size={14} style={{ display: 'inline', verticalAlign: 'middle', marginRight: '5px' }} />
                  <strong>SEnergyS Africa :</strong> Cabinet d'ingénierie et de conseil en transition énergétique et durable • Pôle Urbain de Diamniadio, Dakar, Sénégal.
                </div>

                <div style={{ marginTop: '20px', textAlign: 'right' }}>
                  <button type="submit" className="btn-pill btn-pill-orange" disabled={contactStatus.loading}>
                    <ShieldCheck size={16} /> {contactStatus.loading ? 'Vérification en cours...' : 'Valider mon entreprise & Recevoir le rapport complet'}
                  </button>
                </div>
              </form>
            </div>

            {/* Navigation Bas de Page */}
            <div className="autodiag-footer-nav" style={{ marginTop: '28px' }}>
              <button type="button" onClick={() => setCurrentStep(8)} className="btn-pill btn-pill-outline-gold">
                <ArrowLeft size={16} /> Revoir les questions
              </button>
              <div style={{ display: 'flex', gap: '10px' }}>
                <button type="button" onClick={() => window.print()} className="btn-pill btn-pill-outline-gold">
                  <Printer size={16} /> Imprimer la fiche résumé
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* RAPPORT OFFICIEL D'AUTODIAGNOSTIC POUR IMPRESSION / PDF                     */}
        {/* ========================================================================= */}
        <div className="autodiag-print-report" aria-hidden="true">
          {/* En-tête officiel avec Logo et Métadonnées */}
          <div className="print-header">
            <div className="print-header-brand">
              <img src="/assets/logo/logo-officiel.png" alt="SEnergyS Africa" className="print-logo" />
              <div>
                <div className="print-brand-title">SEnergyS Africa</div>
                <div className="print-brand-subtitle">Ingénierie & Conseil en Développement Durable</div>
              </div>
            </div>
            <div className="print-header-meta">
              <div className="print-doc-badge">FICHE DE SYNTHÈSE D'AUTODIAGNOSTIC (PRÉ-RAPPORT)</div>
              <div className="print-doc-date">Date : {new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
              <div className="print-doc-ref">Réf : SESA-SYNTH-{new Date().getFullYear()}-{profil.raisonSociale ? profil.raisonSociale.slice(0, 4).toUpperCase().replace(/[^A-Z0-9]/g, '') : 'ENTR'}</div>
            </div>
          </div>

          <div className="print-divider" />

          {/* 1. Identification de l'Organisation */}
          <div className="print-section">
            <h3 className="print-section-title">1. Identification de l'Organisation</h3>
            <table className="print-table-info">
              <tbody>
                <tr>
                  <td style={{ width: '50%' }}><strong>Raison sociale :</strong> {profil.raisonSociale || 'Non renseigné'}</td>
                  <td style={{ width: '50%' }}><strong>Secteur d'activité :</strong> {profil.secteurActivite || 'Non renseigné'}</td>
                </tr>
                <tr>
                  <td><strong>Localisation :</strong> {[profil.ville, profil.pays].filter(Boolean).join(', ') || 'Sénégal / UEMOA'}</td>
                  <td><strong>Effectifs :</strong> {profil.trancheEffectif || 'Non renseigné'}</td>
                </tr>
                <tr>
                  <td><strong>Contact référent :</strong> {[profil.nomPrenom, profil.fonction].filter(Boolean).join(' • ') || 'Direction / Responsable Technique'}</td>
                  <td><strong>Coordonnées :</strong> {[profil.email, profil.telephone].filter(Boolean).join(' | ') || '—'}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* 2. Synthèse de Maturité & Indicateurs d'Impact */}
          <div className="print-section">
            <h3 className="print-section-title">2. Synthèse de Maturité & Indicateurs d'Impact</h3>
            <div className="print-kpi-summary">
              <div className="print-score-box">
                <div className="print-score-val">{diagnosticResults.scoreGlobal} / 100</div>
                <div className="print-score-level">{diagnosticResults.niveauGlobal.niveau}</div>
                <div className="print-score-desc">« {diagnosticResults.niveauGlobal.desc} »</div>
              </div>

              <div className="print-kpi-grid">
                <div className="print-kpi-item">
                  <div className="print-kpi-label">Émissions Scope 1 (Combustibles)</div>
                  <div className="print-kpi-val">{diagnosticResults.indicateurs.scope1.toLocaleString('fr-FR')} tCO₂e/an</div>
                  <div className="print-kpi-sub">Combustibles directs déclarés</div>
                </div>
                <div className="print-kpi-item">
                  <div className="print-kpi-label">Émissions Scope 2 (Électricité)</div>
                  <div className="print-kpi-val">{diagnosticResults.indicateurs.scope2.toLocaleString('fr-FR')} tCO₂e/an</div>
                  <div className="print-kpi-sub">Réseau électrique (mix 0,6 kg/kWh)</div>
                </div>
                <div className="print-kpi-item">
                  <div className="print-kpi-label">Facture Énergétique Annuelle</div>
                  <div className="print-kpi-val">{Math.round(diagnosticResults.indicateurs.factureTotale).toLocaleString('fr-FR')} FCFA</div>
                  <div className="print-kpi-sub">Consolidation électricité + combustibles</div>
                </div>
                <div className="print-kpi-item highlight">
                  <div className="print-kpi-label">Gisements d'Économies Estimés</div>
                  <div className="print-kpi-val">
                    {Math.round(diagnosticResults.indicateurs.economiesBas / 1000000).toLocaleString('fr-FR')} à {Math.round(diagnosticResults.indicateurs.economiesHaut / 1000000).toLocaleString('fr-FR')} M FCFA / an
                  </div>
                  <div className="print-kpi-sub">Réduction de facture de {Math.round(diagnosticResults.indicateurs.tauxBas * 100)}% à {Math.round(diagnosticResults.indicateurs.tauxHaut * 100)}%</div>
                </div>
              </div>
            </div>
          </div>

          {/* 3. Évaluation par Dimension Technique */}
          <div className="print-section">
            <h3 className="print-section-title">3. Évaluation Détaillée par Dimension Technique</h3>
            <table className="print-table-dimensions">
              <thead>
                <tr>
                  <th style={{ width: '32%' }}>Dimension / Pôle</th>
                  <th style={{ width: '12%', textAlign: 'center' }}>Score</th>
                  <th style={{ width: '16%', textAlign: 'center' }}>Maturité</th>
                  <th style={{ width: '40%' }}>Préconisation Technique</th>
                </tr>
              </thead>
              <tbody>
                {diagnosticResults.moduleResults.map((mod) => (
                  <tr key={mod.id}>
                    <td><strong>{mod.title}</strong></td>
                    <td style={{ textAlign: 'center' }}><strong>{mod.scorePct}%</strong></td>
                    <td style={{ textAlign: 'center' }}><span className="print-badge-level">{mod.niveau}</span></td>
                    <td>{mod.recommandation}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* 4. Alertes de Conformité & Opportunités Détectées */}
          {diagnosticResults.alerts.length > 0 && (
            <div className="print-section">
              <h3 className="print-section-title">4. Alertes de Conformité & Opportunités Détectées</h3>
              <div className="print-alerts-list">
                {diagnosticResults.alerts.map((alt, i) => (
                  <div key={i} className="print-alert-item">
                    <strong>• {alt.title} :</strong> {alt.message}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 5. Plan d'Action Recommandé : Vos 3 Chantiers Prioritaires */}
          <div className="print-section">
            <h3 className="print-section-title">5. Plan d'Action Recommandé : Vos 3 Chantiers Prioritaires</h3>
            <div className="print-priorities-list">
              {diagnosticResults.priorites.map((p, idx) => (
                <div key={p.id} className="print-priority-item">
                  <div className="print-priority-header">
                    <span className="print-priority-badge">PRIORITÉ N°{idx + 1} ({p.scorePct}%)</span>
                    <strong>{p.title}</strong>
                  </div>
                  <p className="print-priority-desc">{p.recommandation}</p>
                  <div className="print-priority-solution">
                    <em>Accompagnement proposé par SEnergyS Africa :</em> <strong>{p.offreSE}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Pied de page officiel du rapport */}
          <div className="print-footer">
            <div className="print-methodo">
              <strong>Cadre méthodologique & Avertissement :</strong> Estimations calculées selon les déclarations de l'entreprise et les facteurs GIEC 2006. Ce document constitue une fiche de synthèse préliminaire d'aide à la décision. Le rapport technique exhaustif et personnalisé (audit détaillé des 6 axes et plan d'action d'ingénierie certifié) est transmis par SEnergyS Africa après vérification de l'immatriculation légale de l'entreprise (NINEA / RCCM).
            </div>
            <div className="print-footer-brand">
              <strong>SEnergyS Africa (SESA)</strong> — Société d'ingénierie et de conseil en développement durable<br />
              Engagement contractuel sur les résultats • contact@senergysafrica.com • +221 77 483 31 31 • Dakar, Sénégal
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
