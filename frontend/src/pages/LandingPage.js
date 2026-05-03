import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import EventCard from '../components/common/EventCard';
import api from '../utils/api';
import styles from './LandingPage.module.css';

export default function LandingPage() {
  const [search, setSearch] = useState('');
  const [featuredEvents, setFeaturedEvents] = useState([]);
  const [stats, setStats] = useState({ events: 0, colleges: 0, registrations: 0 });
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/events/featured').then(r => setFeaturedEvents(r.data.data || [])).catch(() => {});
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/events?search=${encodeURIComponent(search)}`);
  };

  const DOMAINS = ['Technology', 'Hackathon', 'Cultural', 'Data Science', 'Coding', 'Design', 'Robotics'];

  return (
    <div className={styles.page}>
      <Navbar />

      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroContent}>
          <div className={styles.heroPill}>🚀 India's Premier College Events Platform</div>
          <h1 className={styles.heroTitle}>
            Discover Events That<br />
            <span className={styles.heroAccent}>Shape Your Career</span>
          </h1>
          <p className={styles.heroSub}>
            Find hackathons, tech fests, competitions, and workshops from top colleges across India — all in one place.
          </p>

          <form className={styles.searchForm} onSubmit={handleSearch}>
            <div className={styles.searchBar}>
              <span className={styles.searchIcon}>🔍</span>
              <input
                type="text"
                placeholder="Search events, colleges, domains..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className={styles.searchInput}
              />
              <button type="submit" className={styles.searchBtn}>Search</button>
            </div>
          </form>

          <div className={styles.domainChips}>
            {DOMAINS.map(d => (
              <Link key={d} to={`/events?category=${encodeURIComponent(d)}`} className={styles.chip}>{d}</Link>
            ))}
          </div>
        </div>

        {/* Floating cards decoration */}
        <div className={styles.heroDecor}>
          <div className={styles.floatCard} style={{ top: '15%', right: '8%', animationDelay: '0s' }}>🏆 ₹2L Prize Pool</div>
          <div className={styles.floatCard} style={{ top: '45%', right: '3%', animationDelay: '0.5s' }}>💻 Hackathon</div>
          <div className={styles.floatCard} style={{ top: '70%', right: '12%', animationDelay: '1s' }}>🎓 IIT Madras</div>
        </div>
      </section>

      {/* Stats */}
      <section className={styles.statsBar}>
        <div className={styles.statItem}><strong>500+</strong> Events Listed</div>
        <div className={styles.statDivider} />
        <div className={styles.statItem}><strong>120+</strong> Partner Colleges</div>
        <div className={styles.statDivider} />
        <div className={styles.statItem}><strong>50K+</strong> Registrations</div>
        <div className={styles.statDivider} />
        <div className={styles.statItem}><strong>₹1Cr+</strong> Prize Money</div>
      </section>

      {/* Featured Events */}
      <section className={styles.section}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <div>
              <h2 className={styles.sectionTitle}>Upcoming Events</h2>
              <p style={{ color: 'var(--text2)', fontSize: '14px' }}>Don't miss these upcoming opportunities</p>
            </div>
            <Link to="/events" className={styles.viewAll}>View all events →</Link>
          </div>
          {featuredEvents.length > 0 ? (
            <div className={styles.eventsGrid}>
              {featuredEvents.slice(0, 8).map(e => <EventCard key={e._id} event={e} />)}
            </div>
          ) : (
            <div className={styles.eventsGrid}>
              {[1,2,3,4].map(i => <div key={i} className={styles.skeletonCard} />)}
            </div>
          )}
        </div>
      </section>

      {/* How It Works */}
      <section className={styles.howSection}>
        <div className="container">
          <h2 className={styles.sectionTitle} style={{ textAlign: 'center', marginBottom: '2rem' }}>How OptiCore Works</h2>
          <div className={styles.howGrid}>
            {[
              { icon: '🔍', title: 'Discover Events', desc: 'Browse hundreds of events from top colleges filtered by category, date, location, and more.' },
              { icon: '📝', title: 'Register Easily', desc: 'Fill in your team details and register in under 2 minutes. No complex processes.' },
              { icon: '💳', title: 'Secure Payment', desc: 'Pay securely via Razorpay. Get instant confirmation and email receipt.' },
              { icon: '🏆', title: 'Compete & Win', desc: 'Participate, showcase your skills, and win prizes from top college events.' },
            ].map((item, i) => (
              <div key={i} className={styles.howCard}>
                <div className={styles.howIcon}>{item.icon}</div>
                <h3>{item.title}</h3>
                <p>{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* For Colleges */}
      <section className={styles.collegeSection}>
        <div className="container">
          <div className={styles.collegeCTA}>
            <div>
              <h2>Are you a College?</h2>
              <p>Publish your events, manage registrations, and reach thousands of students nationwide.</p>
              <div style={{ display: 'flex', gap: '12px', marginTop: '1.25rem', flexWrap: 'wrap' }}>
                <Link to="/college/register" className={styles.ctaBtn}>Register Your College →</Link>
                <Link to="/college/login" className={styles.ctaBtnOutline}>Already registered? Login</Link>
              </div>
            </div>
            <div className={styles.collegeBenefits}>
              {['📊 Dashboard Analytics', '👥 Registration Management', '📧 Email Notifications', '💰 Razorpay Integration', '🖼️ Event Poster Upload', '📱 Mobile Responsive'].map(b => (
                <div key={b} className={styles.benefit}>{b}</div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className={styles.footer}>
        <div className="container">
          <div className={styles.footerGrid}>
            <div>
              <div className={styles.footerBrand}>Opti<span>Core</span></div>
              <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '14px', marginTop: '8px', maxWidth: '260px' }}>
                India's premier platform bridging colleges and students for discovering and participating in college events.
              </p>
            </div>
            <div>
              <h4 style={{ color: '#fff', marginBottom: '12px' }}>Quick Links</h4>
              {['Events', 'Student Login', 'College Login', 'Register College'].map(l => (
                <div key={l} style={{ marginBottom: '8px' }}>
                  <Link to={l === 'Events' ? '/events' : `/${l.toLowerCase().replace(' ', '/')}`} style={{ color: 'rgba(255,255,255,0.6)', fontSize: '14px' }}>{l}</Link>
                </div>
              ))}
            </div>
            <div>
              <h4 style={{ color: '#fff', marginBottom: '12px' }}>Contact</h4>
              <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '14px' }}>support@opticore.in</p>
              <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '14px', marginTop: '6px' }}>+91 98765 43210</p>
            </div>
          </div>
          <div className={styles.footerBottom}>
            <p>© {new Date().getFullYear()} OptiCore. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
