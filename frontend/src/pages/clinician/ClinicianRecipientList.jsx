import { useState, useEffect } from 'react';
import api from '../../services/api';
import '../Dashboard.css';
import './ClinicianDashboard.css';

export default function ClinicianRecipientList() {
    const [recipients, setRecipients] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [toast, setToast] = useState(null);
    const [generatingId, setGeneratingId] = useState(null);

    useEffect(() => { fetchRecipients(); }, []);

    const fetchRecipients = async () => {
        try {
            setLoading(true);
            const params = {};
            if (search) params.search = search;
            const res = await api.get('/recipients', { params });
            setRecipients(res.data?.data || res.data || []);
        } catch { /* ignore */ }
        finally { setLoading(false); }
    };

    const handleSearch = (e) => { e.preventDefault(); fetchRecipients(); };

    const generateMatches = async (recipientId) => {
        setGeneratingId(recipientId);
        try {
            const res = await api.post(`/matches/generate/${recipientId}`);
            setToast({ type: 'success', msg: `✨ ${res.data.summary.matches_saved} matches from ${res.data.summary.donors_evaluated} donors!` });
        } catch (err) {
            setToast({ type: 'error', msg: err.response?.data?.message || 'Matching failed' });
        }
        setGeneratingId(null);
        setTimeout(() => setToast(null), 4000);
    };

    if (loading) return <div className="page-loader"><div className="spinner"></div></div>;

    return (
        <div className="page">
            <div className="page-header">
                <h1 className="page-title">Recipient Management 💜</h1>
                <p className="page-subtitle">View recipients and generate matches</p>
            </div>

            <div className="card" style={{ marginBottom: '1.5rem' }}>
                <form onSubmit={handleSearch} style={{ display: 'flex', gap: '0.5rem' }}>
                    <input className="form-input" placeholder="Search by name or code..." value={search} onChange={e => setSearch(e.target.value)} />
                    <button type="submit" className="btn btn-primary btn-sm">Search</button>
                </form>
            </div>

            {recipients.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">💜</div>
                    <div className="empty-state-text">No recipients found</div>
                    <div className="empty-state-sub">Recipients will appear here once they register</div>
                </div>
            ) : (
                <div className="profile-cards-grid">
                    {recipients.map((r, i) => (
                        <div key={r.id} className="profile-card" style={{ animationDelay: `${i * 60}ms` }}>
                            <div className="profile-card-header">
                                <div className="profile-card-avatar" style={{ background: 'linear-gradient(135deg, #8b5cf6, #7c3aed)' }}>💜</div>
                                <div>
                                    <div className="profile-card-name">{r.user?.first_name} {r.user?.last_name}</div>
                                    <div className="profile-card-code">{r.recipient_code}</div>
                                </div>
                                <span className={`badge badge-${r.status}`}>{r.status}</span>
                            </div>
                            <div className="profile-card-details">
                                <div className="profile-detail">
                                    <div className="profile-detail-label">Diagnosis</div>
                                    <div className="profile-detail-value" style={{ fontSize: '0.78rem', maxWidth: '100px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {r.diagnosis || '—'}
                                    </div>
                                </div>
                                <div className="profile-detail">
                                    <div className="profile-detail-label">Priority</div>
                                    <div className="profile-detail-value">
                                        <span className={`badge ${r.priority_level === 'urgent' ? 'badge-pending' : 'badge-active'}`} style={{ fontSize: '0.7rem' }}>
                                            {r.priority_level || 'normal'}
                                        </span>
                                    </div>
                                </div>
                                <div className="profile-detail">
                                    <div className="profile-detail-label">Status</div>
                                    <div className="profile-detail-value">{r.status || '—'}</div>
                                </div>
                            </div>
                            <div className="profile-card-actions">
                                <button
                                    className="btn btn-primary btn-sm btn-generate"
                                    onClick={() => generateMatches(r.id)}
                                    disabled={generatingId === r.id}
                                    style={{ width: '100%' }}
                                >
                                    {generatingId === r.id ? (
                                        <><div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }}></div> Generating...</>
                                    ) : '🧬 Generate Matches'}
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {toast && <div className={`status-toast ${toast.type}`}>{toast.msg}</div>}
        </div>
    );
}
