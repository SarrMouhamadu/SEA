import React, { useState, useMemo } from 'react';
import { Pause, Play } from 'lucide-react';
import { partnersList } from '../data/partnersData';

function MarqueeRow({ items, direction }) {
  const trackClass =
    direction === 'left'
      ? 'partner-marquee-track partner-marquee-track-left'
      : 'partner-marquee-track partner-marquee-track-right';

  const renderCards = (prefix) =>
    items.map((partner) => (
      <div key={`${prefix}-${partner.id}`} className="partner-card">
        <div className="partner-card-logo-box">
          <img
            src={partner.logo}
            alt={`Logo ${partner.name}`}
            className="partner-card-img"
            loading="lazy"
            decoding="async"
          />
        </div>

        <div className="partner-card-info">
          <span className="partner-card-category">{partner.category}</span>
          <h4 className="partner-card-name" title={partner.name}>
            {partner.name}
          </h4>
        </div>
      </div>
    ));

  return (
    <div className="partner-marquee-viewport">
      <div className={trackClass}>
        <div className="partner-marquee-group">{renderCards('primary')}</div>
        <div className="partner-marquee-group" aria-hidden="true">
          {renderCards('clone')}
        </div>
      </div>
    </div>
  );
}

export default function PartnerCarousel() {
  const [isPaused, setIsPaused] = useState(false);

  // Répartition équilibrée en deux bandes défilant en sens opposé (gauche / droite)
  const { leftRow, rightRow } = useMemo(() => {
    const rowLeft = [];
    const rowRight = [];
    partnersList.forEach((partner, index) => {
      if (index % 2 === 0) {
        rowLeft.push(partner);
      } else {
        rowRight.push(partner);
      }
    });
    return { leftRow: rowLeft, rightRow: rowRight };
  }, []);

  return (
    <div className={`partner-carousel-wrapper${isPaused ? ' is-paused' : ''}`}>
      {/* En-tête et contrôle d'accessibilité (Pause / Lecture) */}
      <div className="partner-carousel-controls">
        <span className="partner-count-badge">
          Écosystème Entreprises, Institutions & Partenaires
        </span>

        <div className="carousel-nav-btns">
          <button
            type="button"
            className="carousel-play-btn"
            onClick={() => setIsPaused((prev) => !prev)}
            aria-label={isPaused ? 'Reprendre le défilement des logos' : 'Mettre en pause le défilement des logos'}
            title={isPaused ? 'Reprendre le défilement' : 'Mettre en pause'}
          >
            {isPaused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        </div>
      </div>

      {/* Double bande défilante opposée (ligne 1 vers la gauche, ligne 2 vers la droite) */}
      <div className="partner-marquee-bands">
        <MarqueeRow items={leftRow} direction="left" />
        <MarqueeRow items={rightRow} direction="right" />
      </div>
    </div>
  );
}
