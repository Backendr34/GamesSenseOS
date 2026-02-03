import React, { useState } from 'react';
import { GridService } from '../services/GridService';
import { BarChart3, Loader2 } from 'lucide-react';

const cardStyle = {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: 20,
};

const Stats = () => {
    const [type, setType] = useState('team');
    const [id, setId] = useState('83');
    const [data, setData] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchStats = async () => {
        if (!id.trim()) return;
        setLoading(true);
        setError(null);
        setData(null);
        const res = type === 'team'
            ? await GridService.getTeamStatistics(id.trim())
            : await GridService.getPlayerStatistics(id.trim());
        setLoading(false);
        if (!res) {
            setError('Failed to load stats. Check ID and API.');
        } else {
            setData(res);
        }
    };

    return (
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
            <h1 style={{ fontSize: 28, fontWeight: 600, marginBottom: 8 }}>Statistics</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 28 }}>
                Team or player stats (last 3 months) · Statistics Feed API
            </p>

            <div style={{ ...cardStyle, marginBottom: 24 }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, alignItems: 'flex-end' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>Type</label>
                        <select
                            value={type}
                            onChange={(e) => setType(e.target.value)}
                            style={{
                                padding: '10px 14px',
                                background: 'var(--bg-elevated)',
                                border: '1px solid var(--border)',
                                borderRadius: 'var(--radius)',
                                color: 'var(--text)',
                                fontSize: 14,
                            }}
                        >
                            <option value="team">Team</option>
                            <option value="player">Player</option>
                        </select>
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
                            {type === 'team' ? 'Team ID' : 'Player ID'}
                        </label>
                        <input
                            type="text"
                            value={id}
                            onChange={(e) => setId(e.target.value)}
                            placeholder={type === 'team' ? 'e.g. 83' : 'e.g. 244'}
                            style={{
                                padding: '10px 14px',
                                background: 'var(--bg-elevated)',
                                border: '1px solid var(--border)',
                                borderRadius: 'var(--radius)',
                                color: 'var(--text)',
                                fontSize: 14,
                                width: 140,
                            }}
                        />
                    </div>
                    <button
                        type="button"
                        onClick={fetchStats}
                        disabled={loading}
                        style={{
                            padding: '10px 20px',
                            background: 'var(--accent)',
                            color: '#fff',
                            border: 'none',
                            borderRadius: 'var(--radius)',
                            fontSize: 14,
                            fontWeight: 600,
                            cursor: loading ? 'wait' : 'pointer',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 8,
                        }}
                    >
                        {loading ? <Loader2 size={18} style={{ animation: 'spin 0.8s linear infinite' }} /> : <BarChart3 size={18} />}
                        Load stats
                    </button>
                </div>
            </div>

            {error && (
                <div style={{ ...cardStyle, marginBottom: 24, borderLeft: '4px solid var(--danger)', color: 'var(--danger)' }}>
                    {error}
                </div>
            )}

            {data && (
                <div style={cardStyle}>
                    <h2 style={{ fontSize: 16, fontWeight: 600, marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
                        <BarChart3 size={20} style={{ color: 'var(--accent)' }} />
                        Stats (ID: {data.id})
                    </h2>
                    <div style={{ display: 'grid', gap: 16 }}>
                        {data.series && (
                            <div>
                                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Series</div>
                                <div style={{ fontSize: 14 }}>Count: {data.series.count} · Kills sum: {data.series.kills?.sum ?? '—'} · Avg: {data.series.kills?.avg ?? '—'}</div>
                            </div>
                        )}
                        {data.game && (
                            <div>
                                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Games</div>
                                <div style={{ fontSize: 14 }}>Count: {data.game.count}</div>
                                {(data.game.wins ?? []).map((w, i) => (
                                    <div key={i} style={{ fontSize: 13, marginTop: 4 }}>
                                        {w.value ? 'Wins' : 'Losses'}: {w.count} ({w.percentage}%) · Streak: {w.streak?.current ?? '—'}
                                    </div>
                                ))}
                            </div>
                        )}
                        {data.segment?.length > 0 && (
                            <div>
                                <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Segment</div>
                                {data.segment.map((s, i) => (
                                    <div key={i} style={{ fontSize: 13 }}>
                                        {s.type}: count {s.count} · deaths avg: {s.deaths?.avg ?? '—'}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

export default Stats;
