// Game state
let blueScore = 0;
let redScore = 0;
let bluePenalties = 0;
let redPenalties = 0;

// Timer state
let timerInterval = null;
let timeRemaining = 180; // 3 minutes in seconds
let isRunning = false;
let roundTime = 180; // 3 minutes default
let restTime = 60; // 1 minute default
let isRestMode = false;
let roundsCompleted = 0; // Track number of rounds completed

// Combat mode state
let combatMode = 'sanda'; // 'sanda' or 'shuaijiao'
let maxRounds = 2; // Default for Sanda
let currentRound = 1;

// Tournament state
let currentMatchId = null; // Unique ID for current match to prevent duplicate saves
let scoreEvents = []; // Timeline of scoring events for current match
let matchStartTime = null; // Timestamp when match timer first started
let matchEndTime = null; // Timestamp when match ended

// Initialize scores from display
function init() {
    updateScoreDisplay();
    updatePenaltyDisplay();
    updateTimerDisplay();
    updateModeDisplay();
    setupPlayerNameEditing();
    setupLogoUpload();
    setupHistoryButton();
}

// Setup player name editing without affecting scores
function setupPlayerNameEditing() {
    const blueNameEl = document.getElementById('bluePlayerName');
    const redNameEl = document.getElementById('redPlayerName');
    const weightClassEl = document.getElementById('weightClass');
    const categoryEl = document.getElementById('category');
    const logoTextEl = document.getElementById('logoText');

    // Prevent any key events from bubbling
    [blueNameEl, redNameEl, weightClassEl, categoryEl, logoTextEl].forEach(el => {
        el.addEventListener('keydown', function(e) {
            e.stopPropagation();
        });

        el.addEventListener('input', function(e) {
            e.stopPropagation();
        });

        el.addEventListener('blur', function() {
            saveState();
        });
    });
}

// Setup logo upload functionality
function setupLogoUpload() {
    const logoImage = document.getElementById('logoImage');
    const logoFileInput = document.getElementById('logoFileInput');

    // Click on logo to open file picker
    logoImage.addEventListener('click', function() {
        logoFileInput.click();
    });

    // Handle file selection
    logoFileInput.addEventListener('change', function(e) {
        const file = e.target.files[0];
        if (file && file.type.startsWith('image/')) {
            const reader = new FileReader();
            reader.onload = function(event) {
                const imageDataUrl = event.target.result;
                logoImage.src = imageDataUrl;
                saveState();
            };
            reader.readAsDataURL(file);
        }
    });
}

// Score management
function addPoints(player, points) {
    if (player === 'blue') {
        blueScore += points;
    } else {
        redScore += points;
    }
    recordScoreEvent(player, points);
    updateScoreDisplay();
}

function removePoints(player, points) {
    const oldScore = player === 'blue' ? blueScore : redScore;
    if (player === 'blue') {
        blueScore = Math.max(0, blueScore - points);
    } else {
        redScore = Math.max(0, redScore - points);
    }
    const newScore = player === 'blue' ? blueScore : redScore;
    if (newScore < oldScore) {
        recordScoreEvent(player, -(oldScore - newScore));
    }
    updateScoreDisplay();
}

function addWarning(player) {
    if (player === 'blue') {
        bluePenalties++;
        redScore++; // Add 1 point to opponent
        recordScoreEvent('red', 1);
    } else {
        redPenalties++;
        blueScore++; // Add 1 point to opponent
        recordScoreEvent('blue', 1);
    }
    updatePenaltyDisplay();
    updateScoreDisplay();
}

function removeWarning(player) {
    if (player === 'blue') {
        if (bluePenalties > 0) {
            bluePenalties--;
            redScore = Math.max(0, redScore - 1); // Remove 1 point from opponent
            recordScoreEvent('red', -1);
        }
    } else {
        if (redPenalties > 0) {
            redPenalties--;
            blueScore = Math.max(0, blueScore - 1); // Remove 1 point from opponent
            recordScoreEvent('blue', -1);
        }
    }
    updatePenaltyDisplay();
    updateScoreDisplay();
}

function recordScoreEvent(player, pointsChange) {
    const round = isRestMode ? roundsCompleted : (roundsCompleted || 1);
    const secondsElapsed = isRestMode ? roundTime : (roundTime - timeRemaining);
    scoreEvents.push({
        player,
        pointsChange,
        round,
        secondsElapsed,
        timestamp: Date.now()
    });
}

function updateScoreDisplay() {
    document.getElementById('blueScore').textContent = blueScore;
    document.getElementById('redScore').textContent = redScore;
}

function updatePenaltyDisplay() {
    document.getElementById('bluePenalties').textContent = bluePenalties;
    document.getElementById('redPenalties').textContent = redPenalties;
}

// Timer management
function updateTimerDisplay() {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    document.getElementById('timerDisplay').textContent =
        `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function startTimer() {
    if (isRunning) return;

    // Record match start time on first start
    if (!matchStartTime) {
        matchStartTime = Date.now();
    }

    // If starting timer in combat mode and no rounds yet, count as first round
    if (!isRestMode && roundsCompleted === 0) {
        roundsCompleted = 1;
    }

    isRunning = true;
    timerInterval = setInterval(() => {
        if (timeRemaining > 0) {
            timeRemaining--;
            updateTimerDisplay();
        } else {
            // Timer reached 0:00 - play beep and switch mode
            playBeep();
            autoSwitchMode();
        }
    }, 1000);
}

function autoSwitchMode() {
    // Automatically switch between round and rest mode
    if (isRestMode) {
        // Rest finished, switch to round
        isRestMode = false;
        timeRemaining = roundTime;
        roundsCompleted++;
        currentRound++;
    } else {
        // Round finished, switch to rest
        isRestMode = true;
        timeRemaining = restTime;
    }
    updateTimerDisplay();
    updateModeDisplay();
    saveState();
}

function pauseTimer() {
    isRunning = false;
    if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
    }
}

function resetTimer() {
    showConfirmResetModal();
}

function closeConfirmResetModal() {
    document.getElementById('confirmResetModal').classList.remove('active');
}

function confirmResetTimer() {
    pauseTimer();
    isRestMode = false;
    timeRemaining = roundTime;
    updateTimerDisplay();
    updateModeDisplay();
    closeConfirmResetModal();
}

function switchToRound() {
    pauseTimer();
    isRestMode = false;
    timeRemaining = roundTime;
    updateTimerDisplay();
    updateModeDisplay();
}

function switchToRest() {
    pauseTimer();
    isRestMode = true;
    timeRemaining = restTime;
    updateTimerDisplay();
    updateModeDisplay();
}

function updateModeDisplay() {
    const timerDisplay = document.getElementById('timerDisplay');
    const modeDisplay = document.getElementById('timerMode');

    if (isRestMode) {
        timerDisplay.style.background = '#FF8800';
        modeDisplay.textContent = 'DESCANSO';
        modeDisplay.style.color = '#FF8800';
    } else {
        timerDisplay.style.background = 'black';
        modeDisplay.textContent = `Asalto ${currentRound}/${maxRounds}`;
        modeDisplay.style.color = '#0000CC';
    }
}

function playBeep() {
    // Create audio context for beep sound
    const audioContext = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);

    oscillator.frequency.value = 800;
    oscillator.type = 'sine';

    gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.5);
}

// Click on timer to edit
document.getElementById('timerDisplay').addEventListener('click', function() {
    if (isRunning) {
        return; // Don't allow editing while running
    }
    openTimerModal();
});

function openTimerModal() {
    // Populate modal with current times in m:s format
    const roundMinutes = Math.floor(roundTime / 60);
    const roundSeconds = roundTime % 60;
    const restMinutes = Math.floor(restTime / 60);
    const restSeconds = restTime % 60;

    document.getElementById('modalRoundTime').value = `${roundMinutes}:${roundSeconds.toString().padStart(2, '0')}`;
    document.getElementById('modalRestTime').value = `${restMinutes}:${restSeconds.toString().padStart(2, '0')}`;
    document.getElementById('combatMode').value = combatMode;

    // Show modal
    document.getElementById('timerModal').classList.add('active');
}

function closeTimerModal() {
    document.getElementById('timerModal').classList.remove('active');
}

function saveTimerSettings() {
    // Get values from modal
    const roundTimeStr = document.getElementById('modalRoundTime').value;
    const restTimeStr = document.getElementById('modalRestTime').value;
    const combatModeSelect = document.getElementById('combatMode').value;

    // Parse round time (m:s format)
    const roundTimeParts = roundTimeStr.split(':');
    const roundMinutes = parseInt(roundTimeParts[0]) || 0;
    const roundSeconds = parseInt(roundTimeParts[1]) || 0;
    roundTime = roundMinutes * 60 + roundSeconds;

    // Parse rest time (m:s format)
    const restTimeParts = restTimeStr.split(':');
    const restMinutes = parseInt(restTimeParts[0]) || 0;
    const restSeconds = parseInt(restTimeParts[1]) || 0;
    restTime = restMinutes * 60 + restSeconds;

    // Update combat mode
    combatMode = combatModeSelect;
    maxRounds = combatMode === 'sanda' ? 2 : 2; // Both have 2 rounds, but Sanda can have a third

    // Update current timer if not running
    if (!isRunning) {
        timeRemaining = isRestMode ? restTime : roundTime;
        updateTimerDisplay();
    }

    // Close modal
    closeTimerModal();

    // Save to localStorage
    saveState();
}

// Show Save and Reset Modal
function showSaveAndResetModal() {
    document.getElementById('saveAndResetModal').classList.add('active');
}

function closeSaveAndResetModal() {
    document.getElementById('saveAndResetModal').classList.remove('active');
}

function confirmSaveAndReset() {
    // Save current match to history
    saveCombatData();

    // Reset match-specific data (keep settings)
    blueScore = 0;
    redScore = 0;
    bluePenalties = 0;
    redPenalties = 0;
    scoreEvents = [];
    matchStartTime = null;
    matchEndTime = null;
    roundsCompleted = 0;
    currentRound = 1;
    currentMatchId = null;

    // Reset player names
    document.getElementById('bluePlayerName').textContent = 'COMPETIDOR AZUL';
    document.getElementById('redPlayerName').textContent = 'COMPETIDOR ROJO';

    // Reset timer to combat mode
    isRestMode = false;
    timeRemaining = roundTime;
    pauseTimer();

    // Update displays
    updateScoreDisplay();
    updatePenaltyDisplay();
    updateTimerDisplay();
    updateModeDisplay();

    // Save state (preserves settings, resets match data)
    saveState();

    // Close modal
    closeSaveAndResetModal();
}

// Close modals when clicking outside
document.getElementById('timerModal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeTimerModal();
    }
});

document.getElementById('saveAndResetModal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeSaveAndResetModal();
    }
});

// Keyboard shortcuts
document.addEventListener('keydown', function(event) {
    // Blue player controls
    if (event.key === 'q') addPoints('blue', 1);
    if (event.key === 'w') addPoints('blue', 3);
    if (event.key === 'e') addWarning('blue');
    if (event.key === 'a') removePoints('blue', 1);
    if (event.key === 's') removePoints('blue', 3);
    if (event.key === 'd') removeWarning('blue');

    // Red player controls
    if (event.key === 'u') addPoints('red', 1);
    if (event.key === 'i') addPoints('red', 3);
    if (event.key === 'o') addWarning('red');
    if (event.key === 'j') removePoints('red', 1);
    if (event.key === 'k') removePoints('red', 3);
    if (event.key === 'l') removeWarning('red');

    // Timer controls
    if (event.key === ' ') {
        event.preventDefault();
        if (isRunning) {
            pauseTimer();
        } else {
            startTimer();
        }
    }
    if (event.key === 'r') showConfirmResetModal();
    if (event.key === 'Escape') showSaveAndResetModal();
});

// Save state to localStorage
function saveState() {
    const state = {
        blueScore,
        redScore,
        bluePenalties,
        redPenalties,
        bluePlayerName: document.getElementById('bluePlayerName').textContent,
        redPlayerName: document.getElementById('redPlayerName').textContent,
        weightClass: document.getElementById('weightClass').textContent,
        category: document.getElementById('category').textContent,
        logoText: document.getElementById('logoText').textContent,
        logoImage: document.getElementById('logoImage').src,
        roundTime,
        restTime,
        isRestMode,
        timeRemaining,
        roundsCompleted,
        currentRound,
        currentMatchId,
        scoreEvents,
        matchStartTime,
        matchEndTime,
        combatMode
    };
    localStorage.setItem('kungfuCounter', JSON.stringify(state));
}

// Load state from localStorage
function loadState() {
    const saved = localStorage.getItem('kungfuCounter');
    if (saved) {
        const state = JSON.parse(saved);
        blueScore = state.blueScore || 0;
        redScore = state.redScore || 0;
        bluePenalties = state.bluePenalties || 0;
        redPenalties = state.redPenalties || 0;

        if (state.bluePlayerName) {
            document.getElementById('bluePlayerName').textContent = state.bluePlayerName;
        }
        if (state.redPlayerName) {
            document.getElementById('redPlayerName').textContent = state.redPlayerName;
        }
        if (state.weightClass) {
            document.getElementById('weightClass').textContent = state.weightClass;
        }
        if (state.category) {
            document.getElementById('category').textContent = state.category;
        }
        if (state.logoText) {
            document.getElementById('logoText').textContent = state.logoText;
        }
        if (state.logoImage) {
            document.getElementById('logoImage').src = state.logoImage;
        }
        if (state.roundTime) {
            roundTime = state.roundTime;
        }
        if (state.restTime) {
            restTime = state.restTime;
        }
        if (state.isRestMode !== undefined) {
            isRestMode = state.isRestMode;
        }
        if (state.timeRemaining !== undefined) {
            timeRemaining = state.timeRemaining;
        } else {
            timeRemaining = isRestMode ? restTime : roundTime;
        }
        if (state.roundsCompleted !== undefined) {
            roundsCompleted = state.roundsCompleted;
        }
        if (state.currentRound !== undefined) {
            currentRound = state.currentRound;
        }
        if (state.currentMatchId !== undefined) {
            currentMatchId = state.currentMatchId;
        }
        if (state.scoreEvents !== undefined) {
            scoreEvents = state.scoreEvents;
        }
        if (state.matchStartTime !== undefined) {
            matchStartTime = state.matchStartTime;
        }
        if (state.matchEndTime !== undefined) {
            matchEndTime = state.matchEndTime;
        }
        if (state.combatMode !== undefined) {
            combatMode = state.combatMode;
            maxRounds = combatMode === 'sanda' ? 2 : 2;
        }

        updateScoreDisplay();
        updatePenaltyDisplay();
        updateModeDisplay();
    }
}

// Auto-save on changes
setInterval(saveState, 2000);

// Initialize on load
window.addEventListener('load', function() {
    loadState();
    init();
});

// Reset match function
function resetMatch() {
    if (confirm('¿Reiniciar el combate?')) {
        blueScore = 0;
        redScore = 0;
        bluePenalties = 0;
        redPenalties = 0;
        scoreEvents = [];
        matchStartTime = null;
        matchEndTime = null;
        updateScoreDisplay();
        updatePenaltyDisplay();
        resetTimer();
    }
}


// Save combat data function - saves current match to history
function saveCombatData() {
    // Prevent saving the same match twice using currentMatchId
    if (!currentMatchId) {
        currentMatchId = Date.now().toString(36) + Math.random().toString(36).substring(2);
    }

    // Get existing history
    let history = JSON.parse(localStorage.getItem('matchHistory') || '[]');

    // Check if this match was already saved
    const alreadySaved = history.some(match => match.matchId === currentMatchId);
    if (alreadySaved) {
        return;
    }

    // Calculate match duration based on timer state
    let matchDuration = null;
    if (roundsCompleted > 0 || isRestMode) {
        const completedRounds = isRestMode ? roundsCompleted : Math.max(0, roundsCompleted - 1);
        const currentRoundElapsed = isRestMode ? 0 : (roundTime - timeRemaining);
        const totalSeconds = completedRounds * roundTime + currentRoundElapsed;
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        matchDuration = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    // Get current match data
    const matchData = {
        matchId: currentMatchId,
        date: new Date().toISOString(),
        bluePlayerName: document.getElementById('bluePlayerName').textContent,
        redPlayerName: document.getElementById('redPlayerName').textContent,
        blueScore: blueScore,
        redScore: redScore,
        bluePenalties: bluePenalties,
        redPenalties: redPenalties,
        weightClass: document.getElementById('weightClass').textContent,
        category: document.getElementById('category').textContent,
        roundTime: roundTime,
        restTime: restTime,
        roundsCompleted: roundsCompleted,
        matchDuration: matchDuration,
        blueScoreEvents: scoreEvents.filter(e => e.player === 'blue'),
        redScoreEvents: scoreEvents.filter(e => e.player === 'red')
    };

    // Add new match to history
    history.push(matchData);

    // Save back to localStorage
    localStorage.setItem('matchHistory', JSON.stringify(history));

    // Show confirmation
    console.log('Combat data saved successfully');
}

// Save and reset function - saves current match and resets for next match
function saveAndReset() {
    // Show confirmation modal
    if (confirm('¿Guardar los resultados y reiniciar para un nuevo combate?')) {
        // Save current match to history
        saveCombatData();

        // Reset match-specific data (keep settings)
        blueScore = 0;
        redScore = 0;
        bluePenalties = 0;
        redPenalties = 0;
        scoreEvents = [];
        matchStartTime = null;
        matchEndTime = null;
        roundsCompleted = 0;
        currentMatchId = null;

        // Reset player names
        document.getElementById('bluePlayerName').textContent = 'COMPETIDOR AZUL';
        document.getElementById('redPlayerName').textContent = 'COMPETIDOR ROJO';

        // Reset timer to combat mode
        isRestMode = false;
        timeRemaining = roundTime;
        pauseTimer();

        // Update displays
        updateScoreDisplay();
        updatePenaltyDisplay();
        updateTimerDisplay();
        updateModeDisplay();

        // Save state (preserves settings, resets match data)
        saveState();
    }
}

function closeConfirmHardResetModal() {
    document.getElementById('confirmHardResetModal').classList.remove('active');
}

function confirmHardReset() {
    // Save current match to history before resetting
    saveCombatData();

    // Clear localStorage
    localStorage.removeItem('kungfuCounter');

    // Reset all scores and penalties
    blueScore = 0;
    redScore = 0;
    bluePenalties = 0;
    redPenalties = 0;
    scoreEvents = [];
    matchStartTime = null;
    matchEndTime = null;

    // Reset player names
    document.getElementById('bluePlayerName').textContent = 'COMPETIDOR AZUL';
    document.getElementById('redPlayerName').textContent = 'COMPETIDOR ROJO';

    // Reset weight class
    document.getElementById('weightClass').textContent = '-65kg';

    // Reset category
    document.getElementById('category').textContent = 'mas';

    // Reset logo text
    document.getElementById('logoText').textContent = 'Federación Galega de Kung Fu';

    // Reset logo image
    document.getElementById('logoImage').src = 'images/logo_fed.png';

    // Reset timer
    roundTime = 180;
    restTime = 60;
    isRestMode = false;
    timeRemaining = roundTime;
    roundsCompleted = 0;
    currentRound = 1;
    currentMatchId = null;
    combatMode = 'sanda';
    maxRounds = 2;
    pauseTimer();

    // Update displays
    updateScoreDisplay();
    updatePenaltyDisplay();
    updateTimerDisplay();
    updateModeDisplay();

    closeConfirmHardResetModal();
}

// Add reset button listener if needed
document.addEventListener('keydown', function(event) {
    if (event.key === 'Escape') {
        resetMatch();
    }
});

// Match history functionality
function setupHistoryButton() {
    const historyBtn = document.getElementById('historyBtn');
    historyBtn.addEventListener('click', openHistoryModal);
}

function saveMatchToHistory() {
    // Prevent saving the same match twice using currentMatchId
    if (!currentMatchId) {
        currentMatchId = Date.now().toString(36) + Math.random().toString(36).substring(2);
    }

    // Get existing history
    let history = JSON.parse(localStorage.getItem('matchHistory') || '[]');

    // Check if this match was already saved
    const alreadySaved = history.some(match => match.matchId === currentMatchId);
    if (alreadySaved) {
        return;
    }

    // Calculate match duration based on timer state
    let matchDuration = null;
    if (roundsCompleted > 0 || isRestMode) {
        const completedRounds = isRestMode ? roundsCompleted : Math.max(0, roundsCompleted - 1);
        const currentRoundElapsed = isRestMode ? 0 : (roundTime - timeRemaining);
        const totalSeconds = completedRounds * roundTime + currentRoundElapsed;
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        matchDuration = `${minutes}:${seconds.toString().padStart(2, '0')}`;
    }

    // Get current match data
    const matchData = {
        matchId: currentMatchId,
        date: new Date().toISOString(),
        bluePlayerName: document.getElementById('bluePlayerName').textContent,
        redPlayerName: document.getElementById('redPlayerName').textContent,
        blueScore: blueScore,
        redScore: redScore,
        bluePenalties: bluePenalties,
        redPenalties: redPenalties,
        weightClass: document.getElementById('weightClass').textContent,
        category: document.getElementById('category').textContent,
        roundTime: roundTime,
        restTime: restTime,
        roundsCompleted: roundsCompleted,
        matchDuration: matchDuration,
        blueScoreEvents: scoreEvents.filter(e => e.player === 'blue'),
        redScoreEvents: scoreEvents.filter(e => e.player === 'red')
    };

    // Add new match to history
    history.push(matchData);

    // Save back to localStorage
    localStorage.setItem('matchHistory', JSON.stringify(history));
}

function openHistoryModal() {
    const history = JSON.parse(localStorage.getItem('matchHistory') || '[]');
    const historyList = document.getElementById('historyList');

    if (history.length === 0) {
        historyList.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">No hay combates en el historial</p>';
    } else {
        historyList.innerHTML = history.map((match, index) => {
            const date = new Date(match.date);
            const dateStr = date.toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });

            return `
                <div class="history-item">
                    <div class="history-item-header">
                        <span>Combate #${history.length - index}</span>
                        <span class="history-item-date">${dateStr}</span>
                    </div>
                    <div class="history-item-details">
                        <div class="history-player blue">
                            <div class="history-player-name">${match.bluePlayerName}</div>
                            <div>Puntos: ${match.blueScore}</div>
                            <div>Penalizaciones: ${match.bluePenalties}</div>
                        </div>
                        <div class="history-player red">
                            <div class="history-player-name">${match.redPlayerName}</div>
                            <div>Puntos: ${match.redScore}</div>
                            <div>Penalizaciones: ${match.redPenalties}</div>
                        </div>
                        <div class="history-item-info">
                            <span>${match.weightClass} ${match.category}</span>
                            <span>Asaltos: ${match.roundsCompleted || 0}</span>
                            <span>Tiempo asalto: ${Math.floor(match.roundTime / 60)}:${(match.roundTime % 60).toString().padStart(2, '0')}</span>
                            <span>Descanso: ${Math.floor(match.restTime / 60)}:${(match.restTime % 60).toString().padStart(2, '0')}</span>
                        </div>
                    </div>
                </div>
            `;
        }).reverse().join('');
    }

    document.getElementById('historyModal').classList.add('active');
}

function closeHistoryModal() {
    document.getElementById('historyModal').classList.remove('active');
}

function downloadHistoryCSV() {
    const history = JSON.parse(localStorage.getItem('matchHistory') || '[]');

    if (history.length === 0) {
        showAlert('No hay datos para descargar');
        return;
    }

    // Create CSV content
    const headers = ['Fecha', 'Jugador Azul', 'Puntos Azul', 'Penalizaciones Azul', 'Cronología Puntos Azul', 'Jugador Rojo', 'Puntos Rojo', 'Penalizaciones Rojo', 'Cronología Puntos Rojo', 'Categoría Peso', 'Categoría', 'Asaltos Completados', 'Duración Combate', 'Tiempo Asalto', 'Tiempo Descanso'];
    const rows = history.map(match => {
        const date = new Date(match.date).toLocaleString('es-ES');
        const blueTimeline = formatScoreEvents(match.blueScoreEvents || []);
        const redTimeline = formatScoreEvents(match.redScoreEvents || []);
        return [
            date,
            match.bluePlayerName,
            match.blueScore,
            match.bluePenalties,
            blueTimeline,
            match.redPlayerName,
            match.redScore,
            match.redPenalties,
            redTimeline,
            match.weightClass,
            match.category,
            match.roundsCompleted || 0,
            match.matchDuration || '',
            `${Math.floor(match.roundTime / 60)}:${(match.roundTime % 60).toString().padStart(2, '0')}`,
            `${Math.floor(match.restTime / 60)}:${(match.restTime % 60).toString().padStart(2, '0')}`
        ];
    });

    // Build CSV string
    const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    // Create download link
    const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `historial_combates_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

function formatScoreEvents(events) {
    if (!events || events.length === 0) return '';
    return events.map(e => {
        const minutes = Math.floor(e.secondsElapsed / 60);
        const seconds = e.secondsElapsed % 60;
        const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;
        const sign = e.pointsChange >= 0 ? '+' : '';
        return `Asalto ${e.round} - ${timeStr}: ${sign}${e.pointsChange}`;
    }).join('; ');
}

function clearHistory() {
    showConfirmClearHistoryModal();
}

function closeConfirmClearHistoryModal() {
    document.getElementById('confirmClearHistoryModal').classList.remove('active');
}

function confirmClearHistory() {
    localStorage.removeItem('matchHistory');
    closeHistoryModal();
    closeConfirmClearHistoryModal();
    showAlert('Historial eliminado correctamente');
}

function showAlert(message) {
    document.getElementById('alertMessage').textContent = message;
    document.getElementById('alertModal').classList.add('active');
}

function closeAlertModal() {
    document.getElementById('alertModal').classList.remove('active');
}

function showConfirmResetModal() {
    document.getElementById('confirmResetModal').classList.add('active');
}

function closeConfirmResetModal() {
    document.getElementById('confirmResetModal').classList.remove('active');
}

function confirmResetTimer() {
    pauseTimer();
    isRestMode = false;
    timeRemaining = roundTime;
    updateTimerDisplay();
    updateModeDisplay();
    closeConfirmResetModal();
}

function showConfirmHardResetModal() {
    document.getElementById('confirmHardResetModal').classList.add('active');
}

function closeConfirmHardResetModal() {
    document.getElementById('confirmHardResetModal').classList.remove('active');
}

function confirmHardReset() {
    // Save current match to history before resetting
    saveCombatData();

    // Clear localStorage
    localStorage.removeItem('kungfuCounter');

    // Reset all scores and penalties
    blueScore = 0;
    redScore = 0;
    bluePenalties = 0;
    redPenalties = 0;
    scoreEvents = [];
    matchStartTime = null;
    matchEndTime = null;

    // Reset player names
    document.getElementById('bluePlayerName').textContent = 'COMPETIDOR AZUL';
    document.getElementById('redPlayerName').textContent = 'COMPETIDOR ROJO';

    // Reset weight class
    document.getElementById('weightClass').textContent = '-65kg';

    // Reset category
    document.getElementById('category').textContent = 'mas';

    // Reset logo text
    document.getElementById('logoText').textContent = 'Federación Galega de Kung Fu';

    // Reset logo image
    document.getElementById('logoImage').src = 'images/logo_fed.png';

    // Reset timer
    roundTime = 180;
    restTime = 60;
    isRestMode = false;
    timeRemaining = roundTime;
    roundsCompleted = 0;
    currentRound = 1;
    currentMatchId = null;
    combatMode = 'sanda';
    maxRounds = 2;
    pauseTimer();

    // Update displays
    updateScoreDisplay();
    updatePenaltyDisplay();
    updateTimerDisplay();
    updateModeDisplay();

    closeConfirmHardResetModal();
}

// Close history modal when clicking outside
document.getElementById('historyModal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeHistoryModal();
    }
});
