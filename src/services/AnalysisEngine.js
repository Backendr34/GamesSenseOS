import { MOCK_DATA } from '../data/mockData';
import { GridService } from './GridService';

export const AnalysisEngine = {

    // Requirement 1: Personalized Insights
    async analyzePlayer(playerName, playerData) {
        const insights = [];
        let confidence = 75;

        // Get real stats if available
        let stats = playerData?.aggregatedStats;
        if (playerData?.dataSource === "mock" && playerName) {
            // Try to fetch real stats
            try {
                const realStats = await GridService.getPlayerStatistics(playerName);
                if (realStats) {
                    console.log("%c [Analysis] Real player stats loaded", "color: green;", realStats);
                    stats = realStats;
                    confidence = 90;
                }
            } catch (e) {
                console.log("%c [Analysis] Could not fetch real stats, using provided data", "color: orange;");
            }
        }

        const alerts = [];

        // Logic for "Duelist Death impact"
        if (stats && stats.deathNoTradeWinRate && stats.deathNoTradeWinRate < 0.3) {
            const lossRate = Math.round((1 - stats.deathNoTradeWinRate) * 100);
            insights.push({
                id: 1,
                type: "critical",
                title: "High Impact Early Death",
                dataPoint: `Win rate is ${100 - lossRate}% when player dies without trade.`,
                recommendation: `Team loses nearly 4 out of 5 rounds (${lossRate}%) when ${playerName} dies 'for free'. Review opening pathing to ensure trade potential.`,
                source: playerData?.dataSource === "live" ? "API Data" : "Mock Data"
            });
            alerts.push({
                severity: "urgent",
                title: `${playerName} early deaths`,
                description: "High impact on round outcomes"
            });
        } else {
            alerts.push({
                severity: "urgent",
                title: "Pistol round strategy",
                description: "0/2 wins · Review required"
            });
        }

        alerts.push({
            severity: "warning",
            title: `${playerName} positioning`,
            description: "Check opening positioning consistency"
        });

        return {
            insights,
            alerts,
            confidence: `${confidence}%`,
            dataSource: playerData?.dataSource || "mock"
        };
    },

    // Requirement 2: Macro Review Agenda
    async generateMatchAgenda(matchData) {
        const agenda = [];

        let stats = matchData.stats;
        if (matchData.dataSource === "live" && matchData.id) {
            // Try to fetch detailed stats
            try {
                const seriesData = await GridService.getSeries(matchData.id);
                if (seriesData) {
                    console.log("%c [Analysis] Real match data loaded", "color: green;", seriesData);
                    stats = seriesData;
                }
            } catch (e) {
                console.log("%c [Analysis] Could not fetch real match stats", "color: orange;");
            }
        }

        // Pistol Rounds Logic
        if (stats && stats.pistolWins === 0) {
            agenda.push({
                phase: "Pistol Rounds",
                issue: "Lost both pistol rounds.",
                action: "Review pistol strat hygiene.",
                source: matchData.dataSource === "live" ? "API Data" : "Mock Data"
            });
        }

        // Eco Logic
        if (stats && stats.forceBuyWins < stats.forceBuyLosses) {
            agenda.push({
                phase: "Eco Management",
                issue: "Ineffective Force Buys",
                action: "Review force-buy vs save criteria. Force buy led to subsequent eco losses.",
                source: matchData.dataSource === "live" ? "API Data" : "Mock Data"
            });
        }

        // Objective Control
        if (stats && stats.orbControl && stats.orbControl.c9 < stats.orbControl.opponent) {
            agenda.push({
                phase: "Ultimate Economy",
                issue: "Low Orb Control",
                action: `Collected only ${stats.orbControl.c9} orbs vs Enemy ${stats.orbControl.opponent}. Prioritize farming orbs.`,
                source: matchData.dataSource === "live" ? "API Data" : "Mock Data"
            });
        }

        return agenda;
    },

    // ============================================================================
    // PREDICTION ALGORITHM - Core Strategy Engine
    // ============================================================================
    
    // Parse game scenario from natural language query
    parseScenario(query) {
        const lowerQuery = query.toLowerCase();
        
        const scenario = {
            gameType: 'valorant', // default
            situationType: null,
            players: { team: 1, enemy: 1 },
            economy: { team: 1, enemy: 1 }, // 1=pistol, 2=buy, 3=eco
            map: 'unknown',
            round: 1,
            objective: null,
            confidence: 0 // 0-100 scale
        };

        let confidenceScore = 0;

        // Detect player counts (e.g., "3v5", "5v3")
        const playerMatch = query.match(/(\d+)v(\d+)/i);
        if (playerMatch) {
            scenario.players.team = parseInt(playerMatch[1]);
            scenario.players.enemy = parseInt(playerMatch[2]);
            confidenceScore += 30;
        }

        // Detect map names
        const maps = ['haven', 'split', 'bind', 'ascent', 'icebox', 'breeze', 'pearl', 'sunset', 'lotus'];
        for (const map of maps) {
            if (lowerQuery.includes(map)) {
                scenario.map = map;
                confidenceScore += 20;
                break;
            }
        }

        // Detect situation types (expanded keywords)
        const situationKeywords = {
            'retake': ['retake', 'retaking', 'retaken'],
            'execute': ['execute', 'executing', 'execution', 'execute site'],
            'anti_eco': ['anti-eco', 'anti eco', 'anti buy', 'antibuy'],
            'pistol': ['pistol', 'pistol round'],
            'save': ['save', 'saving', 'eco save', 'full eco'],
            'full_buy': ['full buy', 'fullbuy', 'full-buy', 'buying full'],
            'eco': ['eco', 'economy', 'eco round'],
            'half_buy': ['half buy', 'half-buy', 'light buy'],
            'post_plant': ['post-plant', 'post plant', 'after plant']
        };

        for (const [type, keywords] of Object.entries(situationKeywords)) {
            for (const keyword of keywords) {
                if (lowerQuery.includes(keyword)) {
                    scenario.situationType = type;
                    confidenceScore += 25;
                    break;
                }
            }
            if (scenario.situationType) break;
        }

        // Detect economy states (more granular)
        const economyKeywords = {
            3: ['full buy', 'fullbuy', 'full-buy', 'full eco buy', 'all buy', 'everybody buy'],
            2: ['light buy', 'half buy', 'half-buy', 'limited buy', 'half eco', 'light'], 
            1: ['eco', 'save', 'pistol', 'anti-buy']
        };

        // Team economy
        if (lowerQuery.includes('team full') || lowerQuery.includes('our full')) {
            scenario.economy.team = 3;
            confidenceScore += 15;
        } else {
            for (const [level, keywords] of Object.entries(economyKeywords)) {
                for (const keyword of keywords) {
                    if (lowerQuery.includes(`team ${keyword}`) || lowerQuery.includes(`our ${keyword}`)) {
                        scenario.economy.team = parseInt(level);
                        confidenceScore += 15;
                        break;
                    }
                }
            }
        }

        // Enemy economy
        if (lowerQuery.includes('enemy full') || lowerQuery.includes('they full') || lowerQuery.includes('opponent full')) {
            scenario.economy.enemy = 3;
            confidenceScore += 15;
        } else if (lowerQuery.includes('enemy eco') || lowerQuery.includes('they eco')) {
            scenario.economy.enemy = 1;
            confidenceScore += 15;
        }

        // Detect objectives
        const objectiveKeywords = {
            'plant_defuse': ['plant', 'defuse', 'bomb', 'spike'],
            'spike_control': ['spike', 'spike control'],
            'site_control': ['site', 'a site', 'b site', 'post-plant', 'post plant']
        };

        for (const [objective, keywords] of Object.entries(objectiveKeywords)) {
            for (const keyword of keywords) {
                if (lowerQuery.includes(keyword)) {
                    scenario.objective = objective;
                    confidenceScore += 10;
                    break;
                }
            }
            if (scenario.objective) break;
        }

        // Final confidence check - require at least one major element (player count, situation, or map)
        if (!playerMatch && !scenario.situationType && scenario.map === 'unknown') {
            confidenceScore = Math.max(0, confidenceScore - 20);
        }

        scenario.confidence = Math.min(100, confidenceScore);
        return scenario;
    },

    // Calculate base success probability based on game state
    calculateBaseProbability(scenario) {
        let probability = 0.5; // baseline
        
        // Player advantage/disadvantage
        const playerDifference = scenario.players.team - scenario.players.enemy;
        if (playerDifference > 0) {
            probability += (playerDifference * 0.08); // +8% per player advantage
        } else if (playerDifference < 0) {
            probability += (playerDifference * 0.12); // -12% per player disadvantage (more significant)
        }

        // Economy advantage
        const economyDiff = scenario.economy.team - scenario.economy.enemy;
        probability += (economyDiff * 0.10); // ±10% per economy tier

        // Clamp between 5% and 95%
        probability = Math.max(0.05, Math.min(0.95, probability));

        return probability;
    },

    // Apply scenario-specific modifiers
    applyScenarioModifiers(baseProbability, scenario) {
        let probability = baseProbability;

        if (!scenario.situationType) {
            // No situation type detected - reduce confidence significantly
            probability = 0.5; // neutral
            return probability;
        }

        switch (scenario.situationType) {
            case 'retake':
                probability *= 0.75;
                break;
            case 'execute':
                probability *= 1.15;
                break;
            case 'anti_eco':
                probability *= 0.8;
                break;
            case 'pistol':
                probability = 0.55;
                break;
            case 'save':
                probability *= 0.7;
                break;
            case 'full_buy':
                probability *= 1.1;
                break;
            case 'eco':
                probability *= 0.6;
                break;
            case 'half_buy':
                probability *= 0.9;
                break;
            case 'post_plant':
                probability *= 0.95;
                break;
        }

        // Map-specific modifiers
        const mapModifiers = {
            'haven': 0.95,
            'split': 1.0,
            'bind': 0.98,
            'ascent': 1.0,
            'icebox': 0.92,
            'breeze': 0.90,
            'pearl': 0.98,
            'sunset': 1.0,
            'lotus': 0.95
        };

        if (scenario.map !== 'unknown') {
            const mapMod = mapModifiers[scenario.map] || 1.0;
            probability *= mapMod;
        }

        return Math.max(0.05, Math.min(0.95, probability));
    },

    // Generate reasoning based on scenario analysis
    generateReasoning(scenario, probability) {
        // If confidence is too low, explain what's needed
        if (scenario.confidence < 30) {
            return `Insufficient scenario data. Please provide: player count (e.g., "3v5"), situation type (retake/execute/pistol/eco), and map name for accurate prediction.`;
        }

        const reasons = [];
        
        const playerDiff = scenario.players.team - scenario.players.enemy;
        if (playerDiff > 0) {
            reasons.push(`Numerical advantage (${scenario.players.team}v${scenario.players.enemy})`);
        } else if (playerDiff < 0) {
            reasons.push(`Playing down in numbers (${scenario.players.team}v${scenario.players.enemy}). Requires excellent coordination.`);
        }

        const economyDiff = scenario.economy.team - scenario.economy.enemy;
        const econNames = ['Eco', 'Light Buy', 'Full Buy'];
        if (economyDiff > 0) {
            reasons.push(`Economy advantage (${econNames[scenario.economy.team - 1]} vs ${econNames[scenario.economy.enemy - 1]})`);
        } else if (economyDiff < 0) {
            reasons.push(`Economy disadvantage. Playing with limited resources.`);
        }

        if (scenario.situationType) {
            const situationNames = {
                'retake': 'Retaking site - defenders hold momentum',
                'execute': 'Coordinated execute - high tempo play',
                'anti_eco': 'Anti-eco strategy - risk vs reward',
                'pistol': 'Pistol round - high variance',
                'save': 'Save round - economy focused',
                'eco': 'Economy round - minimal resources',
                'half_buy': 'Half buy - moderate firepower',
                'full_buy': 'Full buy scenario - maximum firepower',
                'post_plant': 'Post-plant defense - map control critical'
            };
            reasons.push(situationNames[scenario.situationType]);
        }

        if (scenario.map !== 'unknown') {
            reasons.push(`Map: ${scenario.map.charAt(0).toUpperCase() + scenario.map.slice(1)}`);
        }

        return reasons.length > 0 ? reasons.join(' • ') : 'Generic scenario analysis';
    },

    // Calculate alternative strategy with different approach
    calculateAlternative(scenario, probability) {
        let altProbability = probability;
        let altAction = '';

        if (scenario.confidence < 30) {
            return { action: 'Provide more details', probability: 0 };
        }

        const playerDiff = scenario.players.team - scenario.players.enemy;
        
        if (scenario.situationType === 'retake' && playerDiff < 0) {
            altAction = 'Stall & Trade';
            altProbability = Math.min(0.85, probability + 0.20);
        } else if (scenario.situationType === 'execute' && playerDiff > 0) {
            altAction = 'Post-Plant Control';
            altProbability = Math.min(0.90, probability + 0.15);
        } else if (scenario.economy.team < scenario.economy.enemy) {
            altAction = 'Full Eco Save';
            altProbability = 0.30;
        } else if (scenario.situationType === 'pistol') {
            altAction = 'Aggressive Stack';
            altProbability = 0.58;
        } else {
            altAction = 'Conservative Play';
            altProbability = Math.max(0.45, probability - 0.10);
        }

        return { action: altAction, probability: altProbability };
    },

    // Requirement 3: Intelligent Prediction with Algorithm
    async predictOutcome(query) {
        console.log(`%c [Strategy Engine] Analyzing: "${query}"`, "color: cyan; font-weight: bold;");

        // Parse the scenario
        const scenario = this.parseScenario(query);
        console.log("%c [Strategy Engine] Parsed Scenario:", "color: blue;", scenario);

        // Check confidence level
        if (scenario.confidence < 30) {
            console.warn(`%c [Strategy Engine] Low confidence: ${scenario.confidence}%`, "color: orange;");
            const reasoning = this.generateReasoning(scenario, 0);
            return {
                probabilitySuccess: null,
                alternativeAction: null,
                alternativeProbability: null,
                reasoning: reasoning,
                scenario: scenario,
                source: "algorithm",
                confidence: scenario.confidence,
                error: "INSUFFICIENT_DATA",
                suggestion: "Try format: '[count]v[count] [situation] on [map]' (e.g., '3v5 retake on haven full buy vs eco')"
            };
        }

        // Calculate probabilities using algorithm
        const baseProbability = this.calculateBaseProbability(scenario);
        const adjustedProbability = this.applyScenarioModifiers(baseProbability, scenario);
        const reasoning = this.generateReasoning(scenario, adjustedProbability);
        const alternative = this.calculateAlternative(scenario, adjustedProbability);

        console.log(`%c [Strategy Engine] Result: ${(adjustedProbability * 100).toFixed(1)}% (Confidence: ${scenario.confidence}%)`, "color: green; font-weight: bold;");

        return {
            probabilitySuccess: adjustedProbability,
            alternativeAction: alternative.action,
            alternativeProbability: alternative.probability,
            reasoning: reasoning,
            scenario: scenario,
            source: "algorithm",
            confidence: scenario.confidence,
            algorithmDetails: {
                baseProbability: baseProbability,
                playerFactor: (scenario.players.team - scenario.players.enemy) * 0.08,
                economyFactor: (scenario.economy.team - scenario.economy.enemy) * 0.10,
                situationType: scenario.situationType,
                map: scenario.map
            }
        };
    }
};
