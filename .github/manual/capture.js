// Regenerates the screenshots used by manual.html (dev only, not shipped).
//
// Requirements: Playwright (any local install) and the app served on :8765, e.g.
//   python3 -m http.server 8765        (from the repo root)
//   PLAYWRIGHT_PATH=/path/to/node_modules/playwright node .github/manual/capture.js images/manual
// Then convert the two full screens to JPEG (macOS):
//   for f in 01-pantalla-principal 08-sanda-empate-juez; do
//     sips -s format jpeg -s formatOptions 85 images/manual/$f.png --out images/manual/$f.jpg && rm images/manual/$f.png
//   done
const { chromium } = require(process.env.PLAYWRIGHT_PATH || 'playwright');
const OUT = require('path').resolve(process.argv[2] || 'images/manual');
const URL = 'http://localhost:8765/counter.html';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 900 } });
  let updateResponse = { status: 404, body: '' };
  await page.route('**/raw.githubusercontent.com/**', r => r.fulfill(updateResponse));
  await page.goto(URL);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await page.addStyleTag({ content: '*{transition:none!important}' });

  const shot = (name, opts = {}) => page.screenshot({ path: `${OUT}/${name}.png`, ...opts });
  const el = (name, selector, padding = 0) => page.locator(selector).first().screenshot({ path: `${OUT}/${name}.png` });
  const center = name => shot(name, { clip: { x: 560, y: 248, width: 480, height: 566 } });
  const ev = (fn, arg) => page.evaluate(fn, arg);

  // Common setup: names, weight, category, Sanda, 3:00/1:00
  const setup = async (mode, blue, red, weight, cat) => {
    await ev(([mode, blue, red, weight, cat]) => {
      combatMode = mode; roundTime = 180; restTime = 60; timeRemaining = 180;
      document.getElementById('bluePlayerName').textContent = blue;
      document.getElementById('redPlayerName').textContent = red;
      document.getElementById('weightClass').textContent = weight;
      document.getElementById('category').textContent = cat;
      startTimer(); pauseTimer();
      updateTimerDisplay(); updateModeDisplay();
    }, [mode, blue, red, weight, cat]);
  };
  const endPhase = () => ev(() => autoSwitchMode());

  // 1. Main screen during a Sanda match
  await setup('sanda', 'ANXO LÓPEZ', 'BRAIS CASTRO', '-65kg', 'Senior');
  await ev(() => { addPoints('blue', 3); addPoints('blue', 1); addPoints('red', 1); addWarning('red'); addPoints('red', 1);
                   timeRemaining = 102; updateTimerDisplay(); });
  await shot('01-pantalla-principal');
  await shot('03-competidor', { clip: { x: 48, y: 250, width: 584, height: 590 } });
  await center('04-centro-combate');

  // 2. Settings modal
  await ev(() => openTimerModal());
  await el('02-configurar', '#timerModal .modal-content');
  await ev(() => closeTimerModal());

  // 3. Rest after round 1
  await endPhase(); await ev(() => { timeRemaining = 45; updateTimerDisplay(); });
  await center('05-descanso');

  // 4. Sanda: round 2, then rest with a tie -> 2/3
  await endPhase(); // round 2
  await ev(() => { addPoints('red', 1); timeRemaining = 0; updateTimerDisplay(); }); // 5-5... blue 5? compute below
  await ev(() => { while (blueScore !== redScore) { if (blueScore > redScore) addPoints('red', 1); else addPoints('blue', 1); } });
  await endPhase(); await ev(() => { timeRemaining = 38; updateTimerDisplay(); });
  await center('06-sanda-descanso-empate');
  await ev(() => addPoints('blue', 1));
  await center('06c-sanda-descanso-sin-empate-centro');
  await ev(() => removePoints('blue', 1));

  // 5. Round 3/3
  await endPhase(); await ev(() => { timeRemaining = 134; updateTimerDisplay(); });
  await center('07-sanda-asalto-3');

  // 6. End of round 3, still tied -> judge decision
  await ev(() => { timeRemaining = 0; }); await endPhase();
  await shot('08-sanda-empate-juez');
  await ev(() => addPoints('red', 1)); // judge's tiebreak point
  await center('09-fin-combate');

  // 7. Reset modal
  await ev(() => showSaveAndResetModal());
  await el('11-reiniciar', '#saveAndResetModal .modal-content');
  await ev(() => confirmSaveAndReset());

  // 8. Shuai Jiao match: ends after round 2 without rest
  await setup('shuaijiao', 'UXÍA PEREIRA', 'NOA VARELA', '-56kg', 'Junior');
  await ev(() => { addPoints('blue', 1); addPoints('red', 3); });
  await endPhase(); await endPhase();
  await ev(() => { addPoints('blue', 3); addPoints('blue', 1); timeRemaining = 75; updateTimerDisplay(); });
  await center('10-shuaijiao-asalto-2');
  await ev(() => { timeRemaining = 0; }); await endPhase();
  await center('10b-shuaijiao-fin');
  await ev(() => confirmSaveAndReset());

  // One more Sanda match for the history
  await setup('sanda', 'IAGO OTERO', 'XOEL FRAGA', '-70kg', 'Senior');
  await ev(() => { addPoints('blue', 3); addPoints('blue', 3); addPoints('red', 1); });
  await endPhase(); await endPhase(); await ev(() => { timeRemaining = 0; }); await endPhase(); await endPhase();
  await ev(() => confirmSaveAndReset());

  // 9. History modal
  await ev(() => openHistoryModal());
  await el('12-historial', '#historyModal .modal-content');
  await ev(() => closeHistoryModal());

  // 10. Update banner
  updateResponse = { status: 200, contentType: 'application/json',
    body: JSON.stringify({ version: '1.5.0', notes: 'Mejoras en el historial' }) };
  await ev(() => checkForUpdates());
  await page.waitForSelector('#updateBanner.active');
  await el('13-aviso-actualizacion', '#updateBanner');

  const state = await ev(() => JSON.parse(localStorage.getItem('matchHistory')).map(m => `${m.combatMode} ${m.bluePlayerName} ${m.blueScore}-${m.redScore} ${m.redPlayerName} r${m.roundsCompleted}`));
  console.log(state.join('\n'));
  await browser.close();
})();
