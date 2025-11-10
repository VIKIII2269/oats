import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';

// Generate 1M customer records
const generateCustomers = (count) => {
  const customers = [];
  const firstNames = ['John', 'Jane', 'Mike', 'Sarah', 'David', 'Emma', 'Chris', 'Lisa', 'Tom', 'Anna'];
  const lastNames = ['Doe', 'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez'];
  const domains = ['gmail.com', 'yahoo.com', 'outlook.com', 'company.com'];
  const agents = ['Kartikey Mishra', 'Priya Sharma', 'Rahul Kumar', 'Anita Patel'];
  
  for (let i = 0; i < count; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const name = `${firstName} ${lastName}`;
    const email = `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@${domains[Math.floor(Math.random() * domains.length)]}`;
    const phone = `+91${String(Math.floor(Math.random() * 10000000000)).padStart(10, '0')}`;
    const score = Math.floor(Math.random() * 100);
    const daysAgo = Math.floor(Math.random() * 30);
    const date = new Date();
    date.setDate(date.getDate() - daysAgo);
    
    customers.push({
      id: i + 1,
      name,
      phone,
      email,
      score,
      lastMessageAt: date,
      addedBy: agents[Math.floor(Math.random() * agents.length)],
      avatar: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=FF6B35&color=fff&size=40`
    });
  }
  
  return customers;
};

const App = () => {
  const [allCustomers] = useState(() => generateCustomers(1000000));
  const [filteredCustomers, setFilteredCustomers] = useState(allCustomers);
  const [displayedCustomers, setDisplayedCustomers] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const [showFilters, setShowFilters] = useState(false);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(false);
  
  const searchTimeoutRef = useRef(null);
  const observerRef = useRef(null);
  const loadMoreRef = useRef(null);
  
  const ROWS_PER_PAGE = 30;

  // Debounced search
  const handleSearchChange = (e) => {
    const value = e.target.value;
    setSearchQuery(value);
    
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
    
    searchTimeoutRef.current = setTimeout(() => {
      performSearch(value);
    }, 250);
  };

  // Search function
  const performSearch = useCallback((query) => {
    if (!query.trim()) {
      setFilteredCustomers(allCustomers);
      setPage(0);
      return;
    }
    
    const lowerQuery = query.toLowerCase();
    const results = allCustomers.filter(customer => 
      customer.name.toLowerCase().includes(lowerQuery) ||
      customer.email.toLowerCase().includes(lowerQuery) ||
      customer.phone.includes(lowerQuery)
    );
    
    setFilteredCustomers(results);
    setPage(0);
  }, [allCustomers]);

  // Sorting function
  const sortedCustomers = useMemo(() => {
    if (!sortConfig.key) return filteredCustomers;
    
    const sorted = [...filteredCustomers].sort((a, b) => {
      let aVal = a[sortConfig.key];
      let bVal = b[sortConfig.key];
      
      if (sortConfig.key === 'lastMessageAt') {
        aVal = aVal.getTime();
        bVal = bVal.getTime();
      } else if (typeof aVal === 'string') {
        aVal = aVal.toLowerCase();
        bVal = bVal.toLowerCase();
      }
      
      if (aVal < bVal) return sortConfig.direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortConfig.direction === 'asc' ? 1 : -1;
      return 0;
    });
    
    return sorted;
  }, [filteredCustomers, sortConfig]);

  // Handle sorting
  const handleSort = (key) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
    setPage(0);
  };

  // Load more data
  useEffect(() => {
    const start = 0;
    const end = (page + 1) * ROWS_PER_PAGE;
    setDisplayedCustomers(sortedCustomers.slice(start, end));
  }, [sortedCustomers, page]);

  // Infinite scroll observer
  useEffect(() => {
    if (observerRef.current) observerRef.current.disconnect();
    
    observerRef.current = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && !loading) {
          if ((page + 1) * ROWS_PER_PAGE < sortedCustomers.length) {
            setLoading(true);
            setTimeout(() => {
              setPage(prev => prev + 1);
              setLoading(false);
            }, 100);
          }
        }
      },
      { threshold: 0.1 }
    );
    
    if (loadMoreRef.current) {
      observerRef.current.observe(loadMoreRef.current);
    }
    
    return () => {
      if (observerRef.current) observerRef.current.disconnect();
    };
  }, [loading, page, sortedCustomers.length]);

  // Format date
  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'long', 
      day: 'numeric', 
      year: 'numeric' 
    }) + ', ' + date.toLocaleTimeString('en-US', { 
      hour: 'numeric', 
      minute: '2-digit',
      hour12: true 
    });
  };

  return (
    <div className="app">
      <style>{`
        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        body {
          font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;
          background: #f5f5f5;
        }

        .app {
          min-height: 100vh;
          background: #fff;
        }

        .header {
          background: #fff;
          border-bottom: 1px solid #e5e5e5;
          padding: 20px 32px;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .logo-container {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .logo-icon {
          width: 32px;
          height: 32px;
        }

        .logo-text {
          font-size: 24px;
          font-weight: 600;
          color: #1a1a1a;
        }

        .menu-btn {
          background: #1a1a1a;
          border: none;
          border-radius: 8px;
          width: 44px;
          height: 44px;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-size: 18px;
        }

        .customer-count {
          padding: 16px 32px;
          background: #fff;
          border-bottom: 1px solid #e5e5e5;
          font-size: 14px;
          color: #666;
        }

        .customer-count strong {
          color: #1a1a1a;
          font-weight: 600;
        }

        .customer-count .count-badge {
          color: #00A67E;
          margin-left: 4px;
        }

        .controls {
          padding: 20px 32px;
          display: flex;
          gap: 12px;
          background: #fff;
          border-bottom: 1px solid #e5e5e5;
        }

        .search-container {
          flex: 1;
          position: relative;
        }

        .search-icon {
          position: absolute;
          left: 12px;
          top: 50%;
          transform: translateY(-50%);
          width: 16px;
          height: 16px;
          color: #999;
        }

        .search-input {
          width: 100%;
          padding: 10px 12px 10px 36px;
          border: 1px solid #e5e5e5;
          border-radius: 8px;
          font-size: 14px;
          outline: none;
          transition: border-color 0.2s;
        }

        .search-input:focus {
          border-color: #00A67E;
        }

        .filter-btn {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 10px 16px;
          background: #fff;
          border: 1px solid #e5e5e5;
          border-radius: 8px;
          cursor: pointer;
          font-size: 14px;
          color: #1a1a1a;
          position: relative;
        }

        .filter-icon {
          width: 16px;
          height: 16px;
        }

        .filter-dropdown {
          position: absolute;
          top: 100%;
          left: 0;
          margin-top: 8px;
          background: #fff;
          border: 1px solid #e5e5e5;
          border-radius: 8px;
          box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
          padding: 8px;
          min-width: 200px;
          z-index: 100;
        }

        .filter-option {
          padding: 10px 12px;
          cursor: pointer;
          border-radius: 6px;
          font-size: 14px;
          color: #1a1a1a;
          transition: background 0.2s;
        }

        .filter-option:hover {
          background: #f5f5f5;
        }

        .table-container {
          overflow-x: auto;
          max-height: calc(100vh - 220px);
          overflow-y: auto;
        }

        .table {
          width: 100%;
          border-collapse: collapse;
        }

        .table thead {
          position: sticky;
          top: 0;
          background: #fff;
          z-index: 10;
          border-bottom: 1px solid #e5e5e5;
        }

        .table th {
          padding: 12px 16px;
          text-align: left;
          font-size: 12px;
          font-weight: 600;
          color: #666;
          text-transform: uppercase;
          letter-spacing: 0.5px;
          cursor: pointer;
          user-select: none;
          white-space: nowrap;
        }

        .table th:hover {
          background: #f9f9f9;
        }

        .sort-icon {
          display: inline-block;
          margin-left: 4px;
          font-size: 10px;
          color: #999;
        }

        .table th.sorted {
          color: #00A67E;
        }

        .table tbody tr {
          border-bottom: 1px solid #f5f5f5;
          transition: background 0.2s;
        }

        .table tbody tr:hover {
          background: #fafafa;
        }

        .table td {
          padding: 16px;
          font-size: 14px;
          color: #1a1a1a;
        }

        .checkbox-cell {
          width: 48px;
        }

        .checkbox {
          width: 18px;
          height: 18px;
          cursor: pointer;
        }

        .customer-cell {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          object-fit: cover;
        }

        .customer-info {
          display: flex;
          flex-direction: column;
          gap: 2px;
        }

        .customer-name {
          font-weight: 500;
          color: #1a1a1a;
        }

        .customer-phone {
          font-size: 12px;
          color: #999;
        }

        .added-by {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #666;
        }

        .user-icon {
          width: 14px;
          height: 14px;
        }

        .load-more {
          padding: 20px;
          text-align: center;
          color: #999;
          font-size: 14px;
        }

        .loading {
          text-align: center;
          padding: 20px;
          color: #00A67E;
        }

        .no-results {
          text-align: center;
          padding: 60px 20px;
          color: #999;
        }
      `}</style>

      {/* Header */}
      <div className="header">
        <div className="logo-container">
          {/* 🎨 PLACEHOLDER: Replace with your DoubleTick logo SVG */}
          <svg className="logo-icon" viewBox="0 0 40 40" fill="none">
            <path d="M8 20L16 28L32 12" stroke="#00A67E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M8 20L16 28L32 12" stroke="#00A67E" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" transform="translate(0, 8)"/>
          </svg>
          <span className="logo-text">DoubleTick</span>
        </div>
        <button className="menu-btn">⋯</button>
      </div>

      {/* Customer Count */}
      <div className="customer-count">
        <strong>All Customers</strong>
        <span className="count-badge">{filteredCustomers.length.toLocaleString()}</span>
      </div>

      {/* Search and Filters */}
      <div className="controls">
        <div className="search-container">
          {/* 🎨 PLACEHOLDER: Replace with your test_Search-3.svg */}
          <svg className="search-icon" viewBox="0 0 16 16" fill="none">
            <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5"/>
            <path d="M11 11L14 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
          </svg>
          <input
            type="text"
            className="search-input"
            placeholder="Search Customers"
            value={searchQuery}
            onChange={handleSearchChange}
          />
        </div>
        
        <div style={{ position: 'relative' }}>
          <button className="filter-btn" onClick={() => setShowFilters(!showFilters)}>
            {/* 🎨 PLACEHOLDER: Replace with your test_Filter.svg */}
            <svg className="filter-icon" viewBox="0 0 16 16" fill="none">
              <path d="M2 4h12M4 8h8M6 12h4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round"/>
            </svg>
            Add Filters
          </button>
          
          {showFilters && (
            <div className="filter-dropdown">
              <div className="filter-option">Filter 1</div>
              <div className="filter-option">Filter 2</div>
              <div className="filter-option">Filter 3</div>
              <div className="filter-option">Filter 4</div>
            </div>
          )}
        </div>
      </div>

      {/* Table */}
      <div className="table-container">
        <table className="table">
          <thead>
            <tr>
              <th className="checkbox-cell">
                <input type="checkbox" className="checkbox" />
              </th>
              <th onClick={() => handleSort('name')} className={sortConfig.key === 'name' ? 'sorted' : ''}>
                Customer
                {sortConfig.key === 'name' && (
                  <span className="sort-icon">{sortConfig.direction === 'asc' ? '▲' : '▼'}</span>
                )}
              </th>
              <th onClick={() => handleSort('score')} className={sortConfig.key === 'score' ? 'sorted' : ''}>
                Score
                {sortConfig.key === 'score' && (
                  <span className="sort-icon">{sortConfig.direction === 'asc' ? '▲' : '▼'}</span>
                )}
              </th>
              <th onClick={() => handleSort('email')} className={sortConfig.key === 'email' ? 'sorted' : ''}>
                Email
                {sortConfig.key === 'email' && (
                  <span className="sort-icon">{sortConfig.direction === 'asc' ? '▲' : '▼'}</span>
                )}
              </th>
              <th onClick={() => handleSort('lastMessageAt')} className={sortConfig.key === 'lastMessageAt' ? 'sorted' : ''}>
                Last message sent at
                {sortConfig.key === 'lastMessageAt' && (
                  <span className="sort-icon">{sortConfig.direction === 'asc' ? '▲' : '▼'}</span>
                )}
              </th>
              <th onClick={() => handleSort('addedBy')} className={sortConfig.key === 'addedBy' ? 'sorted' : ''}>
                Added by
                {sortConfig.key === 'addedBy' && (
                  <span className="sort-icon">{sortConfig.direction === 'asc' ? '▲' : '▼'}</span>
                )}
              </th>
            </tr>
          </thead>
          <tbody>
            {displayedCustomers.length === 0 ? (
              <tr>
                <td colSpan="6" className="no-results">
                  No customers found
                </td>
              </tr>
            ) : (
              displayedCustomers.map((customer) => (
                <tr key={customer.id}>
                  <td className="checkbox-cell">
                    <input type="checkbox" className="checkbox" />
                  </td>
                  <td>
                    <div className="customer-cell">
                      <img src={customer.avatar} alt={customer.name} className="avatar" />
                      <div className="customer-info">
                        <div className="customer-name">{customer.name}</div>
                        <div className="customer-phone">{customer.phone}</div>
                      </div>
                    </div>
                  </td>
                  <td>{customer.score}</td>
                  <td>{customer.email}</td>
                  <td>{formatDate(customer.lastMessageAt)}</td>
                  <td>
                    <div className="added-by">
                      {/* 🎨 PLACEHOLDER: Replace with your test_user-3.svg */}
                      <svg className="user-icon" viewBox="0 0 14 14" fill="none">
                        <circle cx="7" cy="4" r="2.5" stroke="currentColor" strokeWidth="1.2"/>
                        <path d="M2 12c0-2.5 2-4 5-4s5 1.5 5 4" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round"/>
                      </svg>
                      {customer.addedBy}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        
        {/* Infinite scroll trigger */}
        <div ref={loadMoreRef} className="load-more">
          {loading && 'Loading more customers...'}
          {!loading && displayedCustomers.length < sortedCustomers.length && 'Scroll for more'}
          {displayedCustomers.length >= sortedCustomers.length && displayedCustomers.length > 0 && 
            `Showing all ${displayedCustomers.length.toLocaleString()} customers`}
        </div>
      </div>
    </div>
  );
};

export default App;