import React, { useEffect, useState } from 'react';
import { GridService } from '../services/GridService';
import { Calendar, Loader2, Tv } from 'lucide-react';

const cardStyle = {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: 20,
};

const Series = () => {
    const [data, setData] = useState({ edges: [], totalCount: 0 });
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        (async () => {
            setLoading(true);
            setError(null);
            const now = new Date();
            const gte = now.toISOString();
            const lte = new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
            const res = await GridService.getAllSeries({ gte, lte });
            if (!res) {
                setError('Failed to load series.');
                setData({ edges: [], totalCount: 0 });
            } else {
                setData({
                    edges: res.edges ?? [],
                    totalCount: res.totalCount ?? 0,
                });
            }
            setLoading(false);
        })();
    }, []);

    if (loading) {
        return (
            <div style={{ maxWidth: 700, margin: '0 auto', padding: 80, textAlign: 'center' }}>
                <Loader2 size={40} style={{ color: 'var(--accent)', margin: '0 auto 16px', display: 'block', animation: 'spin 0.8s linear infinite' }} />
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading series...</p>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
            <h1 style={{ fontSize: 28, fontWeight: 600, marginBottom: 8 }}>Series</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 28 }}>
                Scheduled series (next 24 hours) · {data.totalCount} total
            </p>

            {error && (
                <div style={{ ...cardStyle, marginBottom: 24, borderLeft: '4px solid var(--danger)', color: 'var(--danger)' }}>
                    {error}
                </div>
            )}

            {data.edges.length === 0 && !error ? (
                <div style={{ ...cardStyle, color: 'var(--text-muted)', fontSize: 14 }}>No series in the next 24 hours.</div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {data.edges.map(({ node, cursor }) => (
                        <div key={node?.id ?? cursor} style={cardStyle}>
                            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 16, flexWrap: 'wrap' }}>
                                <div style={{ width: 44, height: 44, borderRadius: 'var(--radius)', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                    <Tv size={22} style={{ color: 'var(--accent)' }} />
                                </div>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontSize: 13, color: 'var(--text-muted)', marginBottom: 4 }}>
                                        {node?.tournament?.nameShortened ?? '—'} · {node?.format?.nameShortened ?? node?.format?.name ?? '—'}
                                    </div>
                                    <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 8 }}>
                                        {node?.title?.nameShortened ?? node?.id ?? '—'}
                                    </div>
                                    <div style={{ fontSize: 12, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <Calendar size={12} />
                                        {node?.startTimeScheduled ? new Date(node.startTimeScheduled).toLocaleString() : '—'}
                                    </div>
                                    {(node?.teams?.length > 0) && (
                                        <div style={{ marginTop: 12, display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                                            {node.teams.map((t, i) => (
                                                <span key={i} style={{ fontSize: 13, padding: '4px 10px', background: 'var(--bg-elevated)', borderRadius: 'var(--radius)' }}>
                                                    {t?.baseInfo?.name ?? '—'} {t?.scoreAdvantage != null && t.scoreAdvantage > 0 ? `(+${t.scoreAdvantage})` : ''}
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Series;
