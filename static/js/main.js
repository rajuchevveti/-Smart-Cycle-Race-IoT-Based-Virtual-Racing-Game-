document.addEventListener('DOMContentLoaded', () => {
    // --- DOM Element References ---
    const rpmValueEl = document.getElementById('rpm-value');
    const speedValueEl = document.getElementById('speed-value');
    const distanceValueEl = document.getElementById('distance-value');
    const lapValueEl = document.getElementById('lap-value');
    const rpmSlider = document.getElementById('rpm-slider');
    const leaderboardList = document.getElementById('leaderboard-list');
    const speedNeedle = document.getElementById('speed-needle');
    const rpmNeedle = document.getElementById('rpm-needle');
    const carIcon = document.getElementById('car-icon');
    const trackProgress = document.getElementById('track-progress');
    
    // NEW: Overlay elements
    const countdownOverlay = document.getElementById('race-countdown-overlay');
    const countdownText = document.getElementById('countdown-text');
    const raceOverOverlay = document.getElementById('race-over-overlay');
    const winnerNameEl = document.getElementById('winner-name');
    const restartButton = document.getElementById('restart-button');

    // --- Game State & Configuration ---
    let players = {};
    const MY_PLAYER_ID = "Player 1";
    const TRACK_LENGTH = 1000;
    const RACE_LAPS = 3;

    let gameState = 'pre-race'; // 'pre-race', 'racing', 'finished'
    let winner = null;
    let usingManualControl = false;
    let lastTime = Date.now();

    // --- Core Update Functions (These remain mostly the same) ---
    function updateUI() { /* ... no changes here ... */ }
    function updateGauges(player) { /* ... no changes here ... */ }
    function updateMinimap(player) { /* ... no changes here ... */ }
    function updateLeaderboard() { /* ... no changes here ... */ }
    
    // --- Game Loop for Physics & Win Condition ---
    function gameLoop() {
        if (gameState !== 'racing') {
            requestAnimationFrame(gameLoop);
            return; // Don't update physics if race isn't active
        }

        const now = Date.now();
        const deltaTime = (now - lastTime) / 1000;
        lastTime = now;

        for (const playerId in players) {
            const p = players[playerId];
            p.speed = p.rpm * 0.45;
            const speedInMetersPerSecond = p.speed * (1000 / 3600);
            p.distance += speedInMetersPerSecond * deltaTime;
            p.lap = Math.floor(p.distance / TRACK_LENGTH) + 1;

            // NEW: Check for a winner
            if (!winner && p.lap > RACE_LAPS) {
                declareWinner(p);
            }
        }

        if (players[MY_PLAYER_ID]) {
             updateUI();
        }
        requestAnimationFrame(gameLoop);
    }

    // --- NEW: Race State Functions ---
    function startRace() {
        let count = 3;
        countdownText.textContent = count;
        countdownOverlay.classList.remove('hidden');

        const countdownInterval = setInterval(() => {
            count--;
            if (count > 0) {
                countdownText.textContent = count;
            } else {
                countdownText.textContent = 'GO!';
            }
            
            if (count <= -1) {
                clearInterval(countdownInterval);
                countdownOverlay.classList.add('hidden');
                gameState = 'racing';
                lastTime = Date.now(); // Start the timer
            }
        }, 1000);
    }
    
    function declareWinner(player) {
        winner = player;
        gameState = 'finished';
        countdownOverlay.classList.add('hidden'); // <-- ADD THIS LINE
        winnerNameEl.textContent = winner.id;
        raceOverOverlay.classList.remove('hidden');
    }

    function resetGame() {
        window.location.reload(); // Simple way to restart
    }

    // --- Data Handling & CPU Simulation (These also remain the same) ---
    async function fetchData() { /* ... no changes here ... */ }
    function simulateCPU() { /* ... no changes here ... */ }

    // --- Event Listeners & Initialization ---
    rpmSlider.addEventListener('input', (e) => { /* ... no changes here ... */ });
    rpmSlider.addEventListener('change', () => { /* ... no changes here ... */ });
    restartButton.addEventListener('click', resetGame);
    
    // Start all processes
    setInterval(fetchData, 1000);
    setInterval(simulateCPU, 500);
    requestAnimationFrame(gameLoop);

    // KICK OFF THE RACE!
    startRace();
    
    // --- (Paste in the unchanged functions from your old file below) ---
    function updateUI() {
        const me = players[MY_PLAYER_ID];
        if (!me) return;
        rpmValueEl.innerText = me.rpm;
        speedValueEl.innerText = Math.floor(me.speed);
        distanceValueEl.innerText = Math.floor(me.distance);
        lapValueEl.innerText = `${Math.min(me.lap, RACE_LAPS)} / ${RACE_LAPS}`; // Clamp lap display
        updateGauges(me);
        updateMinimap(me);
        updateLeaderboard();
    }
    function updateGauges(player) {
        const maxSpeed = 100;
        const speedPercent = Math.min(player.speed / maxSpeed, 1);
        const speedRotation = -135 + (speedPercent * 270);
        speedNeedle.style.transform = `rotate(${speedRotation}deg)`;
        const maxRpm = 250;
        const rpmPercent = Math.min(player.rpm / maxRpm, 1);
        const rpmRotation = -135 + (rpmPercent * 270);
        rpmNeedle.style.transform = `rotate(${rpmRotation}deg)`;
    }
    function updateMinimap(player) {
        const progressPercent = (player.distance % TRACK_LENGTH) / TRACK_LENGTH;
        const carPosition = progressPercent * 100;
        carIcon.style.left = `${carPosition}%`;
        trackProgress.style.width = `${carPosition}%`;
    }
    function updateLeaderboard() {
        const sortedPlayers = Object.values(players).sort((a, b) => b.distance - a.distance);
        leaderboardList.innerHTML = '';
        sortedPlayers.forEach((player, index) => {
            const li = document.createElement('li');
            if (player.id === MY_PLAYER_ID) { li.className = 'player-1'; }
            li.innerHTML = `<span>${index + 1}</span><p>${player.id}</p><small>${Math.floor(player.speed)} km/h</small>`;
            leaderboardList.appendChild(li);
        });
    }
    async function fetchData() {
        if (usingManualControl || gameState !== 'racing') return;
        try {
            const response = await fetch('/data');
            const data = await response.json();
            for (const playerId in data) {
                if (!players[playerId]) { players[playerId] = { id: playerId, rpm:0, distance: 0, lap: 1 }; }
                players[playerId].rpm = data[playerId].rpm;
            }
        } catch (error) { console.error("Failed to fetch data:", error); }
    }
    function simulateCPU() {
        if (gameState !== 'racing') return;
        if (!players['CPU 1']) players['CPU 1'] = { id: 'CPU 1', rpm: 0, distance: 0, lap: 1 };
        if (!players['CPU 2']) players['CPU 2'] = { id: 'CPU 2', rpm: 0, distance: 0, lap: 1 };
        const time = Date.now() / 1000;
        players['CPU 1'].rpm = Math.floor(90 + Math.sin(time * 0.5) * 15);
        players['CPU 2'].rpm = Math.floor(85 + Math.cos(time * 0.8) * 20);
    }
    rpmSlider.addEventListener('input', (e) => {
        usingManualControl = true;
        if(players[MY_PLAYER_ID] && gameState === 'racing') { players[MY_PLAYER_ID].rpm = parseInt(e.target.value); }
    });
    rpmSlider.addEventListener('change', () => { setTimeout(() => { usingManualControl = false; }, 3000); });
});