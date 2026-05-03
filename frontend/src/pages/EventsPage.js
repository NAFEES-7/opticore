import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/layout/Navbar';
import EventCard from '../components/common/EventCard';
import { Button, EmptyState, Pagination } from '../components/common/UI';
import api from '../utils/api';
import { CATEGORIES, EVENT_TYPES } from '../utils/helpers';
import styles from './EventsPage.module.css';

export default function EventsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [pagination, setPagination] = useState({ page: 1, pages: 1, total: 0 });

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    eventType: '',
    city: '',
    priceRange: '',
    sort: '-createdAt',
    page: 1,
  });

  const fetchEvents = useCallback(async (f) => {
    setLoading(true);
    try {
      const params = { page: f.page, limit: 12, sort: f.sort };
      if (f.search) params.search = f.search;
      if (f.category) params.category = f.category;
      if (f.eventType) params.eventType = f.eventType;
      if (f.city) params.city = f.city;
      if (f.priceRange === 'free') params.maxFee = 0;
      if (f.priceRange === 'paid') params.minFee = 1;
      if (f.priceRange === 'under500') { params.minFee = 1; params.maxFee = 500; }
      if (f.priceRange === 'above500') params.minFee = 501;

      const res = await api.get('/events', { params });
      setEvents(res.data.data || []);
      setPagination(res.data.pagination || { page: 1, pages: 1, total: 0 });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchEvents(filters); }, [filters, fetchEvents]);

  const updateFilter = (key, val) => setFilters(f => ({ ...f, [key]: val, page: 1 }));

  const clearFilters = () => setFilters({
    search: '', category: '', eventType: '', city: '', priceRange: '', sort: '-createdAt', page: 1,
  });

  const hasActiveFilters = filters.search || filters.category || filters.eventType || filters.city || filters.priceRange;

  const CITIES = ['Chennai', 'Mumbai', 'Delhi', 'Bengaluru', 'Hyderabad', 'Pune', 'Kolkata', 'Trichy', 'Coimbatore'];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <Navbar />

      {/* Page Header */}
      <div style={{ background: 'var(--primary)', padding: '2rem 1.5rem' }}>
        <div className="container">
          <h1 style={{ color: '#fff', fontSize: '28px', marginBottom: '4px' }}>Browse Events</h1>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '14px' }}>
            Discover events from top colleges across India
          </p>
        </div>
      </div>

      <div className="container" style={{ padding: '1.5rem' }}>
        <div className={styles.layout}>
          {/* Sidebar Filters */}
          <aside className={styles.sidebar}>
            <div className={styles.filterBox}>
              <div className={styles.filterHeader}>
                <h3>Filters</h3>
                {hasActiveFilters && (
                  <button className={styles.clearBtn} onClick={clearFilters}>Clear all</button>
                )}
              </div>

              <div className={styles.filterGroup}>
                <label>Search</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', fontSize: 14 }}>🔍</span>
                  <input
                    type="text"
                    placeholder="Event, college, domain..."
                    value={filters.search}
                    onChange={e => updateFilter('search', e.target.value)}
                    style={{ paddingLeft: '32px' }}
                    className={styles.filterInput}
                  />
                </div>
              </div>

              <div className={styles.filterGroup}>
                <label>Category</label>
                <select value={filters.category} onChange={e => updateFilter('category', e.target.value)} className={styles.filterSelect}>
                  <option value="">All Categories</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className={styles.filterGroup}>
                <label>Event Type</label>
                <select value={filters.eventType} onChange={e => updateFilter('eventType', e.target.value)} className={styles.filterSelect}>
                  <option value="">All Types</option>
                  {EVENT_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>

              <div className={styles.filterGroup}>
                <label>City</label>
                <select value={filters.city} onChange={e => updateFilter('city', e.target.value)} className={styles.filterSelect}>
                  <option value="">All Cities</option>
                  {CITIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className={styles.filterGroup}>
                <label>Price</label>
                {[
                  { val: '', label: 'Any Price' },
                  { val: 'free', label: 'Free' },
                  { val: 'paid', label: 'Paid' },
                  { val: 'under500', label: 'Under ₹500' },
                  { val: 'above500', label: '₹500+' },
                ].map(opt => (
                  <label key={opt.val} className={styles.radioLabel}>
                    <input
                      type="radio"
                      name="priceRange"
                      value={opt.val}
                      checked={filters.priceRange === opt.val}
                      onChange={e => updateFilter('priceRange', e.target.value)}
                    />
                    {opt.label}
                  </label>
                ))}
              </div>

              <div className={styles.filterGroup}>
                <label>Sort By</label>
                <select value={filters.sort} onChange={e => updateFilter('sort', e.target.value)} className={styles.filterSelect}>
                  <option value="-createdAt">Newest First</option>
                  <option value="startDate">Date: Soonest</option>
                  <option value="-totalRegistrations">Most Popular</option>
                  <option value="entryFee">Fee: Low to High</option>
                  <option value="-entryFee">Fee: High to Low</option>
                </select>
              </div>
            </div>
          </aside>

          {/* Events Grid */}
          <main className={styles.main}>
            <div className={styles.resultsHeader}>
              <p style={{ color: 'var(--text2)', fontSize: '14px' }}>
                {loading ? 'Loading...' : `${pagination.total} event(s) found`}
              </p>
            </div>

            {loading ? (
              <div className={styles.grid}>
                {Array(8).fill(0).map((_, i) => (
                  <div key={i} style={{ height: 320, borderRadius: 'var(--radius)', background: 'var(--border)', animation: 'shimmer 1.5s infinite' }} />
                ))}
              </div>
            ) : events.length > 0 ? (
              <>
                <div className={styles.grid}>
                  {events.map(e => <EventCard key={e._id} event={e} />)}
                </div>
                <Pagination
                  page={pagination.page}
                  pages={pagination.pages}
                  onPage={p => setFilters(f => ({ ...f, page: p }))}
                />
              </>
            ) : (
              <EmptyState
                icon="🔍"
                title="No events found"
                description="Try different search terms or clear your filters."
                action={<Button variant="outline" size="sm" onClick={clearFilters}>Clear Filters</Button>}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
