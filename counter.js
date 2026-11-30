// App version - bumped by the "Publicar versión" GitHub Action, do not edit by hand
const APP_VERSION = '1.4.0';

// Update check: version.json on main + the .zip attached to the latest Release
const RELEASES_REPO = 'juanwilde/artai-counter';
const UPDATE_CHECK_URL = `https://raw.githubusercontent.com/${RELEASES_REPO}/main/version.json`;
const UPDATE_DOWNLOAD_URL = `https://github.com/${RELEASES_REPO}/releases/latest/download/artai-counter.zip`;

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
let maxRounds = 2; // Shown as "Asalto X/maxRounds"; Sanda goes to 3 on a tie
let currentRound = 1;
let matchFinished = false; // Last round ended: timer stopped until reset

// Rounds per mode: both have 2 regular rounds; Sanda adds a 3rd only on a tie
const REGULAR_ROUNDS = 2;
const SANDA_TIEBREAK_ROUND = 3;

// Tournament state
let currentMatchId = null; // Unique ID for current match to prevent duplicate saves
let scoreEvents = []; // Timeline of scoring events for current match
let matchStartTime = null; // Timestamp when match timer first started
let matchEndTime = null; // Timestamp when match ended

// Initialize scores from display
function init() {
    document.getElementById('appVersion').textContent = `Versión ${APP_VERSION}`;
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
    // The label depends on the score: Sanda rest after round 2 (2/2 vs 2/3)
    // and the end of the match (tie -> judge decision)
    updateModeDisplay();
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
    if (isRunning || matchFinished) return;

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
    if (isRestMode) {
        if (isSandaDecisionRest() && blueScore !== redScore) {
            // Rest after Sanda round 2 ended with no tie: match over
            finishMatch();
            return;
        }
        // Rest finished, start next round
        isRestMode = false;
        timeRemaining = roundTime;
        roundsCompleted++;
        currentRound++;
    } else if (isLastRound()) {
        // Last round finished: stop here, no more rest
        finishMatch();
        return;
    } else {
        // Round finished, go to rest before the next one
        isRestMode = true;
        timeRemaining = restTime;
    }
    updateTimerDisplay();
    updateModeDisplay();
    saveState();
}

// Is the round that just ended the last one of the match?
// - Shuai Jiao: ends right after round 2, no rest.
// - Sanda: round 2 is followed by a rest (the judge's time to enter the
//   result); the decision is taken when that rest ends. Round 3 always ends it
//   (if still tied, the judge enters the deciding point by hand).
function isLastRound() {
    if (currentRound >= SANDA_TIEBREAK_ROUND) return true;
    if (currentRound < REGULAR_ROUNDS) return false;
    return combatMode !== 'sanda';
}

// Rest after Sanda round 2: a tie there means a 3rd round
function isSandaDecisionRest() {
    return combatMode === 'sanda' && isRestMode && currentRound === REGULAR_ROUNDS;
}

// maxRounds follows the score live during the Sanda decision rest (2/2 <-> 2/3)
function refreshMaxRounds() {
    if (combatMode === 'sanda' && currentRound >= SANDA_TIEBREAK_ROUND) {
        maxRounds = SANDA_TIEBREAK_ROUND;
    } else if (isSandaDecisionRest()) {
        maxRounds = blueScore === redScore ? SANDA_TIEBREAK_ROUND : REGULAR_ROUNDS;
    } else {
        maxRounds = REGULAR_ROUNDS;
    }
}

function finishMatch() {
    pauseTimer();
    matchFinished = true;
    isRestMode = false;
    timeRemaining = 0;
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

function updateModeDisplay() {
    const timerDisplay = document.getElementById('timerDisplay');
    const modeDisplay = document.getElementById('timerMode');

    refreshMaxRounds();

    // Once the match has finished, only the reset button stays enabled
    ['startBtn', 'pauseBtn'].forEach(id => {
        const btn = document.getElementById(id);
        btn.disabled = matchFinished;
        btn.title = matchFinished
            ? 'Combate terminado: pulsa el botón verde para el siguiente combate'
            : (id === 'startBtn' ? 'Iniciar (Espacio)' : 'Pausar (Espacio)');
    });

    if (matchFinished) {
        timerDisplay.style.background = 'black';
        if (blueScore === redScore) {
            modeDisplay.textContent = 'EMPATE · DECISIÓN DEL JUEZ';
            modeDisplay.style.color = '#CC0000';
        } else {
            modeDisplay.textContent = 'FIN DEL COMBATE';
            modeDisplay.style.color = '#333';
        }
    } else if (isRestMode) {
        timerDisplay.style.background = '#FF8800';
        modeDisplay.textContent = `DESCANSO · Asalto ${currentRound}/${maxRounds}`;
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

    // Update current timer if not running (a finished match stays at 0:00)
    if (!isRunning && !matchFinished) {
        timeRemaining = isRestMode ? restTime : roundTime;
        updateTimerDisplay();
    }
    updateModeDisplay();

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

// Single reset: stores the current match in the history (for the later
// .xlsx export) and clears the counter for the next match. Settings
// (weight, category, logo, timer, combat mode) are kept.
function confirmSaveAndReset() {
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
    maxRounds = REGULAR_ROUNDS;
    matchFinished = false;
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
    // While a modal is open, shortcuts are disabled; Escape closes it
    const openModal = document.querySelector('.modal-overlay.active');
    if (openModal) {
        if (event.key === 'Escape') openModal.classList.remove('active');
        return;
    }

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
        maxRounds,
        matchFinished,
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
        }
        maxRounds = state.maxRounds || REGULAR_ROUNDS;
        matchFinished = !!state.matchFinished;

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
    checkForUpdates();
});

// Compare "1.10.0" vs "1.9.2": >0 if a is newer, <0 if older, 0 if equal
function compareVersions(a, b) {
    const pa = String(a).split('.').map(n => parseInt(n, 10) || 0);
    const pb = String(b).split('.').map(n => parseInt(n, 10) || 0);
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
        const diff = (pa[i] || 0) - (pb[i] || 0);
        if (diff !== 0) return diff;
    }
    return 0;
}

// Look for a newer version once on start-up. Fails silently when offline
// (e.g. at a venue without internet): the app keeps working as usual.
async function checkForUpdates(url = UPDATE_CHECK_URL) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    try {
        const response = await fetch(`${url}?t=${Date.now()}`, {
            cache: 'no-store',
            signal: controller.signal
        });
        if (!response.ok) return;
        const latest = await response.json();
        if (latest && latest.version && compareVersions(latest.version, APP_VERSION) > 0) {
            showUpdateBanner(latest);
        }
    } catch (e) {
        // Offline or blocked: nothing to do
    } finally {
        clearTimeout(timeout);
    }
}

function showUpdateBanner(latest) {
    document.getElementById('updateVersion').textContent = latest.version;
    document.getElementById('updateCurrentVersion').textContent = APP_VERSION;
    const notesEl = document.getElementById('updateNotes');
    notesEl.textContent = latest.notes || '';
    notesEl.style.display = latest.notes ? '' : 'none';
    document.getElementById('updateDownload').href = UPDATE_DOWNLOAD_URL;
    document.getElementById('updateBanner').classList.add('active');
}

function closeUpdateBanner() {
    document.getElementById('updateBanner').classList.remove('active');
}

// Save combat data - stores the current match in the history.
// Matches where nothing happened (timer never started, no points) are skipped.
function saveCombatData() {
    const nothingHappened = !matchStartTime && scoreEvents.length === 0 &&
        blueScore === 0 && redScore === 0 && bluePenalties === 0 && redPenalties === 0;
    if (nothingHappened) {
        return false;
    }

    // Prevent saving the same match twice using currentMatchId
    if (!currentMatchId) {
        currentMatchId = Date.now().toString(36) + Math.random().toString(36).substring(2);
    }

    const history = JSON.parse(localStorage.getItem('matchHistory') || '[]');
    if (history.some(match => match.matchId === currentMatchId)) {
        return false;
    }

    // Calculate match duration based on timer state
    let matchDuration = null;
    if (roundsCompleted > 0 || isRestMode) {
        const completedRounds = isRestMode ? roundsCompleted : Math.max(0, roundsCompleted - 1);
        const currentRoundElapsed = isRestMode ? 0 : (roundTime - timeRemaining);
        matchDuration = formatSeconds(completedRounds * roundTime + currentRoundElapsed);
    }

    history.push({
        matchId: currentMatchId,
        date: new Date().toISOString(),
        combatMode,
        bluePlayerName: document.getElementById('bluePlayerName').textContent,
        redPlayerName: document.getElementById('redPlayerName').textContent,
        blueScore,
        redScore,
        bluePenalties,
        redPenalties,
        weightClass: document.getElementById('weightClass').textContent,
        category: document.getElementById('category').textContent,
        roundTime,
        restTime,
        roundsCompleted,
        matchDuration,
        blueScoreEvents: scoreEvents.filter(e => e.player === 'blue'),
        redScoreEvents: scoreEvents.filter(e => e.player === 'red')
    });

    localStorage.setItem('matchHistory', JSON.stringify(history));
    return true;
}

function formatSeconds(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60);
    const seconds = totalSeconds % 60;
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
}

function combatModeLabel(mode) {
    if (mode === 'shuaijiao') return 'Shuai Jiao';
    if (mode === 'sanda') return 'Sanda';
    return '';
}

function getWinner(match) {
    if (match.blueScore > match.redScore) return match.bluePlayerName;
    if (match.redScore > match.blueScore) return match.redPlayerName;
    return 'Empate';
}

function escapeHtml(text) {
    return String(text).replace(/[&<>"']/g, c => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[c]));
}

// Match history functionality
function setupHistoryButton() {
    document.getElementById('historyBtn').addEventListener('click', openHistoryModal);
}

function openHistoryModal() {
    const history = JSON.parse(localStorage.getItem('matchHistory') || '[]');
    const historyList = document.getElementById('historyList');

    if (history.length === 0) {
        historyList.innerHTML = '<p style="text-align: center; color: #666; padding: 2rem;">No hay combates en el historial</p>';
    } else {
        historyList.innerHTML = history.map((match, index) => {
            const dateStr = new Date(match.date).toLocaleDateString('es-ES', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            });
            const mode = combatModeLabel(match.combatMode);

            return `
                <div class="history-item">
                    <div class="history-item-header">
                        <span>Combate #${index + 1}${mode ? ` · ${mode}` : ''}</span>
                        <span class="history-item-date">${dateStr}</span>
                    </div>
                    <div class="history-item-details">
                        <div class="history-player blue">
                            <div class="history-player-name">${escapeHtml(match.bluePlayerName)}</div>
                            <div>Puntos: ${match.blueScore}</div>
                            <div>Penalizaciones: ${match.bluePenalties}</div>
                        </div>
                        <div class="history-player red">
                            <div class="history-player-name">${escapeHtml(match.redPlayerName)}</div>
                            <div>Puntos: ${match.redScore}</div>
                            <div>Penalizaciones: ${match.redPenalties}</div>
                        </div>
                        <div class="history-item-info">
                            <span>${escapeHtml(match.weightClass)} ${escapeHtml(match.category)}</span>
                            <span>Asaltos: ${match.roundsCompleted || 0}</span>
                            <span>Tiempo asalto: ${formatSeconds(match.roundTime)}</span>
                            <span>Descanso: ${formatSeconds(match.restTime)}</span>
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

// Export history as an Excel (.xlsx) file. Built in the browser with no
// external libraries, so it also works offline at the venue.
function downloadHistoryXLSX() {
    const history = JSON.parse(localStorage.getItem('matchHistory') || '[]');

    if (history.length === 0) {
        showAlert('No hay datos para descargar');
        return;
    }

    const headers = [
        'Nº', 'Fecha', 'Modalidad', 'Categoría Peso', 'Categoría',
        'Competidor Azul', 'Puntos Azul', 'Penalizaciones Azul',
        'Competidor Rojo', 'Puntos Rojo', 'Penalizaciones Rojo',
        'Ganador', 'Asaltos Completados', 'Duración Combate',
        'Tiempo Asalto', 'Tiempo Descanso',
        'Cronología Puntos Azul', 'Cronología Puntos Rojo'
    ];
    const rows = history.map((match, index) => [
        index + 1,
        new Date(match.date).toLocaleString('es-ES'),
        combatModeLabel(match.combatMode),
        match.weightClass,
        match.category,
        match.bluePlayerName,
        match.blueScore,
        match.bluePenalties,
        match.redPlayerName,
        match.redScore,
        match.redPenalties,
        getWinner(match),
        match.roundsCompleted || 0,
        match.matchDuration || '',
        formatSeconds(match.roundTime),
        formatSeconds(match.restTime),
        formatScoreEvents(match.blueScoreEvents || []),
        formatScoreEvents(match.redScoreEvents || [])
    ]);
    const columnWidths = [5, 20, 12, 14, 12, 24, 11, 18, 24, 11, 18, 24, 18, 16, 13, 15, 50, 50];

    const blob = buildXlsx('Combates', headers, rows, columnWidths);
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = `historial_combates_${new Date().toISOString().split('T')[0]}.xlsx`;
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function xmlEscape(value) {
    return String(value)
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function columnLetter(index) {
    let letters = '';
    let n = index + 1;
    while (n > 0) {
        const rem = (n - 1) % 26;
        letters = String.fromCharCode(65 + rem) + letters;
        n = Math.floor((n - 1) / 26);
    }
    return letters;
}

// Build a minimal single-sheet .xlsx (Office Open XML) as a Blob.
// Header row is bold and frozen; numbers are stored as numeric cells.
function buildXlsx(sheetName, headers, rows, columnWidths) {
    const cell = (value, rowIdx, colIdx, style) => {
        const ref = `${columnLetter(colIdx)}${rowIdx + 1}`;
        const s = style ? ` s="${style}"` : '';
        if (typeof value === 'number' && isFinite(value)) {
            return `<c r="${ref}"${s}><v>${value}</v></c>`;
        }
        if (value === null || value === undefined || value === '') {
            return `<c r="${ref}"${s}/>`;
        }
        return `<c r="${ref}" t="inlineStr"${s}><is><t xml:space="preserve">${xmlEscape(value)}</t></is></c>`;
    };

    const allRows = [headers, ...rows];
    const sheetRows = allRows.map((row, r) =>
        `<row r="${r + 1}">${row.map((v, c) => cell(v, r, c, r === 0 ? 1 : 0)).join('')}</row>`
    ).join('');
    const cols = (columnWidths || []).map((w, i) =>
        `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`
    ).join('');
    const lastRef = `${columnLetter(headers.length - 1)}${allRows.length}`;

    const files = {
        '[Content_Types].xml':
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
            '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
            '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
            '<Default Extension="xml" ContentType="application/xml"/>' +
            '<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>' +
            '<Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>' +
            '<Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
            '</Types>',
        '_rels/.rels':
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>' +
            '</Relationships>',
        'xl/workbook.xml':
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
            '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
            `<sheets><sheet name="${xmlEscape(sheetName)}" sheetId="1" r:id="rId1"/></sheets>` +
            '</workbook>',
        'xl/_rels/workbook.xml.rels':
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
            '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
            '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>' +
            '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
            '</Relationships>',
        'xl/styles.xml':
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
            '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
            '<fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>' +
            '<fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills>' +
            '<borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders>' +
            '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
            '<cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1"/></cellXfs>' +
            '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles>' +
            '</styleSheet>',
        'xl/worksheets/sheet1.xml':
            '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
            '<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
            `<dimension ref="A1:${lastRef}"/>` +
            '<sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>' +
            (cols ? `<cols>${cols}</cols>` : '') +
            `<sheetData>${sheetRows}</sheetData>` +
            `<autoFilter ref="A1:${lastRef}"/>` +
            '</worksheet>'
    };

    return new Blob([createZip(files)], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
}

// Minimal ZIP writer (stored entries, no compression) - enough for .xlsx
const CRC32_TABLE = (() => {
    const table = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
        let c = n;
        for (let k = 0; k < 8; k++) {
            c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1;
        }
        table[n] = c >>> 0;
    }
    return table;
})();

function crc32(bytes) {
    let crc = 0xFFFFFFFF;
    for (let i = 0; i < bytes.length; i++) {
        crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xFF] ^ (crc >>> 8);
    }
    return (crc ^ 0xFFFFFFFF) >>> 0;
}

function createZip(files) {
    const encoder = new TextEncoder();
    const now = new Date();
    const dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | Math.floor(now.getSeconds() / 2);
    const dosDate = ((now.getFullYear() - 1980) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();

    const localParts = [];
    const centralParts = [];
    let offset = 0;

    Object.entries(files).forEach(([name, content]) => {
        const nameBytes = encoder.encode(name);
        const data = encoder.encode(content);
        const crc = crc32(data);

        const local = new DataView(new ArrayBuffer(30));
        local.setUint32(0, 0x04034b50, true);   // local file header signature
        local.setUint16(4, 20, true);           // version needed
        local.setUint16(6, 0x0800, true);       // flags: UTF-8 names
        local.setUint16(8, 0, true);            // method: stored
        local.setUint16(10, dosTime, true);
        local.setUint16(12, dosDate, true);
        local.setUint32(14, crc, true);
        local.setUint32(18, data.length, true); // compressed size
        local.setUint32(22, data.length, true); // uncompressed size
        local.setUint16(26, nameBytes.length, true);
        local.setUint16(28, 0, true);
        localParts.push(new Uint8Array(local.buffer), nameBytes, data);

        const central = new DataView(new ArrayBuffer(46));
        central.setUint32(0, 0x02014b50, true); // central directory signature
        central.setUint16(4, 20, true);         // version made by
        central.setUint16(6, 20, true);         // version needed
        central.setUint16(8, 0x0800, true);
        central.setUint16(10, 0, true);
        central.setUint16(12, dosTime, true);
        central.setUint16(14, dosDate, true);
        central.setUint32(16, crc, true);
        central.setUint32(20, data.length, true);
        central.setUint32(24, data.length, true);
        central.setUint16(28, nameBytes.length, true);
        central.setUint32(42, offset, true);    // local header offset
        centralParts.push(new Uint8Array(central.buffer), nameBytes);

        offset += 30 + nameBytes.length + data.length;
    });

    const centralSize = centralParts.reduce((sum, p) => sum + p.length, 0);
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);         // end of central directory
    end.setUint16(8, Object.keys(files).length, true);
    end.setUint16(10, Object.keys(files).length, true);
    end.setUint32(12, centralSize, true);
    end.setUint32(16, offset, true);

    const parts = [...localParts, ...centralParts, new Uint8Array(end.buffer)];
    const total = parts.reduce((sum, p) => sum + p.length, 0);
    const out = new Uint8Array(total);
    let pos = 0;
    parts.forEach(p => { out.set(p, pos); pos += p.length; });
    return out;
}

function formatScoreEvents(events) {
    if (!events || events.length === 0) return '';
    return events.map(e => {
        const sign = e.pointsChange >= 0 ? '+' : '';
        return `Asalto ${e.round} - ${formatSeconds(e.secondsElapsed)}: ${sign}${e.pointsChange}`;
    }).join('; ');
}

function clearHistory() {
    document.getElementById('confirmClearHistoryModal').classList.add('active');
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

// Close history modal when clicking outside
document.getElementById('historyModal').addEventListener('click', function(e) {
    if (e.target === this) {
        closeHistoryModal();
    }
});
