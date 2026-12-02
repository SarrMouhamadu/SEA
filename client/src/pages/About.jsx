import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import PartnerCarousel from '../components/PartnerCarousel';
import {
  ShieldCheck,
  Target,
  Eye,
  Award,
  CheckCircle,
  Search,
  FileCheck2,
  Cpu,
  Handshake,
  ArrowRight,
  Zap,
  TrendingUp,
  Flame,
  GraduationCap,
  Briefcase,
  Smartphone,
  Building2,
  Volume2,
  VolumeX
} from 'lucide-react';
import { playMicroClick, playSoftConfirm } from '../utils/soundEffects';

const internalExpertises = [
  {
    title: "Énergie Durable",
    desc: "Audits énergétiques instrumentés, conception et intégration de systèmes solaires et EnR, décarbonation.",
    icon: Zap
  },
  {
    title: "Production Propre",
    desc: "Optimisation de la combustion industrielle, utilités thermiques (vapeur, froid), mise à niveau environnementale et énergétique.",
    icon: Flame
  },
  {
    title: "Finance Climat",
    desc: "Mobilisation des fonds climat, taxonomies vertes, mécanismes MRV et structuration de projets éligibles.",
    icon: TrendingUp
  },
  {
    title: "Formation & Innovation",
    desc: "Outils digitaux e-audit, e-learning, digitalisation ISO 50001 et cycles de formation certifiants.",
    icon: GraduationCap
  }
];

export default function About() {
  const [company, setCompany] = useState(null);
  const [soundEnabled, setSoundEnabled] = useState(false);

  useEffect(() => {
    fetch('/api/company')
      .then(res => res.json())
      .then(json => setCompany(json.data || {}))
      .catch(() => {});
  }, []);

  // Motion Reveal Observer natif
  useEffect(() => {
    if (typeof window === 'undefined' || !('IntersectionObserver' in window)) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
    );

    const targets = document.querySelectorAll('.motion-reveal');
    targets.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const toggleSound = () => {
    const nextState = !soundEnabled;
    setSoundEnabled(nextState);
    if (nextState) {
      playSoftConfirm(true);
    }
  };

  const approachSteps = [
    {
      num: '01',
      title: 'En Amont : Étude & Diagnostic',
      desc: 'Études d\'opportunité, audits énergétiques détaillés et diagnostic stratégique pour identifier les potentiels concrets de réduction de coûts et de carbone.',
      icon: Search,
    },
    {
      num: '02',
      title: 'Au Cœur : Ingénierie & Financement',
      desc: 'Dimensionnement technique précis (EnR, efficacité thermique, utilités), études technico-économiques et structuration des dossiers de financement vert.',
      icon: FileCheck2,
    },
    {
      num: '03',
      title: 'En Aval : Mise en Œuvre & Suivi',
      desc: 'Déploiement d\'équipements, digitalisation des SME, engagement contractuel sur les résultats et télémesure des gains dans la durée.',
      icon: Cpu,
    },
  ];

  return (
    <div className="about-page section">
      <div className="container">
        {/* En-tête avec Contrôle Audio discret */}
        <div className="section-title-wrapper motion-reveal">
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '12px', marginBottom: '12px' }}>
            <span className="badge">À Propos de SEnergys Africa</span>
            <button
              onClick={toggleSound}
              className={`sound-toggle-btn ${soundEnabled ? 'sound-on' : ''}`}
              title={soundEnabled ? 'Désactiver les micro-sons' : 'Activer les micro-sons interactifs (silencieux par défaut)'}
              aria-label="Contrôle audio"
            >
              {soundEnabled ? <Volume2 size={13} /> : <VolumeX size={13} />}
              <span>{soundEnabled ? 'Son activé' : 'Expérience sonore'}</span>
            </button>
          </div>
          <h1 className="section-title">L'Ingénierie durable au cœur du développement africain</h1>
          <p className="section-subtitle">
            Fondée en 2015, SEnergyS Africa (SESA) est une société d'ingénierie et de conseil en développement durable, engagée contractuellement sur les résultats.
          </p>
        </div>

        {/* 1. Histoire & Présentation officielle */}
        <div id="qui-sommes-nous" className="grid-2 motion-reveal" style={{ marginBottom: '80px', alignItems: 'center' }}>
          <div>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', padding: '6px 14px', borderRadius: 'var(--radius-full)', background: 'rgba(232, 113, 43, 0.1)', color: 'var(--color-orange)', fontSize: '12px', fontWeight: 700, textTransform: 'uppercase', marginBottom: '14px' }}>
              Depuis 2015 au service de l'Afrique
            </div>
            <h2 style={{ fontSize: '1.9rem', marginBottom: '20px', color: 'var(--theme-text)' }}>
              Qui sommes-nous ?
            </h2>
            <p style={{ marginBottom: '16px', color: 'var(--theme-text-muted)', lineHeight: '1.7' }}>
              Fondée en 2015, <strong>SEnergyS Africa (SESA)</strong> est une société d'ingénierie et de conseil en développement durable, spécialisée dans la transition énergétique, l'efficacité énergétique, la finance climatique et la production propre.
            </p>
            <p style={{ marginBottom: '16px', color: 'var(--theme-text-muted)', lineHeight: '1.7' }}>
              SEnergyS Africa intervient <strong>exclusivement sur des projets de développement durable</strong>, depuis l'amont (étude d'opportunité, diagnostic) jusqu'à l'aval (mise en œuvre, suivi-évaluation). Notre cabinet accompagne aussi bien les institutions publiques, les organisations internationales, les industries que les PME-PMI dans la concrétisation de leurs objectifs énergétiques et climatiques.
            </p>
            <p style={{ color: 'var(--theme-text-muted)', lineHeight: '1.7', marginBottom: '24px' }}>
              Nous avons fait le choix d'un <strong>modèle d'intervention basé sur l'engagement contractuel sur les résultats</strong>, le partenariat de long terme avec nos clients et l'innovation à travers des outils digitaux propriétaires (e-audit, e-learning, digitalisation des Systèmes de Management de l'Énergie).
            </p>
            <Link
              to="/contact"
              className="btn btn-primary btn-sm"
              onMouseEnter={() => playMicroClick(soundEnabled)}
              onClick={() => playSoftConfirm(soundEnabled)}
            >
              Prendre contact avec notre équipe <ArrowRight size={14} />
            </Link>
          </div>

          <div className="card card-interactive" style={{ background: 'var(--theme-surface-alt)', borderColor: 'var(--theme-border)' }}>
            <h3 style={{ marginBottom: '20px', color: 'var(--color-orange)' }}>Notre Modèle d'Intervention</h3>
            <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '16px', padding: 0 }}>
              <li style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <CheckCircle size={20} color="var(--color-orange)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span style={{ color: 'var(--theme-text)' }}>
                  <strong>Engagement Contractuel sur les Résultats :</strong> Nous nous engageons fermement sur les performances énergétiques et financières mesurées.
                </span>
              </li>
              <li style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <CheckCircle size={20} color="var(--color-orange)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span style={{ color: 'var(--theme-text)' }}>
                  <strong>Partenariat de Long Terme :</strong> Une relation pérenne avec nos clients pour garantir la durabilité des économies d'énergie réalisées.
                </span>
              </li>
              <li style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <CheckCircle size={20} color="var(--color-orange)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span style={{ color: 'var(--theme-text)' }}>
                  <strong>Outils Digitaux Propriétaires :</strong> E-audit sur tablette, plateforme e-learning certifiante et digitalisation du SME (ISO 50001).
                </span>
              </li>
              <li style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                <CheckCircle size={20} color="var(--color-orange)" style={{ flexShrink: 0, marginTop: '2px' }} />
                <span style={{ color: 'var(--theme-text)' }}>
                  <strong>Couverture Complète :</strong> De l'amont (opportunité, audit) à l'aval (mise en œuvre, maintenance et suivi-évaluation).
                </span>
              </li>
            </ul>
          </div>
        </div>

        {/* 2. Les 4 Domaines d'Expertise */}
        <div style={{ marginBottom: '80px' }}>
          <div className="motion-reveal" style={{ textAlign: 'center', marginBottom: '40px' }}>
            <span className="badge">Savoir-faire d'Excellence</span>
            <h2 style={{ fontSize: '2rem', marginTop: '12px', color: 'var(--theme-text)' }}>
              Nos 4 Domaines d'Expertise
            </h2>
            <p style={{ color: 'var(--theme-text-muted)', maxWidth: '640px', margin: '8px auto 0' }}>
              Une équipe d'ingénieurs et d'experts chevronnés couvrant l'ensemble de la chaîne de valeur de la performance durable.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '24px' }}>
            {internalExpertises.map((exp, idx) => {
              const IconComp = exp.icon;
              return (
                <div
                  key={idx}
                  className={`card card-interactive motion-reveal stagger-${idx + 1}`}
                  onMouseEnter={() => playMicroClick(soundEnabled)}
                  style={{ display: 'flex', flexDirection: 'column' }}
                >
                  <div className="card-icon-wrapper" style={{
                    width: '50px',
                    height: '50px',
                    borderRadius: '12px',
                    background: 'rgba(232, 113, 43, 0.12)',
                    color: 'var(--color-orange)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '16px'
                  }}>
                    <IconComp size={26} />
                  </div>
                  <h3 style={{ fontSize: '1.25rem', color: 'var(--theme-text)', marginBottom: '10px' }}>
                    {exp.title}
                  </h3>
                  <p style={{ color: 'var(--theme-text-muted)', fontSize: '14.5px', lineHeight: '1.6', margin: 0 }}>
                    {exp.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* 3. Notre Approche en 3 étapes (Avec signature visuelle de flux énergétique) */}
        <div id="approche" style={{ marginBottom: '80px' }}>
          <div className="motion-reveal" style={{ textAlign: 'center', marginBottom: '32px' }}>
            <span className="badge">De l'Amont à l'Aval</span>
            <h2 style={{ fontSize: '2rem', marginTop: '12px', color: 'var(--theme-text)' }}>
              Notre Approche (Amont → Aval)
            </h2>
            <p style={{ color: 'var(--theme-text-muted)', maxWidth: '640px', margin: '8px auto 0' }}>
              Une chaîne d'intervention complète et intégrée assurant un continuum d'excellence technique.
            </p>
          </div>

          {/* Ligne de flux énergétique animée */}
          <div className="approach-flow-bar motion-reveal">
            <div className="approach-flow-node">
              <span className="node-dot"></span>
              <span>01. Étude & Diagnostic</span>
            </div>
            <div className="approach-flow-connector"></div>
            <div className="approach-flow-node">
              <span className="node-dot"></span>
              <span>02. Ingénierie & Financement</span>
            </div>
            <div className="approach-flow-connector"></div>
            <div className="approach-flow-node">
              <span className="node-dot"></span>
              <span>03. Mise en Œuvre & Suivi</span>
            </div>
          </div>

          <div className="grid-3">
            {approachSteps.map((step, idx) => {
              const IconComp = step.icon;
              return (
                <div
                  key={step.num}
                  className={`card card-interactive motion-reveal stagger-${idx + 1}`}
                  onMouseEnter={() => playMicroClick(soundEnabled)}
                  style={{ position: 'relative' }}
                >
                  <span className="step-number-watermark" style={{
                    position: 'absolute',
                    top: '20px',
                    right: '24px',
                    fontFamily: 'var(--font-display)',
                    fontSize: '38px',
                    color: 'var(--color-orange)',
                    opacity: 0.25,
                    fontWeight: 700
                  }}>
                    {step.num}
                  </span>
                  <div className="card-icon-wrapper" style={{
                    width: '48px',
                    height: '48px',
                    borderRadius: '12px',
                    background: 'rgba(232, 113, 43, 0.12)',
                    color: 'var(--color-orange)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    marginBottom: '18px'
                  }}>
                    <IconComp size={24} />
                  </div>
                  <h3 style={{ fontSize: '1.3rem', color: 'var(--theme-text)', marginBottom: '12px' }}>
                    {step.title}
                  </h3>
                  <p style={{ color: 'var(--theme-text-muted)', lineHeight: '1.6', fontSize: '14.5px' }}>
                    {step.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* 4. Vision, Mission & Valeurs */}
        <div id="vision" className="grid-3 motion-reveal" style={{ marginBottom: '80px' }}>
          <div
            className="card card-interactive"
            onMouseEnter={() => playMicroClick(soundEnabled)}
          >
            <div className="card-icon-wrapper" style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(232, 113, 43, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              <Target size={28} color="var(--color-orange)" />
            </div>
            <h3 style={{ color: 'var(--theme-text)' }}>Notre Mission</h3>
            <p style={{ color: 'var(--theme-text-muted)', marginTop: '12px', lineHeight: '1.6' }}>
              Accompagner les institutions publiques, organisations internationales, industries et PME-PMI vers la concrétisation mesurable de leurs objectifs énergétiques et climatiques.
            </p>
          </div>

          <div
            className="card card-interactive"
            onMouseEnter={() => playMicroClick(soundEnabled)}
          >
            <div className="card-icon-wrapper" style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(63, 122, 90, 0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              <Eye size={28} color="var(--color-green-mid)" />
            </div>
            <h3 style={{ color: 'var(--theme-text)' }}>Notre Vision</h3>
            <p style={{ color: 'var(--theme-text-muted)', marginTop: '12px', lineHeight: '1.6' }}>
              Être le partenaire de référence sur toute l'Afrique pour l'ingénierie durable, la transition énergétique et les solutions industrielles propres de haute performance.
            </p>
          </div>

          <div
            className="card card-interactive"
            onMouseEnter={() => playMicroClick(soundEnabled)}
          >
            <div className="card-icon-wrapper" style={{ width: '48px', height: '48px', borderRadius: '12px', background: 'rgba(242, 200, 139, 0.15)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '16px' }}>
              <Award size={28} color="var(--color-gold)" />
            </div>
            <h3 style={{ color: 'var(--theme-text)' }}>Nos Valeurs</h3>
            <p style={{ color: 'var(--theme-text-muted)', marginTop: '12px', lineHeight: '1.6' }}>
              Engagement contractuel sur les résultats, Partenariat durable de long terme, Innovation digitale (e-audit, e-learning) et Intégrité.
            </p>
          </div>
        </div>

        {/* 5. Notre Équipe */}
        <div id="equipe" className="team-section motion-reveal" style={{ scrollMarginTop: '100px' }}>
          <div style={{ textAlign: 'center', marginBottom: '8px' }}>
            <span className="badge">L'humain au cœur de la performance</span>
            <h2 style={{ fontSize: '2rem', marginTop: '12px', color: 'var(--theme-text)' }}>
              Notre Équipe
            </h2>
            <p style={{ color: 'var(--theme-text-muted)', maxWidth: '600px', margin: '8px auto 0' }}>
              Des ingénieurs et experts certifiés, engagés dans la transition énergétique et le développement durable de l'Afrique.
            </p>
          </div>

          <div className="team-grid">
            {[
              { name: 'Abdoulaye SECK',           role: 'Fondateur',         speciality: 'Spécialiste Énergie & Finance Durable' },
              { name: 'Assane SECK',               role: 'Expert',            speciality: 'Industrie & Gestion du Changement' },
              { name: 'Mouhamadou Chamsdine DIA',  role: 'Expert',            speciality: 'Management de l\'Environnement' },
              { name: 'Khadidiatou Sy NDOUR',      role: 'Responsable',       speciality: 'Marketing & Communication' },
              { name: 'Adama CAMARA',              role: 'Portfolio Officer', speciality: 'Développement Durable' },
              { name: 'Fatou Mbaye BOIRO',         role: 'Experte',           speciality: 'Déchets & Économie Circulaire' },
              { name: 'Fatimata Dione FALL',       role: 'Experte',           speciality: 'Énergie Durable' },
            ].map((member, idx) => (
              <div key={idx} className="team-card">
                <div className={`team-photo p${idx}`} role="img" aria-label={`Photo de ${member.name}`} />
                <div className="team-info">
                  <span className="team-name">{member.name}</span>
                  <span className="team-role">{member.role}</span>
                  <span className="team-speciality">{member.speciality}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 6. Partenaires & Clients (Distinction claire) */}
        <div id="partenaires" style={{ scrollMarginTop: '100px' }}>
          {/* Bloc 6.A : Partenaires Techniques & Institutionnels */}
          <div className="card card-interactive motion-reveal" style={{ background: 'var(--theme-surface-alt)', borderColor: 'var(--theme-border)', padding: '40px', marginBottom: '32px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <Handshake size={24} color="var(--color-orange)" />
              <span style={{ fontWeight: 700, color: 'var(--color-orange)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '13px' }}>
                Partenaires Techniques, Institutionnels & Académiques
              </span>
            </div>
            <h3 style={{ fontSize: '1.6rem', color: 'var(--theme-text)', marginBottom: '14px' }}>
              Nos Partenaires de Coopération & d'Expertise
            </h3>
            <p style={{ color: 'var(--theme-text-muted)', lineHeight: '1.6', marginBottom: '24px', maxWidth: '720px' }}>
              SEnergyS Africa s'appuie sur des alliances stratégiques avec des partenaires spécialisés pour concevoir et déployer des solutions de haut niveau sur toute l'Afrique. Nous collaborons étroitement avec les institutions publiques, les universités et les centres de recherche, ainsi que les bailleurs internationaux de référence (GIZ, AFD, GCF).
            </p>

            {/* Rôles spécifiques des partenaires clés */}
            <div className="grid-3" style={{ gap: '16px', marginBottom: '28px' }}>
              <div className="card" style={{ padding: '20px', background: 'var(--theme-surface)', border: '1px solid var(--theme-border)' }}>
                <span className="badge" style={{ background: 'rgba(18, 59, 46, 0.1)', color: 'var(--color-dark-green)', marginBottom: '8px' }}>Industrialisation</span>
                <h4 style={{ margin: '4px 0 6px', fontSize: '1.1rem', color: 'var(--theme-text)' }}>APROSI</h4>
                <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--theme-text-muted)', lineHeight: '1.5' }}>
                  Partenaire clé intervenant sur l'<strong>industrialisation</strong>, l'aménagement des plateformes industrielles durables et les éco-parcs.
                </p>
              </div>

              <div className="card" style={{ padding: '20px', background: 'var(--theme-surface)', border: '1px solid var(--theme-border)' }}>
                <span className="badge" style={{ background: 'rgba(232, 113, 43, 0.1)', color: 'var(--color-orange)', marginBottom: '8px' }}>Maintenance</span>
                <h4 style={{ margin: '4px 0 6px', fontSize: '1.1rem', color: 'var(--theme-text)' }}>HOUDATECH</h4>
                <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--theme-text-muted)', lineHeight: '1.5' }}>
                  Partenaire spécialisé intervenant en <strong>maintenance</strong> industrielle, utilités thermiques et optimisation de la combustion.
                </p>
              </div>

              <div className="card" style={{ padding: '20px', background: 'var(--theme-surface)', border: '1px solid var(--theme-border)' }}>
                <span className="badge" style={{ background: 'rgba(242, 200, 139, 0.2)', color: '#8a5e1e', marginBottom: '8px' }}>Entrepreneuriat</span>
                <h4 style={{ margin: '4px 0 6px', fontSize: '1.1rem', color: 'var(--theme-text)' }}>RDE</h4>
                <p style={{ margin: 0, fontSize: '13.5px', color: 'var(--theme-text-muted)', lineHeight: '1.5' }}>
                  Partenaire d'accompagnement intervenant en <strong>entrepreneuriat</strong>, incubation et structuration de projets d'entreprises.
                </p>
              </div>
            </div>

            <Link
              to="/contact"
              className="btn btn-secondary btn-sm"
              onMouseEnter={() => playMicroClick(soundEnabled)}
              onClick={() => playSoftConfirm(soundEnabled)}
            >
              Initier un partenariat stratégique <ArrowRight size={14} />
            </Link>
          </div>

          {/* Bloc 6.B : Clients & Références Industrielles */}
          <div className="card card-interactive motion-reveal" style={{ background: 'var(--theme-surface-alt)', borderColor: 'var(--theme-border)', padding: '40px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <Building2 size={24} color="var(--color-green-mid)" />
              <span style={{ fontWeight: 700, color: 'var(--color-green-mid)', textTransform: 'uppercase', letterSpacing: '1px', fontSize: '13px' }}>
                Clients & Références Industrielles
              </span>
            </div>
            <h3 style={{ fontSize: '1.6rem', color: 'var(--theme-text)', marginBottom: '14px' }}>
              Ils Nous Font Confiance Pour Leurs Projets
            </h3>
            <p style={{ color: 'var(--theme-text-muted)', lineHeight: '1.6', marginBottom: '20px', maxWidth: '720px' }}>
              Grandes entreprises manufacturières, cimenteries (SOCOCIM), leaders du secteur agroalimentaire (notamment SUNU et NMA Sanders), compagnies minières (GCO), institutions financières et collectivités publiques (Villes de Dakar et de Pikine) font appel à SEnergyS Africa pour leurs audits certifiés ISO 50001, leurs investissements solaires et leur transition bas-carbone.
            </p>

            <div style={{ marginTop: '30px', paddingTop: '24px', borderTop: '1px solid var(--theme-border)' }}>
              <PartnerCarousel />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
