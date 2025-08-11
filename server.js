const express = require('express');
const axios = require('axios');
const app = express();
const PORT = process.env.PORT || 3000;

app.get('/gamepasses/:userId', async (req, res) => {
    const userId = req.params.userId;

    try {
        console.log(`🔍 Fetching games for user ${userId}...`);
        const gamesResponse = await axios.get(`https://games.roblox.com/v2/users/${userId}/games?sortOrder=Asc&limit=50`);
        const games = gamesResponse.data.data;
        console.log(`✅ Found ${games.length} games`);

        let allPasses = [];

        for (const game of games) {
            console.log(`🎫 Fetching passes for ${game.name} (${game.id})...`);
            try {
                const passesResponse = await axios.get(
                    `https://games.roblox.com/v1/games/${game.id}/game-passes?limit=50&sortOrder=Asc`
                );

                const passes = passesResponse.data.data.map(pass => ({
                    id: pass.id,
                    name: pass.name,
                    price: pass.price || 0
                }));

                allPasses = allPasses.concat(passes);
            } catch (err) {
                console.warn(`⚠️ Could not fetch passes for ${game.name} (${game.id})`);
            }
        }

        // Sort by price (lowest to highest)
        allPasses.sort((a, b) => a.price - b.price);

        res.json({
            userId,
            total: allPasses.length,
            gamepasses: allPasses
        });

    } catch (error) {
        console.error("❌ Error fetching gamepasses:", error.message);
        res.status(500).json({ error: "Failed to fetch gamepasses" });
    }
});

app.listen(PORT, () => {
    console.log(`✅ API is running at http://localhost:${PORT}`);
});
