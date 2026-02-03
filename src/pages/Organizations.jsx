import React, { useEffect, useState } from 'react';
import { GridService } from '../services/GridService';
import { Building2, Loader2, ChevronRight } from 'lucide-react';

const cardStyle = {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: 20,
};

const Organizations = () => {
    const [list, setList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        (async () => {
            setLoading(true);
            setError(null);
            const res = await GridService.getOrganizations(20);
            if (!res?.edges) {
                setError('Failed to load organizations.');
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
                <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>Loading organizations...</p>
            </div>
        );
    }

    return (
        <div style={{ maxWidth: 700, margin: '0 auto' }}>
            <h1 style={{ fontSize: 28, fontWeight: 600, marginBottom: 8 }}>Organizations</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 28 }}>
                Esports organizations from GRID API.
            </p>

            {error && (
                <div style={{ ...cardStyle, marginBottom: 24, borderLeft: '4px solid var(--danger)', color: 'var(--danger)' }}>
                    {error}
                </div>
            )}

            {list.length === 0 && !error ? (
                <div style={{ ...cardStyle, color: 'var(--text-muted)', fontSize: 14 }}>No organizations loaded.</div>
            ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                    {list.map((org) => (
                        <div key={org.id} style={{ ...cardStyle, display: 'flex', alignItems: 'center', gap: 16 }}>
                            <div style={{ width: 44, height: 44, borderRadius: 'var(--radius)', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <Building2 size={22} style={{ color: 'var(--accent)' }} />
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                                <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 4 }}>{org.name}</div>
                                <div style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                                    {(org.teams?.length ?? 0)} team(s): {org.teams?.map((t) => t?.name).filter(Boolean).join(', ') || '—'}
                                </div>
                            </div>
                            <div style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'monospace' }}>ID: {org.id}</div>
                            <ChevronRight size={18} style={{ color: 'var(--text-muted)' }} />
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default Organizations;
