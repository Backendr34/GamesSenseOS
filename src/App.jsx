import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import PlayerInsights from './pages/PlayerInsights';
import MatchReview from './pages/MatchReview';
import PredictionTerminal from './pages/PredictionTerminal';
import Tournaments from './pages/Tournaments';
import Series from './pages/Series';
import Organizations from './pages/Organizations';
import Teams from './pages/Teams';
import Players from './pages/Players';
import Stats from './pages/Stats';

function App() {
    return (
        <Router>
            <Layout>
                <Routes>
                    <Route path="/" element={<Dashboard />} />
                    <Route path="/tournaments" element={<Tournaments />} />
                    <Route path="/series" element={<Series />} />
                    <Route path="/organizations" element={<Organizations />} />
                    <Route path="/teams" element={<Teams />} />
                    <Route path="/players" element={<Players />} />
                    <Route path="/stats" element={<Stats />} />
                    <Route path="/insights" element={<PlayerInsights />} />
                    <Route path="/review" element={<MatchReview />} />
                    <Route path="/predict" element={<PredictionTerminal />} />
                </Routes>
            </Layout>
        </Router>
    );
}

export default App;
