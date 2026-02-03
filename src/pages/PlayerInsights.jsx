import React, { useEffect, useState } from 'react';
import { GridService } from '../services/GridService';
import { AnalysisEngine } from '../services/AnalysisEngine';

const cardStyle = {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: 20,
};

const PlayerInsights = () => {
    const [playerData, setPlayerData] = useState(null);
    const [insights, setInsights] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            const data = await GridService.getPlayerStats('OXY');
            setPlayerData(data);
            if (data) {
                const generated = await AnalysisEngine.analyzePlayer(data.name, data);
                setInsights(generated?.insights ?? []);
            } else {
                setInsights([]);
            }
            setLoading(false);
        }
        load();
    }, []);

    if (loading) {
        return (
            <div style={{ maxWidth: 800, margin: '0 auto', padding: 80, textAlign: 'center' }}>
                <div style={{ width: 40, height: 40, border: '2px solid var(--border)', borderTopColor: 'var(--accent)', borderRadius: '50%', margin: '0 auto 16px', animation: 'spin 0.8s linear infinite' }} />
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading player data...</p>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: 800, margin: '0 auto' }}>
            <h1 style={{ fontSize: 28, fontWeight: 600, marginBottom: 8 }}>Player Analysis</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 28 }}>
                Individual performance and insights.
            </p>

            {/* Profile */}
            <section style={{ ...cardStyle, marginBottom: 24, display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
                <div style={{ width: 64, height: 64, borderRadius: 'var(--radius-lg)', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, fontWeight: 700, color: 'var(--text-muted)' }}>
                    {playerData?.name?.slice(0, 2) ?? '—'}
                </div>
                <div style={{ flex: 1, minWidth: 200 }}>
                    <h2 style={{ fontSize: 22, fontWeight: 600, marginBottom: 4 }}>{playerData?.name ?? '—'}</h2>
                    <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
                        <span style={{ fontSize: 13, padding: '4px 10px', background: 'var(--accent-soft)', color: 'var(--accent)', borderRadius: 'var(--radius)', fontWeight: 500 }}>
                            {playerData?.role ?? '—'}
                        </span>
                        <span style={{ fontSize: 13, color: 'var(--text-muted)' }}>Cloud9</span>
                        {playerData?.dataSource === 'live' ? (
                            <span style={{ fontSize: 12, color: 'var(--success)' }}>● Live data</span>
                        ) : (
                            <span style={{ fontSize: 12, color: 'var(--text-muted)' }}>○ Demo data</span>
                        )}
                    </div>
                </div>
                <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: 24, fontWeight: 700 }}>{playerData?.aggregatedStats?.averageCombatScore ?? '—'}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Avg combat score</div>
                </div>
            </section>

            {/* Critical weakness */}
            <section style={{ ...cardStyle, marginBottom: 24, borderLeft: '4px solid var(--danger)' }}>
                <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, color: 'var(--danger)' }}>Critical weakness</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: 24, flexWrap: 'wrap' }}>
                    <div style={{ fontSize: 36, fontWeight: 700 }}>{playerData?.aggregatedStats?.deathNoTradeWinRate != null ? Math.round(playerData.aggregatedStats.deathNoTradeWinRate * 100) : '—'}%</div>
                    <div>
                        <div style={{ fontSize: 14, fontWeight: 500, marginBottom: 4 }}>Win rate when dying without trade</div>
                        <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0 }}>
                            Team win rate drops when {playerData?.name ?? 'player'} dies early without securing a trade (KAST).
                        </p>
                    </div>
                </div>
            </section>

            {/* Insights */}
            <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 12 }}>Insights</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {insights.length === 0 ? (
                    <div style={{ ...cardStyle, color: 'var(--text-muted)', fontSize: 14 }}>No insights generated for this player.</div>
                ) : (
                    insights.map((insight) => (
                        <section key={insight.id} style={{ ...cardStyle, borderLeft: '4px solid var(--accent)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                                <h4 style={{ fontSize: 15, fontWeight: 600, margin: 0 }}>{insight.title}</h4>
                                <span style={{ fontSize: 10, padding: '3px 6px', borderRadius: 'var(--radius)', background: insight.source === 'API Data' ? 'var(--success-light)' : 'var(--warning-light)', color: insight.source === 'API Data' ? 'var(--success)' : 'var(--warning)', fontWeight: 600, whiteSpace: 'nowrap' }}>
                                    {insight.source}
                                </span>
                            </div>
                            <p style={{ fontSize: 14, color: 'var(--text-muted)', marginBottom: 12 }}>{insight.recommendation}</p>
                            <div style={{ fontSize: 13, fontFamily: 'monospace', color: 'var(--text-muted)', padding: 12, background: 'var(--bg-elevated)', borderRadius: 'var(--radius)' }}>
                                {insight.dataPoint}
                            </div>
                        </section>
                    ))
                )}
            </div>
        </div>
    );
};

export default PlayerInsights;
