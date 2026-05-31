import { useState } from 'react';
import CustomerListPage from './pages/CustomerListPage';
import CustomerDetailPage from './pages/CustomerDetailPage';

export default function App() {
  const [selectedId, setSelectedId] = useState(null);

  return (
    <div className="agent-app">
      <nav className="agent-nav">
        <div className="agent-brand" onClick={() => setSelectedId(null)} style={{cursor:'pointer'}}>
          <span className="brand-mark">&#9670;</span> LakesideMutual <span className="brand-tag">Agent Portal</span>
        </div>
        <div className="agent-nav-right">
          <span className="agent-user">Agent Smith</span>
        </div>
      </nav>
      <main className="agent-main">
        <div className="agent-container">
          {selectedId ? (
            <CustomerDetailPage customerId={selectedId} onBack={() => setSelectedId(null)} />
          ) : (
            <>
              <h1 className="agent-title">Customer Management</h1>
              <CustomerListPage onSelect={setSelectedId} />
            </>
          )}
        </div>
      </main>
    </div>
  );
}
