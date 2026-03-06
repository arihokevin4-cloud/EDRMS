import { useState, useEffect } from 'react';
import api from '../../services/api';
import TabSlider from '../../components/TabSlider';
import SwipeCard from '../../components/SwipeCard';
import '../Dashboard.css';
import './ClinicianDashboard.css';

const STATUS_TABS = [
    { key: 'proposed', label: '🆕 Proposed' },
    { key: 'approved', label: '✅ Approved' },
    { key: 'rejected', label: '❌ Rejected' },
    { key: '', label: 'All' },
];

export default function ClinicianMatchReview() {
    const [matches, setMatches] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('proposed');
    const [reviewNotes, setReviewNotes] = useState('');
    const [toast, setToast] = useState(null);
    const [currentIndex, setCurrentIndex] = useState(0);

    useEffect(() => { fetchMatches(); }, [filter]);

    const fetchMatches = async () => {
        try {
            setLoading(true);
            const params = filter ? { status: filter } : {};
            const res = await api.get('/matches', { params });
            setMatches(res.data?.data || res.data || []);
            setCurrentIndex(0);
        } catch { /* ignore */ }
        finally { setLoading(false); }
    };

    const reviewMatch = async (matchId, status) => {
        try {
            await api.patch(`/matches/${matchId}/review`, { status, review_notes: reviewNotes });
            setReviewNotes('');
            setToast({ type: 'success', msg: `Match ${status}!` });
            // remove from list
            setMatches(prev => prev.filter(m => m.id !== matchId));
        } catch (err) {
            setToast({ type: 'error', msg: err.response?.data?.message || 'Review failed' });
        }
        setTimeout(() => setToast(null), 3000);
    };

    const handleSwipeRight = (match) => {
        reviewMatch(match.id, 'approved');
    };

    const handleSwipeLeft = (match) => {
        reviewMatch(match.id, 'rejected');
    };

    if (loading) return <div className="page-loader"><div className="spinner"></div></div>;

    const currentMatch = matches[currentIndex];
    const nextMatch = matches[currentIndex + 1];
    const thirdMatch = matches[currentIndex + 2];

    return (
        <div className="page">
            <div className="page-header">
                <h1 className="page-title">Match Review 🧬</h1>
                <p className="page-subtitle">Review and approve/reject donor-recipient matches</p>
            </div>

            <TabSlider tabs={STATUS_TABS} active={filter} onChange={setFilter} />

            {matches.length === 0 ? (
                <div className="empty-state">
                    <div className="empty-state-icon">🎉</div>
                    <div className="empty-state-text">No matches to review</div>
                    <div className="empty-state-sub">All caught up! Generate new matches from the Recipients page.</div>
                </div>
            ) : filter === 'proposed' ? (
                /* ── Swipe Card Deck Mode ── */
                <div>
                    <div className="match-deck">
                        {/* Stacked background cards */}
                        {thirdMatch && (
                            <div className="match-deck-card" style={{ zIndex: 0 }}>
                                <div className="match-face" style={{ opacity: 0.3, transform: 'scale(0.9) translateY(24px)' }}></div>
                            </div>
                        )}
                        {nextMatch && (
                            <div className="match-deck-card" style={{ zIndex: 1 }}>
                                <div className="match-face" style={{ opacity: 0.5, transform: 'scale(0.95) translateY(12px)' }}>
                                    <div className="match-face-header">
                                        <div className="match-score-large" style={{ opacity: 0.5 }}>
                                            <span className="score-num">{Math.round(nextMatch.match_score)}</span>
                                            <span className="score-lbl">score</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                        {/* Active swipable card */}
                        {currentMatch && (
                            <div className="match-deck-card" style={{ zIndex: 10 }}>
                                <SwipeCard
                                    onSwipeRight={() => handleSwipeRight(currentMatch)}
                                    onSwipeLeft={() => handleSwipeLeft(currentMatch)}
                                    rightLabel="APPROVE ✓"
                                    leftLabel="REJECT ✗"
                                >
                                    <div className="match-face">
                                        <div className="match-face-header">
                                            <div className="match-score-large">
                                                <span className="score-num">{Math.round(currentMatch.match_score)}</span>
                                                <span className="score-lbl">score</span>
                                            </div>
                                            <div className="match-pair-info">
                                                <div className="match-pair-names">
                                                    🌸 {currentMatch.donor?.user?.first_name || 'Donor'} → 💜 {currentMatch.recipient?.user?.first_name || 'Recipient'}
                                                </div>
                                                <div className="match-pair-codes">
                                                    {currentMatch.donor?.donor_code} · {currentMatch.recipient?.recipient_code}
                                                </div>
                                            </div>
                                        </div>

                                        {/* Score Breakdown */}
                                        {currentMatch.score_breakdown && (
                                            <div className="match-breakdown-mini">
                                                {Object.entries(currentMatch.score_breakdown).map(([key, val]) => (
                                                    <div key={key} className="breakdown-row">
                                                        <span className="breakdown-name">{key.replace(/_/g, ' ')}</span>
                                                        <div className="breakdown-track">
                                                            <div className="breakdown-bar" style={{ width: `${(val.raw_score || 0) * 100}%` }} />
                                                        </div>
                                                        <span className="breakdown-pct">{((val.raw_score || 0) * 100).toFixed(0)}%</span>
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {/* Notes & Manual Buttons */}
                                        <div className="match-notes-area">
                                            <input
                                                className="form-input"
                                                placeholder="Optional review notes..."
                                                value={reviewNotes}
                                                onChange={e => setReviewNotes(e.target.value)}
                                                style={{ marginBottom: '0.75rem' }}
                                            />
                                            <div className="match-actions-row">
                                                <button className="btn btn-danger" onClick={() => handleSwipeLeft(currentMatch)}>
                                                    ❌ Reject
                                                </button>
                                                <button className="btn btn-success" onClick={() => handleSwipeRight(currentMatch)}>
                                                    ✅ Approve
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </SwipeCard>
                            </div>
                        )}
                    </div>
                    <div className="match-swipe-hint">
                        ← Swipe left to reject · Swipe right to approve →
                        <br />
                        <span style={{ fontSize: '0.75rem' }}>{matches.length} match{matches.length !== 1 ? 'es' : ''} remaining</span>
                    </div>
                </div>
            ) : (
                /* ── List Mode for reviewed matches ── */
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {matches.map((match, i) => (
                        <div key={match.id} className="card" style={{ animationDelay: `${i * 60}ms`, animation: 'cardFadeIn 0.5s ease-out backwards' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                                <div className="match-score-large" style={{ width: 56, height: 56, flexShrink: 0 }}>
                                    <span className="score-num" style={{ fontSize: '1.2rem' }}>{Math.round(match.match_score)}</span>
                                    <span className="score-lbl">score</span>
                                </div>
                                <div style={{ flex: 1 }}>
                                    <div style={{ fontWeight: 600 }}>
                                        🌸 {match.donor?.user?.first_name || 'Donor'} → 💜 {match.recipient?.user?.first_name || 'Recipient'}
                                    </div>
                                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                        {match.donor?.donor_code} · {match.recipient?.recipient_code}
                                    </div>
                                </div>
                                <span className={`badge badge-${match.status === 'proposed' ? 'pending' : match.status}`}>
                                    {match.status}
                                </span>
                            </div>
                            {match.reviewer && (
                                <div style={{ marginTop: '0.75rem', paddingTop: '0.75rem', borderTop: '1px solid var(--border-color)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                                    Reviewed by {match.reviewer.first_name} {match.reviewer.last_name}
                                    {match.review_notes && ` · "${match.review_notes}"`}
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}

            {toast && <div className={`status-toast ${toast.type}`}>{toast.msg}</div>}
        </div>
    );
}
