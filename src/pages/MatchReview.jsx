import React, { useEffect, useState } from 'react';
import { GridService } from '../services/GridService';
import { AnalysisEngine } from '../services/AnalysisEngine';
import { Calendar, CheckCircle2, AlertCircle } from 'lucide-react';

const cardStyle = {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: 20,
};

const MatchReview = () => {
    const [match, setMatch] = useState(null);
    const [agenda, setAgenda] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            const m = await GridService.getLatestMatch();
            setMatch(m);
            const generatedAgenda = await AnalysisEngine.generateMatchAgenda(m);
            setAgenda(generatedAgenda);
            setLoading(false);
        }
        load();
    }, []);

    if (loading || !match) {
        return (
            <div style={{ maxWidth: 700, margin: '0 auto', padding: 80, textAlign: 'center' }}>
                <div style={{ width: 40, height: 40, border: '2px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', margin: '0 auto 16px', animation: 'spin 0.8s linear infinite' }} />
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading match...</p>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
            <h1 style={{ fontSize: 28, fontWeight: 600, marginBottom: 8 }}>Match Review</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 28 }}>
                Macro review and remediation agenda.
            </p>

            {/* Match header */}
            <section style={{ ...cardStyle, marginBottom: 24, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <Calendar size={20} style={{ color: 'var(--text-muted)' }} />
                    <div>
                        <div style={{ fontSize: 14, color: 'var(--text-muted)' }}>{match.game} · {match.map}</div>
                        <div style={{ fontSize: 18, fontWeight: 600 }}>vs {match.opponent}</div>
                    </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Final score</div>
                    <div style={{ fontSize: 28, fontWeight: 700, color: 'var(--danger)' }}>{match.score}</div>
                    <span style={{ fontSize: 10, marginTop: 6, display: 'inline-block', padding: '3px 6px', borderRadius: 'var(--radius)', background: match.dataSource === 'live' ? 'var(--success-light)' : 'var(--warning-light)', color: match.dataSource === 'live' ? 'var(--success)' : 'var(--warning)', fontWeight: 600 }}>
                        {match.dataSource === 'live' ? '🟢 LIVE' : '⚪ Mock'}
                    </span>
                </div>
            </section>

            {/* Agenda */}
            <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Review agenda</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {agenda.map((item, idx) => (
                    <section key={idx} style={cardStyle}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
                            <div style={{ fontSize: 12, color: 'var(--accent)', fontWeight: 600, textTransform: 'uppercase' }}>
                                {item.phase}
                            </div>
                            <span style={{ fontSize: 10, padding: '3px 6px', borderRadius: 'var(--radius)', background: item.source === 'API Data' ? 'var(--success-light)' : 'var(--warning-light)', color: item.source === 'API Data' ? 'var(--success)' : 'var(--warning)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                                {item.source}
                            </span>
                        </div>
                        <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                            <AlertCircle size={18} style={{ color: 'var(--warning)', flexShrink: 0 }} />
                            {item.issue}
                        </h3>
                        <div style={{ padding: 14, background: 'var(--bg-elevated)', borderRadius: 'var(--radius)', borderLeft: '3px solid var(--success)' }}>
                            <div style={{ fontSize: 12, color: 'var(--success)', fontWeight: 600, marginBottom: 6, display: 'flex', alignItems: 'center', gap: 6 }}>
                                <CheckCircle2 size={14} /> Proposed remediation
                            </div>
                            <p style={{ fontSize: 14, color: 'var(--text)', margin: 0 }}>{item.action}</p>
                        </div>
                    </section>
                ))}
            </div>

            <div style={{ marginTop: 32, textAlign: 'center' }}>
                <button
                    style={{
                        padding: '12px 24px',
                        background: 'var(--accent)',
                        color: '#fff',
                        border: 'none',
                        borderRadius: 'var(--radius)',
                        fontSize: 14,
                        fontWeight: 600,
                    }}
                >
                    Generate training plan
                </button>
            </div>
        </div>
    );
};

export default MatchReview;
