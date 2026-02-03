import React, { useEffect, useState } from 'react';
import { GridService } from '../services/GridService';
import { Users, Loader2 } from 'lucide-react';

const cardStyle = {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: 20,
};

const Teams = () => {
    const [list, setList] = useState([]);
    const [pageInfo, setPageInfo] = useState(null);
    const [totalCount, setTotalCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [loadingMore, setLoadingMore] = useState(false);
    const [error, setError] = useState(null);

    const load = async (after = null) => {
        if (after) setLoadingMore(true);
        else setLoading(true);
        setError(null);
        const res = await GridService.getTeams(10, after);
        if (!res) {
            setError('Failed to load teams.');
            if (!after) setList([]);
        } else {
            const nodes = (res.edges ?? []).map((e) => ({ ...e.node, cursor: e.cursor })).filter((n) => n.id);
            if (after) setList((prev) => [...prev, ...nodes]);
            else setList(nodes);
            setPageInfo(res.pageInfo ?? null);
            setTotalCount(res.totalCount ?? 0);
        }
        setLoading(false);
        setLoadingMore(false);
    };

    useEffect(() => {
        load();
    }, []);

    const loadMore = () => {
        if (!pageInfo?.hasNextPage || !pageInfo?.endCursor || loadingMore) return;
        load(pageInfo.endCursor);
    };

    if (loading && list.length === 0) {
        return (
            <div style={{ maxWidth: 700, margin: '0 auto', padding: 80, textAlign: 'center' }}>
                <Loader2 size={40} style={{ color: 'var(--accent)', margin: '0 auto 16px', display: 'block', animation: 'spin 0.8s linear infinite' }} />
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading teams...</p>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
            <h1 style={{ fontSize: 28, fontWeight: 600, marginBottom: 8 }}>Teams</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 28 }}>
                From GRID API · {totalCount > 0 ? `${totalCount} total` : '—'}
            </p>

            {error && (
                <div style={{ ...cardStyle, marginBottom: 24, borderLeft: '4px solid var(--danger)', color: 'var(--danger)' }}>
                    {error}
                </div>
            )}

            {list.length === 0 && !loading ? (
                <div style={{ ...cardStyle, color: 'var(--text-muted)', fontSize: 14 }}>No teams loaded.</div>
            ) : (
                <>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                        {list.map((team) => (
                            <div key={team.id} style={{ ...cardStyle, display: 'flex', alignItems: 'center', gap: 16 }}>
                                {team.logoUrl ? (
                                    <img src={team.logoUrl} alt="" style={{ width: 44, height: 44, borderRadius: 'var(--radius)', objectFit: 'contain', background: 'var(--bg-elevated)' }} />
                                ) : (
                                    <div style={{ width: 44, height: 44, borderRadius: 'var(--radius)', background: team.colorPrimary || 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                        <Users size={22} style={{ color: team.colorSecondary || 'var(--accent)' }} />
                                    </div>
                                )}
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <div style={{ fontSize: 15, fontWeight: 600 }}>{team.name}</div>
                                    <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'monospace' }}>ID: {team.id}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                    {pageInfo?.hasNextPage && (
                        <div style={{ marginTop: 24, textAlign: 'center' }}>
                            <button
                                type="button"
                                onClick={loadMore}
                                disabled={loadingMore}
                                style={{
                                    padding: '12px 24px',
                                    background: 'var(--accent)',
                                    color: '#fff',
                                    border: 'none',
                                    borderRadius: 'var(--radius)',
                                    fontSize: 14,
                                    fontWeight: 600,
                                    cursor: loadingMore ? 'wait' : 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: 8,
                                }}
                            >
                                {loadingMore ? <Loader2 size={18} style={{ animation: 'spin 0.8s linear infinite' }} /> : null}
                                Load more
                            </button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};

export default Teams;
