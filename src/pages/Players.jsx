import React, { useEffect, useState } from 'react';
import { GridService } from '../services/GridService';
import { User, Loader2 } from 'lucide-react';

const cardStyle = {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: 20,
};

const Players = () => {
    const [list, setList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        (async () => {
            setLoading(true);
            setError(null);
            const res = await GridService.getPlayers(20);
            if (!res?.edges) {
                setError('Failed to load players.');
                setList([]);
            } else {
                setList(res.edges.map((e) => e.node).filter(Boolean));
            }
            setLoading(false);
        })();
    }, []);

    if (loading) {
        return (
            <div style={{ maxWidth: 700, margin: '0 auto', padding: 80, textAlign: 'center' }}>
                <Loader2 size={40} style={{ color: 'var(--accent)', margin: '0 auto 16px', display: 'block', animation: 'spin 0.8s linear infinite' }} />
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading players...</p>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
            <h1 style={{ fontSize: 28, fontWeight: 600, marginBottom: 8 }}>Players</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 28 }}>
                From GRID API.
            </p>

            {error && (
                <div style={{ ...cardStyle, marginBottom: 24, borderLeft: '4px solid var(--danger)', color: 'var(--danger)' }}>
                    {error}
                </div>
            )}

            {list.length === 0 && !error ? (
                <div style={{ ...cardStyle, color: 'var(--text-muted)', fontSize: 14 }}>No players loaded.</div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {list.map((player) => (
                        <div key={player.id} style={{ ...cardStyle, display: 'flex', alignItems: 'center', gap: 16 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius)', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <User size={22} style={{ color: 'var(--accent)' }} />
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontSize: 15, fontWeight: 600 }}>{player.nickname ?? '—'}</div>
                                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>{player.title?.name ?? '—'}</div>
                            </div>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'monospace' }}>ID: {player.id}</div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Players;
