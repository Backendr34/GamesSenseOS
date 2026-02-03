import React, { useState, useRef, useEffect } from 'react';
import { AnalysisEngine } from '../services/AnalysisEngine';
import { Send, Cpu, Zap } from 'lucide-react';

const cardStyle = {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--radius-lg)',
    padding: 20,
};

const PredictionTerminal = () => {
    const [query, setQuery] = useState('');
    const [history, setHistory] = useState([
        { type: 'system', content: 'Strategy engine initialized.' },
        { type: 'system', content: 'Connected to GRID.GG. Awaiting query.' },
    ]);
    const [isTyping, setIsTyping] = useState(false);
    const scrollRef = useRef(null);

    useEffect(() => {
        if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }, [history]);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!query.trim()) return;
        const userQuery = query;
        setQuery('');
        setHistory((prev) => [...prev, { type: 'user', content: userQuery }]);
        setIsTyping(true);
        (async () => {
            const result = await AnalysisEngine.predictOutcome(userQuery);
            setIsTyping(false);
            setHistory((prev) => [...prev, { type: 'result', data: result }]);
        })();
    };

    return (
        <div style={{ maxWidth: 700, margin: '0 auto', display: 'flex', flexDirection: 'column', height: 'calc(100vh - 120px)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                <div style={{ width: 48, height: 48, borderRadius: 'var(--radius)', background: 'var(--bg-elevated)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Cpu size={24} style={{ color: 'var(--accent)' }} />
                </div>
                <div>
                    <h1 style={{ fontSize: 24, fontWeight: 600, marginBottom: 4 }}>Strategy Engine</h1>
                    <p style={{ fontSize: 14, color: 'var(--text-muted)', margin: 0 }}>Predict outcomes from historical data.</p>
                </div>
            </div>

            <div style={{ ...cardStyle, flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                <div style={{ padding: '12px 0', borderBottom: '1px solid var(--border)', marginBottom: 16, display: 'flex', gap: 8 }}>
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--danger)' }} />
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--warning)' }} />
                    <span style={{ width: 10, height: 10, borderRadius: '50%', background: 'var(--success)' }} />
                </div>

                <div ref={scrollRef} style={{ flex: 1, overflow: 'auto', fontFamily: 'monospace', fontSize: 14, lineHeight: 1.7 }}>
                    {history.map((item, idx) => (
                        <div key={idx} style={{ marginBottom: 16 }}>
                            {item.type === 'system' && (
                                <div style={{ color: 'var(--text-muted)' }}>
                                    <span style={{ color: 'var(--accent)' }}>&gt;</span> {item.content}
                                </div>
                            )}
                            {item.type === 'user' && (
                                <div style={{ padding: 12, background: 'var(--bg-elevated)', borderRadius: 'var(--radius)' }}>
                                    <span style={{ color: 'var(--accent)' }}>$</span> {item.content}
                                </div>
                            )}
                            {item.type === 'result' && (
                                <div style={{ padding: 16, background: 'var(--bg-elevated)', borderRadius: 'var(--radius)', borderLeft: `4px solid ${item.data.error ? 'var(--warning)' : 'var(--accent)'}` }}>
                                    {/* Error State */}
                                    {item.data.error && item.data.error === 'INSUFFICIENT_DATA' ? (
                                        <div>
                                            <div style={{ fontSize: 12, color: 'var(--warning)', fontWeight: 600, marginBottom: 8 }}>⚠ INSUFFICIENT DATA</div>
                                            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: '0 0 12px 0' }}>{item.data.reasoning}</p>
                                            <div style={{ padding: 10, background: 'var(--bg-card)', borderRadius: 'var(--radius)', fontSize: 12, color: 'var(--text-muted)', borderLeft: '2px solid var(--warning)' }}>
                                                <strong>Suggestion:</strong> {item.data.suggestion}
                                            </div>
                                            <div style={{ marginTop: 12, fontSize: 11, color: 'var(--text-muted)' }}>
                                                Confidence: {item.data.confidence}%
                                            </div>
                                        </div>
                                    ) : (
                                        <div>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                                                <div>
                                                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Success probability</div>
                                                    <div style={{ fontSize: 24, fontWeight: 700 }}>{item.data.probabilitySuccess ? (item.data.probabilitySuccess * 100).toFixed(0) : '—'}%</div>
                                                </div>
                                                <div style={{ textAlign: 'right' }}>
                                                    <span style={{ fontSize: 10, padding: '4px 8px', borderRadius: 'var(--radius)', background: item.data.source === 'algorithm' ? 'var(--success-light)' : 'var(--warning-light)', color: item.data.source === 'algorithm' ? 'var(--success)' : 'var(--warning)', fontWeight: 600, whiteSpace: 'nowrap', display: 'block', marginBottom: 6 }}>
                                                        {item.data.source === 'algorithm' ? '🟢 ALGORITHM' : '⚪ MOCK'}
                                                    </span>
                                                    <span style={{ fontSize: 10, color: 'var(--text-muted)', display: 'block' }}>
                                                        Confidence: {item.data.confidence}%
                                                    </span>
                                                </div>
                                            </div>

                                            {/* Scenario Details */}
                                            {item.data.scenario && (
                                                <div style={{ fontSize: 11, marginBottom: 12, padding: 8, background: 'var(--bg-card)', borderRadius: 'var(--radius)', borderLeft: '2px solid var(--text-muted)' }}>
                                                    <div style={{ color: 'var(--text-muted)', fontWeight: 600, marginBottom: 4 }}>Scenario Analysis:</div>
                                                    <div style={{ color: 'var(--text-muted)', lineHeight: 1.5 }}>
                                                        Players: {item.data.scenario.players.team}v{item.data.scenario.players.enemy} •{' '}
                                                        Map: {item.data.scenario.map} •{' '}
                                                        Type: {item.data.scenario.situationType || 'unknown'}
                                                    </div>
                                                </div>
                                            )}

                                            {/* Algorithm Calculation */}
                                            {item.data.algorithmDetails && (
                                                <div style={{ fontSize: 11, marginBottom: 12, padding: 8, background: 'var(--bg-card)', borderRadius: 'var(--radius)', borderLeft: '2px solid var(--accent)' }}>
                                                    <div style={{ color: 'var(--accent)', fontWeight: 600, marginBottom: 4 }}>Algorithm Factors:</div>
                                                    <div style={{ color: 'var(--text-muted)', lineHeight: 1.5 }}>
                                                        Base: {(item.data.algorithmDetails.baseProbability * 100).toFixed(1)}% •{' '}
                                                        Player Factor: {(item.data.algorithmDetails.playerFactor * 100).toFixed(1)}% •{' '}
                                                        Economy Factor: {(item.data.algorithmDetails.economyFactor * 100).toFixed(1)}%
                                                    </div>
                                                </div>
                                            )}

                                            {item.data.alternativeAction && (
                                                <div style={{ marginBottom: 12 }}>
                                                    <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>Alternative: {item.data.alternativeAction}</div>
                                                    <div style={{ fontSize: 18, fontWeight: 600, color: 'var(--success)' }}>{(item.data.alternativeProbability * 100).toFixed(0)}%</div>
                                                </div>
                                            )}
                                            
                                            <p style={{ fontSize: 13, color: 'var(--text-muted)', margin: 0, display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                                                <Zap size={16} style={{ color: 'var(--warning)', flexShrink: 0, marginTop: 2 }} />
                                                {item.data.reasoning}
                                            </p>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    ))}
                    {isTyping && (
                        <div style={{ color: 'var(--text-muted)' }}>
                            <span style={{ color: 'var(--accent)' }}>&gt;</span> Processing...
                        </div>
                    )}
                </div>

                <form onSubmit={handleSubmit} style={{ marginTop: 16, display: 'flex', gap: 8 }}>
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Enter tactical query..."
                        style={{
                            flex: 1,
                            padding: '12px 16px',
                            background: 'var(--bg-elevated)',
                            border: '1px solid var(--border)',
                            borderRadius: 'var(--radius)',
                            color: 'var(--text)',
                            fontSize: 14,
                            fontFamily: 'monospace',
                        }}
                        autoFocus
                    />
                    <button
                        type="submit"
                        style={{
                            padding: '12px 20px',
                            background: 'var(--accent)',
                            color: '#fff',
                            border: 'none',
                            borderRadius: 'var(--radius)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                        }}
                    >
                        <Send size={18} />
                    </button>
                </form>
            </div>
        </div>
    );
};

export default PredictionTerminal;
