import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { GridService } from '../services/GridService';
import { AnalysisEngine } from '../services/AnalysisEngine';
import { ArrowRight, AlertCircle, User, FileText, Cpu, Trophy } from 'lucide-react';

const cardStyle = {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: 20,
};

const Dashboard = () => {
    const [match, setMatch] = useState(null);
    const [player, setPlayer] = useState(null);
    const [insights, setInsights] = useState(null);

    useEffect(() => {
        (async () => {
            const m = await GridService.getLatestMatch();
            const p = await GridService.getPlayerStats('OXY');
            setMatch(m);
            setPlayer(p);
            
            // Generate insights from player data
            if (p) {
                const analysis = await AnalysisEngine.analyzePlayer(p.name, p);
                setInsights(analysis);
            }
        })();
    }, []);

    return (
        <div style={{ maxWidth: 1100, margin: '0 auto' }}>
            <h1 style={{ fontSize: 28, fontWeight: 600, marginBottom: 8 }}>Dashboard</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 28 }}>
                Overview of recent match and team metrics.
            </p>

            {/* Current match */}
            {match && (
                <section style={{ ...cardStyle, marginBottom: 24 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                        <h2 style={{ fontSize: 16, fontWeight: 600, margin: 0 }}>Current Match</h2>
                        <span style={{ fontSize: 11, padding: '4px 8px', borderRadius: 'var(--radius)', background: match.dataSource === 'live' ? 'var(--success-light)' : 'var(--warning-light)', color: match.dataSource === 'live' ? 'var(--success)' : 'var(--warning)', fontWeight: 600 }}>
                            {match.dataSource === 'live' ? '🟢 LIVE DATA' : '⚪ Mock Data'}
                        </span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 }}>
                        <div>
                            <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>{match.game} · {match.map}</div>
                            <div style={{ fontSize: 20, fontWeight: 600 }}>{match.team} vs {match.opponent}</div>
                        </div>
                        <div style={{ fontSize: 32, fontWeight: 700, color: 'var(--danger)' }}>{match.score}</div>
                    </div>
                    <Link
                        to="/review"
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 8,
                            marginTop: 16,
                            fontSize: 14,
                            fontWeight: 500,
                            color: 'var(--accent)',
                            textDecoration: 'none',
                        }}
                    >
                        Open match review <ArrowRight size={16} />
                    </Link>
                </section>
            )}

            {/* Metrics row */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16, marginBottom: 24 }}>
                <div style={cardStyle}>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Critical metric</div>
                    <div style={{ fontSize: 28, fontWeight: 700 }}>
                        {player?.aggregatedStats?.deathNoTradeWinRate 
                            ? `${Math.round((1 - player.aggregatedStats.deathNoTradeWinRate) * 100)}%`
                            : '78%'
                        }
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Win rate drop (death w/o trade)</div>
                </div>
                <div style={cardStyle}>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Team strategy</div>
                    <div style={{ fontSize: 28, fontWeight: 700 }}>
                        {match?.stats?.pistolWins && match?.stats?.pistolLosses
                            ? `${Math.round(match.stats.pistolWins / (match.stats.pistolWins + match.stats.pistolLosses) * 100)}%`
                            : '30%'
                        }
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Pistol round win rate</div>
                </div>
                <div style={cardStyle}>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Model confidence</div>
                    <div style={{ fontSize: 28, fontWeight: 700 }}>
                        {insights?.confidence || '85%'}
                    </div>
                    <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Analysis confidence</div>
                </div>
            </div>

            {/* Alerts + Quick links */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24 }}
            >
                <section style={cardStyle}>
                    <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <AlertCircle size={18} color="var(--warning)" /> Alerts
                    </h2>
                    <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
                        {insights?.alerts && insights.alerts.length > 0 ? (
                            insights.alerts.map((alert, idx) => (
                                <li key={idx} style={{ padding: '12px 0', borderBottom: idx < insights.alerts.length - 1 ? '1px solid var(--border)' : 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                                    <div>
                                        <span style={{ fontSize: 12, color: alert.severity === 'urgent' ? 'var(--danger)' : 'var(--warning)', fontWeight: 600 }}>
                                            {alert.severity === 'urgent' ? 'Urgent' : 'Warning'}
                                        </span>
                                        <div style={{ fontSize: 14, fontWeight: 500 }}>{alert.title}</div>
                                        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{alert.description}</div>
                                    </div>
                                    <ArrowRight size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                                </li>
                            ))
                        ) : (
                            <>
                                <li style={{ padding: '12px 0', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                                    <div>
                                        <span style={{ fontSize: 12, color: 'var(--danger)', fontWeight: 600 }}>Urgent</span>
                                        <div style={{ fontSize: 14, fontWeight: 500 }}>Pistol round strategy</div>
                                        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>0/2 wins · Review required</div>
                                    </div>
                                    <ArrowRight size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                                </li>
                                <li style={{ padding: '12px 0', display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                                    <div>
                                        <span style={{ fontSize: 12, color: 'var(--warning)', fontWeight: 600 }}>Warning</span>
                                        <div style={{ fontSize: 14, fontWeight: 500 }}>{player?.name || 'OXY'} early deaths</div>
                                        <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>Rising trend</div>
                                    </div>
                                    <ArrowRight size={16} style={{ color: 'var(--text-muted)', flexShrink: 0 }} />
                                </li>
                            </>
                        )}
                    </ul>
                </section>

                <section style={cardStyle}>
                    <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16 }}>Quick actions</h2>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                        <Link to="/tournaments" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: 'var(--bg-elevated)', borderRadius: 'var(--radius)', textDecoration: 'none', color: 'var(--text)' }}>
                            <Trophy size={20} style={{ color: 'var(--accent)' }} />
                            <span style={{ fontWeight: 500 }}>Tournaments</span>
                            <ArrowRight size={16} style={{ marginLeft: 'auto', color: 'var(--text-muted)' }} />
                        </Link>
                        <Link to="/insights" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: 'var(--bg-elevated)', borderRadius: 'var(--radius)', textDecoration: 'none', color: 'var(--text)' }}>
                            <User size={20} style={{ color: 'var(--accent)' }} />
                            <span style={{ fontWeight: 500 }}>Player analysis</span>
                            <ArrowRight size={16} style={{ marginLeft: 'auto', color: 'var(--text-muted)' }} />
                        </Link>
                        <Link to="/review" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: 'var(--bg-elevated)', borderRadius: 'var(--radius)', textDecoration: 'none', color: 'var(--text)' }}>
                            <FileText size={20} style={{ color: 'var(--accent)' }} />
                            <span style={{ fontWeight: 500 }}>Match review</span>
                            <ArrowRight size={16} style={{ marginLeft: 'auto', color: 'var(--text-muted)' }} />
                        </Link>
                        <Link to="/predict" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: 12, background: 'var(--bg-elevated)', borderRadius: 'var(--radius)', textDecoration: 'none', color: 'var(--text)' }}>
                            <Cpu size={20} style={{ color: 'var(--accent)' }} />
                            <span style={{ fontWeight: 500 }}>Strategy engine</span>
                            <ArrowRight size={16} style={{ marginLeft: 'auto', color: 'var(--text-muted)' }} />
                        </Link>
                    </div>
                </section>
            </div>
        </div>
    );
};

export default Dashboard;
