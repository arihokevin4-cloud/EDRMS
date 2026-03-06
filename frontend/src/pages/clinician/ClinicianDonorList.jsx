import { useState, useEffect } from 'react';
import api from '../../services/api';
import TabSlider from '../../components/TabSlider';
import '../Dashboard.css';
import './ClinicianDashboard.css';

const STATUS_TABS = [
    { key: '', label: 'All' },
    { key: 'pending', label: '⏳ Pending' },
    { key: 'approved', label: '✅ Approved' },
    { key: 'suspended', label: '🚫 Suspended' },
];

export default function ClinicianDonorList() {
    const [donors, setDonors] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('');
    const [search, setSearch] = useState('');
    const [toast, setToast] = useState(null);

    useEffect(() => { fetchDonors(); }, [filter]);

    const fetchDonors = async () => {
        try {
            setLoading(true);
            const params = {};
            if (filter) params.status = filter;
            if (search) params.search = search;
            const res = await api.get('/donors', { params });
            setDonors(res.data?.data || res.data || []);
        } catch { /* ignore */ }
        finally { setLoading(false); }
    };

    const handleSearch = (e) => { e.preventDefault(); fetchDonors(); };

    const updateStatus = async (id, status) => {
        try {
            await api.patch(`/donors/${id}/status`, { status });
            setToast({ type: 'success', msg: `Donor ${status} successfully` });
            fetchDonors();
        } catch (err) {
            setToast({ type: 'error', msg: err.response?.data?.message || 'Failed' });
        }
        setTimeout(() => setToast(null), 3000);
    };

    if (loading) return <div className="page-loader"><div className="spinner"></div></div>;

    return (
        <div className="page">
            <div className="page-header">
                <h1 className="page-title">Donor Management 🌸</h1>
                <p className="page-subtitle">Review and approve donor profiles</p>
            </div>

            <TabSlider tabs={STATUS_TABS} active={filter} onChange={setFilter} />

            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem' }}>
                    <input className="form-input" placeholder="Search by name or code..." value={search} onChange={e => setSearch(e.target.value)} />
                    <button type="submit" className="btn btn-primary btn-sm">Search</button>
                </form>
            </div>

            {donors.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">🌸</div>
                    <div className="empty-state-text">No donors found</div>
                    <div className="empty-state-sub">Try a different filter or search</div>
                </div>
            ) : (
                <div className="profile-cards-grid">
                    {donors.map((d, i) => (
                        <div key={d.id} className="profile-card" style={{ animationDelay: `${i * 60}ms` }}>
                            <div className="profile-card-header">
                                <div className="profile-card-avatar" style={{ background: 'linear-gradient(135deg, #ec4899, #db2777)' }}>🌸</div>
                                <div>
                                    <div className="profile-card-name">{d.user?.first_name} {d.user?.last_name}</div>
                                    <div className="profile-card-code">{d.donor_code}</div>
                                </div>
                                <span className={`badge badge-${d.status}`}>{d.status}</span>
                            </div>
                            <div className="profile-card-details">
                                <div className="profile-detail">
                                    <div className="profile-detail-label">Blood</div>
                                    <div className="profile-detail-value">{d.blood_type || '—'}</div>
                                </div>
                                <div className="profile-detail">
                                    <div className="profile-detail-label">Genotype</div>
                                    <div className="profile-detail-value">{d.genotype || '—'}</div>
                                </div>
                                <div className="profile-detail">
                                    <div className="profile-detail-label">Ethnicity</div>
                                    <div className="profile-detail-value">{d.ethnicity || '—'}</div>
                                </div>
                            </div>
                            <div className="profile-card-actions">
                                {d.status === 'pending' && (
                                    <>
                                        <button className="btn btn-success btn-sm" onClick={() => updateStatus(d.id, 'approved')}>✅ Approve</button>
                                        <button className="btn btn-danger btn-sm" onClick={() => updateStatus(d.id, 'suspended')}>🚫 Suspend</button>
                                    </>
                                )}
                                {d.status === 'approved' && (
                                    <button className="btn btn-danger btn-sm" onClick={() => updateStatus(d.id, 'suspended')}>🚫 Suspend</button>
                                )}
                                {d.status === 'suspended' && (
                                    <button className="btn btn-success btn-sm" onClick={() => updateStatus(d.id, 'approved')}>✅ Reactivate</button>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {toast && <div className={`status-toast ${toast.type}`}>{toast.msg}</div>}
        </div>
    );
}
