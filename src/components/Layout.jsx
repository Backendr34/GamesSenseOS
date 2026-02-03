import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, User, FileText, Cpu, Trophy, Tv, Building2, Users, BarChart3, UserCircle } from 'lucide-react';

const Layout = ({ children }) => {
    const location = useLocation();

    const nav = [
        { to: '/', label: 'Dashboard', icon: Home },
        { to: '/tournaments', label: 'Tournaments', icon: Trophy },
        { to: '/series', label: 'Series', icon: Tv },
        { to: '/organizations', label: 'Organizations', icon: Building2 },
        { to: '/teams', label: 'Teams', icon: Users },
        { to: '/players', label: 'Players', icon: UserCircle },
        { to: '/stats', label: 'Stats', icon: BarChart3 },
        { to: '/insights', label: 'Player Analysis', icon: User },
        { to: '/review', label: 'Match Review', icon: FileText },
        { to: '/predict', label: 'Strategy Engine', icon: Cpu },
    ];

    return (
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <header
                style={{
                    background: 'var(--bg-card)',
                    borderBottom: '1px solid var(--border)',
                    padding: '0 24px',
                    height: 56,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    flexShrink: 0,
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center', gap: 32 }}>
                    <span style={{ fontFamily: 'var(--font-heading)', fontWeight: 700, fontSize: 18, color: 'var(--text)' }}>
                        C9 Coach
                    </span>
                    <nav style={{ display: 'flex', gap: 4 }}>
                        {nav.map(({ to, label, icon: Icon }) => {
                            const active = location.pathname === to;
                            return (
                                <NavLink
                                    key={to}
                                    to={to}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: 8,
                                        padding: '8px 14px',
                                        borderRadius: 'var(--radius)',
                                        fontSize: 14,
                                        fontWeight: 500,
                                        color: active ? 'var(--text)' : 'var(--text-muted)',
                                        background: active ? 'var(--accent-soft)' : 'transparent',
                                        textDecoration: 'none',
                                    }}
                                >
                                    <Icon size={18} strokeWidth={2} />
                                    {label}
                                </NavLink>
                            );
                        })}
                    </nav>
                </div>
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 8,
                        fontSize: 12,
                        color: 'var(--text-muted)',
                    }}
                >
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--success)' }} />
                    Connected
                </div>
            </header>

            <main style={{ flex: 1, padding: 24, overflow: 'auto' }}>
                {children}
            </main>
        </div>
    );
};

export default Layout;
