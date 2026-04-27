import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import axios from 'axios';
import EventCard from '../components/EventCard';

const CATEGORIES = ['All', 'Technical', 'Cultural', 'Sports', 'Workshop', 'Seminar', 'Other'];

const EventsPage = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);
  const [searchParams, setSearchParams] = useSearchParams();

  const categoryParam = searchParams.get('category') || 'All';
  const searchParam = searchParams.get('search') || '';
  const [search, setSearch] = useState(searchParam);
  const [selectedCategory, setSelectedCategory] = useState(categoryParam);

  const fetchEvents = async (page = 1) => {
    setLoading(true);
    try {
      const params = { page, limit: 12 };
      if (selectedCategory !== 'All') params.category = selectedCategory;
      if (search) params.search = search;
      const { data } = await axios.get('/api/events', { params });
      setEvents(data.events);
      setTotal(data.total);
      setPages(data.pages);
      setCurrentPage(page);
    } catch { setEvents([]); }
    setLoading(false);
  };

  useEffect(() => { fetchEvents(1); }, [selectedCategory]);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchEvents(1);
  };

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    const params = {};
    if (cat !== 'All') params.category = cat;
    if (search) params.search = search;
    setSearchParams(params);
  };

  return (
    <div>
      <div className="page-header">
        <div className="container">
          <h1>🎉 All Events</h1>
          <p>Discover and register for exciting campus events</p>
        </div>
      </div>

      <div className="container" style={{ padding: '2rem 1.5rem' }}>
        {/* Search */}
        <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem', maxWidth: '540px' }}>
          <input
            className="form-control"
            placeholder="🔍  Search events..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ flex: 1 }}
          />
          <button type="submit" className="btn btn-primary">Search</button>
        </form>

        {/* Category Filters */}
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '2rem' }}>
          {CATEGORIES.map(cat => (
            <button key={cat} onClick={() => handleCategoryChange(cat)}
              className="btn btn-sm"
              style={{
                background: selectedCategory === cat ? 'var(--navy)' : 'white',
                color: selectedCategory === cat ? 'var(--gold)' : 'var(--gray-600)',
                border: selectedCategory === cat ? '2px solid var(--navy)' : '2px solid var(--gray-200)',
              }}>
              {cat}
            </button>
          ))}
        </div>

        {/* Results count */}
        {!loading && (
          <p style={{ color: 'var(--gray-600)', marginBottom: '1.5rem', fontSize: '0.9rem' }}>
            Showing <strong>{events.length}</strong> of <strong>{total}</strong> events
            {selectedCategory !== 'All' && ` in ${selectedCategory}`}
          </p>
        )}

        {/* Events Grid */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: '5rem 0' }}>
            <div className="spinner" />
          </div>
        ) : events.length === 0 ? (
          <div className="empty-state">
            <div className="icon">🔍</div>
            <h3>No events found</h3>
            <p>Try a different category or search term</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '1.5rem' }}>
            {events.map(e => <EventCard key={e._id} event={e} />)}
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', gap: '0.5rem', marginTop: '3rem' }}>
            {Array.from({ length: pages }, (_, i) => i + 1).map(p => (
              <button key={p} onClick={() => fetchEvents(p)}
                className="btn btn-sm"
                style={{
                  background: p === currentPage ? 'var(--navy)' : 'white',
                  color: p === currentPage ? 'var(--gold)' : 'var(--gray-600)',
                  border: `2px solid ${p === currentPage ? 'var(--navy)' : 'var(--gray-200)'}`,
                  minWidth: '36px'
                }}>
                {p}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default EventsPage;
