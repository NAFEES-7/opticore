import React from 'react';
import { Link } from 'react-router-dom';
import { formatDate, formatFee, getCategoryColor, getEventTypeColor, getPosterGradient, truncate } from '../../utils/helpers';
import styles from './EventCard.module.css';

export default function EventCard({ event, compact = false }) {
  if (!event) return null;
  const catColor = getCategoryColor(event.category);
  const typeColor = getEventTypeColor(event.eventType);
  const gradient = getPosterGradient(event._id || event.id || '');

  return (
    <Link to={`/events/${event._id || event.id}`} className={styles.card}>
      {/* Poster */}
      <div className={styles.poster} style={{ background: gradient }}>
        {event.posterUrl ? (
          <img src={event.posterUrl} alt={event.eventName} className={styles.posterImg} />
        ) : (
          <div className={styles.posterIcon}>🎪</div>
        )}
        <div className={styles.posterBadge} style={{ background: typeColor.bg, color: typeColor.text }}>
          {event.eventType}
        </div>
        {event.isFeatured && (
          <div className={styles.featuredBadge}>⭐ Featured</div>
        )}
      </div>

      {/* Info */}
      <div className={styles.info}>
        <div className={styles.name}>{event.eventName}</div>
        <div className={styles.college}>
          <span>🏫</span> {event.collegeName}
        </div>

        {!compact && (
          <div className={styles.meta}>
            <div className={styles.metaItem}>
              <span>📅</span> {formatDate(event.startDate)}
            </div>
            <div className={styles.metaItem}>
              <span>📍</span> {event.location?.city || 'TBD'}
            </div>
            <div className={styles.metaItem}>
              <span>👥</span> Team: {event.teamSize?.min === event.teamSize?.max
                ? event.teamSize?.max
                : `${event.teamSize?.min}–${event.teamSize?.max}`}
            </div>
          </div>
        )}

        <div className={styles.footer}>
          <span className={styles.fee} style={{ color: event.entryFee === 0 ? '#16a34a' : '#7c3aed' }}>
            {formatFee(event.entryFee)}
          </span>
          <span className={styles.catBadge} style={{ background: catColor.bg, color: catColor.text }}>
            {event.category}
          </span>
        </div>

        {event.totalRegistrations > 0 && (
          <div className={styles.regCount}>
            {event.totalRegistrations} registered
          </div>
        )}
      </div>
    </Link>
  );
}
