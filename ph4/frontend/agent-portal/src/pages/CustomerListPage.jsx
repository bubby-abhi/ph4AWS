import { useState, useEffect } from 'react';
import { customerAPI } from '../services/api';

export default function CustomerListPage({ onSelect }) {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const r = await customerAPI.list({ page, limit: 10, search: search || undefined });
      setCustomers(r.data.data.customers);
      setPagination(r.data.data.pagination);
    } catch {} finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [page]);

  const handleSearch = (e) => { e.preventDefault(); setPage(1); load(); };

  return (
    <div>
      <form onSubmit={handleSearch} className="search-bar">
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search customers by name..." />
        <button type="submit">Search</button>
      </form>

      {loading ? <div className="loader">Loading...</div> : (
        <>
          <table className="data-table">
            <thead><tr><th>ID</th><th>Name</th><th>Email</th><th>City</th><th></th></tr></thead>
            <tbody>
              {customers.map(c => (
                <tr key={c.customerId}>
                  <td><code>{c.customerId}</code></td>
                  <td><strong>{c.firstname} {c.lastname}</strong></td>
                  <td>{c.email}</td>
                  <td>{c.address?.city}</td>
                  <td><button className="btn-sm" onClick={() => onSelect(c.customerId)}>View</button></td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="pagination">
            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}>Prev</button>
            <span>Page {pagination.page} of {pagination.totalPages || 1}</span>
            <button disabled={page >= (pagination.totalPages || 1)} onClick={() => setPage(p => p + 1)}>Next</button>
          </div>
        </>
      )}
    </div>
  );
}
