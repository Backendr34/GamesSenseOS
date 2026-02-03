export const MOCK_DATA = {
    currentMatch: {
        id: "match_c9_vs_x_001",
        game: "VALORANT",
        team: "Cloud9",
        opponent: "Team X",
        map: "Corrode",
        score: "10-13",
        rounds: [
            { number: 1, winner: "opponent", type: "pistol", details: "Lost pistol" },
            { number: 2, winner: "opponent", type: "force_buy", details: "Unsuccessful force buy, OXY died early" },
            { number: 3, winner: "opponent", type: "eco", details: "Bonus round loss" },
            // ... more rounds structure would be generated here if needed for deeper analysis
        ],
        stats: {
            pistolWins: 0,
            pistolLosses: 2,
            forceBuyWins: 2,
            forceBuyLosses: 5,
            orbControl: { c9: 7, opponent: 11 }
        }
    },
    players: {
        "OXY": {
            name: "OXY",
            role: "Duelist",
            recentMatches: [
                {
                    map: "Split",
                    openingDuels: { won: 12, lost: 8 },
                    deathsWithoutTrade: 15,
                    roundsLostWhenDiedNoTrade: 12, // 12/15 = 80% (approx 78%)
                    kast: 65
                },
                // ... more match history
            ],
            aggregatedStats: {
                deathNoTradeWinRate: 0.22, // 78% loss rate
                averageCombatScore: 245,
            }
        }
    },
    teamStrategies: {
        "3-1-1": {
            map: "Split",
            pistolWinRate: 0.30 // "7/10 times loss"
        }
    },
    lolData: {
        jungler: {
            gankSuccess: {
                top_pre6: 0.22,
                bot_pre6: 0.68
            }
        },
        matchReview: {
            drakeSetup: "Poor vision control",
            economies: "High unspent gold",
            isolatedDeaths: ["23:20 Top", "27:15 Mid"]
        }
    },
    predictionModels: {
        "3v5_retake_haven_c": {
            probabilitySuccess: 0.15,
            alternativeAction: "Save",
            alternativeProbability: 0.60,
            reasoning: "The 3v5 retake had a 15% probability of success. Conceding led to 60% win chance next round."
        },
        "default": {
            probabilitySuccess: 0.45,
            reasoning: "Based on historical average of similar game states."
        }
    }
};
