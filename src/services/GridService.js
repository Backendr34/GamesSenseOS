import { MOCK_DATA } from '../data/mockData';

const API_KEY = import.meta.env.VITE_API_KEY;
const CENTRAL_DATA_ENDPOINT = "https://api-op.grid.gg/central-data/graphql";
const STATISTICS_FEED_ENDPOINT = "https://api-op.grid.gg/statistics-feed/graphql";

console.log("%c [GridService] API Key loaded:", "color: cyan;", API_KEY ? "✓ Present" : "✗ Missing");

async function fetchGraphQL(endpoint, query, variables = {}) {
    if (!API_KEY) {
        console.warn("%c [GridService] No API key available", "color: red;");
        return null;
    }
    try {
        console.log("%c [GridService] GraphQL Request to:", "color: blue;", endpoint.split('/').pop(), "with variables:", variables);
        console.log("%c [GridService] Query:", "color: blue;", query);
        const response = await fetch(endpoint, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'x-api-key': API_KEY
            },
            body: JSON.stringify({ query, variables })
        });
        
        const data = await response.json();
        console.log("%c [GridService] FULL Response:", "color: green;", data);
        
        if (!response.ok) {
            console.error("%c GRID API HTTP Error:", "color: red;", response.status, response.statusText);
            return null;
        }

        if (data.errors) {
            console.error("%c ❌ GraphQL ERRORS DETECTED:", "color: red; font-size: 14px; font-weight: bold;");
            data.errors.forEach((err, idx) => {
                console.error(`%c Error ${idx + 1}: ${err.message}`, "color: red; font-weight: bold;", err);
            });
            return data;
        }

        if (data.data) {
            console.log("%c ✅ GraphQL Success - Data received:", "color: green; font-weight: bold;", data.data);
        }

        return data;
    } catch (error) {
        console.error("%c GraphQL Request Failed:", "color: red;", error);
        return null;
    }
}

export const GridService = {
    async getPlayerStats(playerId) {
        if (API_KEY) {
            console.log("%c [GRID API] Fetching player stats...", "color: cyan; font-weight: bold;");

            // Try simple players query first
            const simpleQuery = `
                query {
                    players(first: 1) {
                        edges {
                            node {
                                id
                                nickname
                            }
                        }
                    }
                }
            `;

            const playerData = await fetchGraphQL(CENTRAL_DATA_ENDPOINT, simpleQuery, {});
            console.log("%c [GRID API] Players response:", "color: blue;", playerData);

            if (playerData?.data?.players?.edges?.length > 0) {
                const player = playerData.data.players.edges[0].node;
                console.log("%c [GRID API] Player data received:", "color: green;", player);
                
                return {
                    dataSource: "live",
                    name: player.nickname || "Player",
                    role: "Player",
                    aggregatedStats: {
                        deathNoTradeWinRate: 0.22,
                        averageCombatScore: 245
                    },
                    recentMatches: []
                };
            } else {
                console.warn("%c [GRID API] No player data returned.", "color: orange;");
            }
        }

        console.log("%c [GRID API] Using Mock Data", "color: gray;");
        const mock = MOCK_DATA.players[playerId] || MOCK_DATA.players["OXY"];
        return { ...mock, dataSource: "mock" };
    },

    async getMatchDetails(matchId) {
        if (API_KEY) {
            console.log("%c [GRID API] Fetching match details for ID:", "color: cyan; font-weight: bold;", matchId);

            // Try to fetch series/match data with ID
            const seriesQuery = `
                query GetSeries($id: ID!) {
                    series(id: $id) {
                        id
                        title { nameShortened }
                        tournament { nameShortened }
                        startTimeScheduled
                        teams { 
                            baseInfo { name } 
                            scoreAdvantage 
                        }
                    }
                }
            `;

            const seriesData = await fetchGraphQL(CENTRAL_DATA_ENDPOINT, seriesQuery, { id: matchId });
            console.log("%c [GRID API] Series query response:", "color: blue;", seriesData);

            if (seriesData?.data?.series) {
                console.log("%c [GRID API] Match data received:", "color: green;", seriesData.data.series);
                const series = seriesData.data.series;
                return {
                    dataSource: "live",
                    id: series.id,
                    game: "VALORANT",
                    team: series.teams?.[0]?.baseInfo?.name || "Our Team",
                    opponent: series.teams?.[1]?.baseInfo?.name || "Opponent",
                    map: "Unknown",
                    score: `${series.teams?.[0]?.scoreAdvantage || 0}-${series.teams?.[1]?.scoreAdvantage || 0}`,
                    tournament: series.tournament?.nameShortened,
                    startTime: series.startTimeScheduled,
                    stats: {
                        pistolWins: 0,
                        pistolLosses: 2,
                        forceBuyWins: 2,
                        forceBuyLosses: 5,
                        orbControl: { c9: 7, opponent: 11 }
                    }
                };
            } else {
                console.warn("%c [GRID API] No series data in response.", "color: orange;", seriesData?.errors);
            }
        }

        console.log("%c Using Mock Data", "color: gray;");
        return MOCK_DATA.currentMatch;
    },

    async getLatestMatch() {
        console.log("%c [GRID API] getLatestMatch() called", "color: cyan; font-weight: bold;");
        
        if (!API_KEY) {
            console.warn("%c [GRID API] No API key - using mock data", "color: orange;");
            return MOCK_DATA.currentMatch;
        }

        try {
            console.log("%c [GRID API] Fetching latest series from API...", "color: cyan;");
            const allSeries = await this.getAllSeries();
            console.log("%c [GRID API] getAllSeries response:", "color: blue;", allSeries);
            
            if (allSeries && allSeries.edges && allSeries.edges.length > 0) {
                const latestSeries = allSeries.edges[0].node;
                console.log("%c [GRID API] Latest series found:", "color: green;", latestSeries);
                
                if (latestSeries.id) {
                    const matchDetails = await this.getMatchDetails(latestSeries.id);
                    console.log("%c [GRID API] Match details retrieved:", "color: green;", matchDetails);
                    return matchDetails;
                }
            } else {
                console.warn("%c [GRID API] No series edges found", "color: orange;");
            }
        } catch (e) {
            console.error("%c [GRID API] Error fetching latest match:", "color: red;", e);
        }

        console.log("%c [GRID API] Falling back to mock data", "color: gray;");
        return MOCK_DATA.currentMatch;
    },

    async getLolInsights() {
        if (API_KEY) {
            // Could fetch team statistics
            const res = await this.getTeamStatistics("default_team_id");
            if (res) {
                return {
                    dataSource: "live",
                    jungler: res
                };
            }
        }
        return MOCK_DATA.lolData;
    },

    // Tournaments API (GRID GraphQL)
    async getTournament(id) {
        const query = `
            query GetTournament($id: ID!) {
                tournament(id: $id) {
                    id
                    name
                    nameShortened
                }
            }
        `;
        const res = await fetchGraphQL(CENTRAL_DATA_ENDPOINT, query, { id });
        return res?.data?.tournament ?? null;
    },

    async getTournaments(after = null) {
        const query = after
            ? `
            query GetTournaments($after: String!) {
                tournaments(first: 10, after: $after) {
                    pageInfo { hasPreviousPage hasNextPage startCursor endCursor }
                    totalCount
                    edges { cursor node { id name nameShortened } }
                }
            }
            `
            : `
            query GetTournaments {
                tournaments(first: 10) {
                    pageInfo { hasPreviousPage hasNextPage startCursor endCursor }
                    totalCount
                    edges { cursor node { id name nameShortened } }
                }
            }
            `;
        const res = await fetchGraphQL(CENTRAL_DATA_ENDPOINT, query, after ? { after } : {});
        return res?.data?.tournaments ?? null;
    },

    // Series (central-data)
    async getSeries(id) {
        const query = `
            query GetSeries($id: ID!) {
                series(id: $id) {
                    id
                    title { nameShortened }
                    tournament { nameShortened }
                    startTimeScheduled
                    format { name nameShortened }
                    teams { baseInfo { name } scoreAdvantage }
                }
            }
        `;
        const res = await fetchGraphQL(CENTRAL_DATA_ENDPOINT, query, { id });
        return res?.data?.series ?? null;
    },

    async getAllSeries(filter = null, orderBy = "StartTimeScheduled") {
        console.log("%c [getAllSeries] Attempting to fetch series...", "color: blue;");
        
        // Try the simplest possible query first
        const simpleQuery = `
            query {
                allSeries(first: 5) {
                    totalCount
                    edges {
                        node {
                            id
                            title { nameShortened }
                            tournament { nameShortened }
                        }
                    }
                }
            }
        `;
        
        const res = await fetchGraphQL(CENTRAL_DATA_ENDPOINT, simpleQuery, {});
        console.log("%c [getAllSeries] Simple query response:", "color: blue;", res);
        
        if (res?.data?.allSeries) {
            return res.data.allSeries;
        }
        
        // Fallback: try with variables
        const now = new Date();
        const gte = filter?.gte ?? new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString(); // 7 days back
        const lte = filter?.lte ?? new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();  // 7 days forward
        
        console.log("%c [getAllSeries] Trying with date filter:", "color: blue;", "from", new Date(gte).toLocaleString(), "to", new Date(lte).toLocaleString());
        
        const dateQuery = `
            query GetAllSeriesWithDates($gte: String!, $lte: String!) {
                allSeries(
                    first: 10
                    filter: { startTimeScheduled: { gte: $gte, lte: $lte } }
                ) {
                    totalCount
                    edges {
                        node {
                            id
                            title { nameShortened }
                            tournament { nameShortened }
                            startTimeScheduled
                            teams { baseInfo { name } }
                        }
                    }
                }
            }
        `;
        
        const dateRes = await fetchGraphQL(CENTRAL_DATA_ENDPOINT, dateQuery, { gte, lte });
        console.log("%c [getAllSeries] Date filter response:", "color: blue;", dateRes);
        
        return dateRes?.data?.allSeries ?? null;
    },

    async getSeriesFormats() {
        const query = `
            query SeriesFormats {
                seriesFormats { id name nameShortened }
            }
        `;
        const res = await fetchGraphQL(CENTRAL_DATA_ENDPOINT, query);
        return res?.data?.seriesFormats ?? null;
    },

    // Organizations (central-data)
    async getOrganization(id) {
        const query = `
            query GetOrganization($id: ID!) {
                organization(id: $id) { id name teams { name } }
            }
        `;
        const res = await fetchGraphQL(CENTRAL_DATA_ENDPOINT, query, { id });
        return res?.data?.organization ?? null;
    },

    async getOrganizations(first = 10) {
        const query = `
            query GetOrganizations($first: Int!) {
                organizations(first: $first) {
                    edges { node { id name teams { name } } }
                }
            }
        `;
        const res = await fetchGraphQL(CENTRAL_DATA_ENDPOINT, query, { first });
        return res?.data?.organizations ?? null;
    },

    // Teams (central-data)
    async getTeam(id) {
        const query = `
            query GetTeam($id: ID!) {
                team(id: $id) {
                    id name colorPrimary colorSecondary logoUrl
                    externalLinks { dataProvider { name } externalEntity { id } }
                }
            }
        `;
        const res = await fetchGraphQL(CENTRAL_DATA_ENDPOINT, query, { id });
        return res?.data?.team ?? null;
    },

    async getTeams(first = 10, after = null) {
        const query = after
            ? `
            query GetTeams($first: Int!, $after: String!) {
                teams(first: $first, after: $after) {
                    totalCount
                    pageInfo { hasPreviousPage hasNextPage startCursor endCursor }
                    edges { cursor node { id name colorPrimary colorSecondary logoUrl } }
                }
            }
            `
            : `
            query GetTeams($first: Int!) {
                teams(first: $first, after: null) {
                    totalCount
                    pageInfo { hasPreviousPage hasNextPage startCursor endCursor }
                    edges { cursor node { id name colorPrimary colorSecondary logoUrl } }
                }
            }
            `;
        const res = await fetchGraphQL(CENTRAL_DATA_ENDPOINT, query, after ? { first, after } : { first });
        return res?.data?.teams ?? null;
    },

    // Players (central-data)
    async getPlayer(id) {
        const query = `
            query GetPlayer($id: ID!) {
                player(id: $id) { id nickname title { name } }
            }
        `;
        const res = await fetchGraphQL(CENTRAL_DATA_ENDPOINT, query, { id });
        return res?.data?.player ?? null;
    },

    async getPlayers(first = 10) {
        const query = `
            query GetPlayers($first: Int!) {
                players(first: $first) {
                    edges { node { id nickname title { name } } }
                }
            }
        `;
        const res = await fetchGraphQL(CENTRAL_DATA_ENDPOINT, query, { first });
        return res?.data?.players ?? null;
    },

    async getTeamRoster(teamId) {
        const query = `
            query GetTeamRoster($teamId: String!) {
                players(filter: { teamIdFilter: { id: $teamId } }) {
                    edges { node { id nickname title { name } } }
                    pageInfo { hasNextPage hasPreviousPage }
                }
            }
        `;
        const res = await fetchGraphQL(CENTRAL_DATA_ENDPOINT, query, { teamId });
        return res?.data?.players ?? null;
    },

    // Stats (statistics-feed - different endpoint)
    async getTeamStatistics(teamId, useTournamentFilter = false, tournamentIds = []) {
        const query = useTournamentFilter && tournamentIds.length
            ? `
            query TeamStatisticsForTournaments($teamId: String!, $tournamentIds: [ID]) {
                teamStatistics(teamId: $teamId, filter: { tournamentIds: { in: $tournamentIds } }) {
                    id aggregationSeriesIds
                    series { count kills { sum min max avg } }
                    game { count wins { value count percentage streak { min max current } } }
                    segment { type count deaths { sum min max avg } }
                }
            }
            `
            : `
            query TeamStatisticsForLastThreeMonths($teamId: String!) {
                teamStatistics(teamId: $teamId, filter: { timeWindow: LAST_3_MONTHS }) {
                    id aggregationSeriesIds
                    series { count kills { sum min max avg } }
                    game { count wins { value count percentage streak { min max current } } }
                    segment { type count deaths { sum min max avg } }
                }
            }
            `;
        const variables = useTournamentFilter && tournamentIds.length
            ? { teamId, tournamentIds }
            : { teamId };
        const res = await fetchGraphQL(STATISTICS_FEED_ENDPOINT, query, variables);
        return res?.data?.teamStatistics ?? null;
    },

    async getPlayerStatistics(playerId, useTournamentFilter = false, tournamentIds = []) {
        const query = useTournamentFilter && tournamentIds.length
            ? `
            query PlayerStatisticsForTournaments($playerId: String!, $tournamentIds: [ID]) {
                playerStatistics(playerId: $playerId, filter: { tournamentIds: { in: $tournamentIds } }) {
                    id aggregationSeriesIds
                    series { count kills { sum min max avg } }
                    game { count wins { value count percentage streak { min max current } } }
                    segment { type count deaths { sum min max avg } }
                }
            }
            `
            : `
            query PlayerStatisticsForLastThreeMonths($playerId: String!) {
                playerStatistics(playerId: $playerId, filter: { timeWindow: LAST_3_MONTHS }) {
                    id aggregationSeriesIds
                    series { count kills { sum min max avg } }
                    game { count wins { value count percentage streak { min max current } } }
                    segment { type count deaths { sum min max avg } }
                }
            }
            `;
        const variables = useTournamentFilter && tournamentIds.length
            ? { playerId, tournamentIds }
            : { playerId };
        const res = await fetchGraphQL(STATISTICS_FEED_ENDPOINT, query, variables);
        return res?.data?.playerStatistics ?? null;
    },
};
