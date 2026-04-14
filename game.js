/**
 * GAME.JS - Gravity Sort
 * ========================
 * Từ rơi từ trên xuống. Click theo ĐÚNG THỨ TỰ câu.
 * Click đúng → từ đóng băng + rơi vào tray. Click sai → rung + penalty.
 * Tất cả rơi hết mà chưa xong → missed → câu quay lại.
 *
 * Phụ thuộc: data.js
 */

// ══════════════════════════════════
//  STATE
// ══════════════════════════════════
let queue = [];
let completed = 0;
let totalAnswered = 0;
let mistakes = 0;
let mistakeMap = {};
let nextIdx = 0;           // Index tiếp theo cần click trong answer[]
let answered = false;       // Round đã kết thúc
let activeBlocks = [];
let fallTimeout = null;

// ══════════════════════════════════
//  UTILITY
// ══════════════════════════════════
function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ══════════════════════════════════
//  GAME FLOW
// ══════════════════════════════════
function startGame() {
  queue = [];
  for (let i = 0; i < QUESTIONS.length; i++) queue.push(i);
  completed = 0; totalAnswered = 0; mistakes = 0; mistakeMap = {};

  document.getElementById('start-screen').style.display = 'none';
  document.getElementById('end-screen').style.display = 'none';
  document.getElementById('game-screen').style.display = 'block';

  updateProgress();
  showRound();
}

function updateProgress() {
  document.getElementById('progress-val').textContent = `${completed} / ${QUESTIONS.length}`;
  document.getElementById('mistakes-lbl').textContent = `Mistakes: ${mistakes}`;
  document.getElementById('progress-fill').style.width = `${(completed / QUESTIONS.length) * 100}%`;
}

// ══════════════════════════════════
//  ROUND
// ══════════════════════════════════
function showRound() {
  answered = false;
  nextIdx = 0;
  updateProgress();
  clearDropZone();

  const qIdx = queue[0];
  const q = QUESTIONS[qIdx];

  // Render tray slots
  renderTrays(q);

  // Vocab hint
  document.getElementById('hint-word').textContent = q.vocabWord;
  document.getElementById('hint-def').textContent = q.vocabDef;

  // Order hint
  updateOrderHint(q);

  // Reset feedback
  document.getElementById('feedback').className = 'feedback';
  document.getElementById('feedback').innerHTML = '';
  document.getElementById('next-btn').className = 'next-btn';

  // Spawn blocks after delay
  setTimeout(() => { if (!answered) spawnBlocks(qIdx); }, 400);
}

function renderTrays(q) {
  const row = document.getElementById('tray-slots');
  row.innerHTML = '';
  q.answer.forEach((_, i) => {
    const slot = document.createElement('div');
    slot.className = 'tray-slot' + (i === 0 ? ' next-target' : '');
    slot.id = 'tray-' + i;
    slot.innerHTML = `<span class="slot-num">${i + 1}</span>`;
    row.appendChild(slot);
  });
}

function updateOrderHint(q) {
  const el = document.getElementById('order-next');
  const numEl = document.getElementById('order-num');
  if (nextIdx < q.answer.length) {
    el.textContent = `"${q.answer[nextIdx]}"`;
    numEl.textContent = `Word ${nextIdx + 1} of ${q.answer.length}`;
  } else {
    el.textContent = 'All done!';
    numEl.textContent = '';
  }
}

// ══════════════════════════════════
//  FALLING BLOCKS
// ══════════════════════════════════
function spawnBlocks(qIdx) {
  const q = QUESTIONS[qIdx];
  const words = shuffle([...q.pieces]);
  const dropZone = document.getElementById('drop-zone');
  const duration = getFallDuration(completed);

  activeBlocks = [];
  let landedCount = 0;
  const totalBlocks = words.length;

  words.forEach((word, i) => {
    const block = document.createElement('button');
    block.className = `gblock c${i % 8} falling`;
    block.textContent = word;
    block.style.setProperty('--fall-time', (duration / 1000) + 's');

    // Position in lanes
    const laneW = 100 / Math.min(totalBlocks, 5);
    const col = i % Math.min(totalBlocks, 5);
    const leftPct = laneW * col + (laneW - 18) / 2;
    block.style.left = Math.max(1, Math.min(leftPct, 82)) + '%';

    // Stagger
    block.style.animationDelay = (i * 200) + 'ms';

    block.addEventListener('click', () => handleClick(block, word, qIdx));

    block.addEventListener('animationend', e => {
      if (e.animationName === 'gfall' && !answered) {
        block.classList.add('gone');
        landedCount++;
        if (landedCount >= totalBlocks && !answered) handleMissed(qIdx);
      }
    });

    dropZone.appendChild(block);
    activeBlocks.push(block);
  });

  fallTimeout = setTimeout(() => { if (!answered) handleMissed(qIdx); }, duration + 1500);
}

function clearDropZone() {
  if (fallTimeout) { clearTimeout(fallTimeout); fallTimeout = null; }
  document.getElementById('drop-zone').querySelectorAll('.gblock').forEach(b => b.remove());
  activeBlocks = [];
}

// ══════════════════════════════════
//  CLICK HANDLER
// ══════════════════════════════════
function handleClick(block, word, qIdx) {
  if (answered || block.classList.contains('frozen') || block.classList.contains('wrong-click') || block.classList.contains('gone')) return;

  const q = QUESTIONS[qIdx];
  const expected = q.answer[nextIdx];

  if (word.toLowerCase() === expected.toLowerCase()) {
    // ── CORRECT (đúng thứ tự) ──
    block.classList.remove('falling');
    block.classList.add('correct-click');
    block.style.pointerEvents = 'none';

    // Fill tray slot
    const slot = document.getElementById('tray-' + nextIdx);
    slot.className = 'tray-slot filled';
    slot.textContent = word;

    nextIdx++;

    // Update order hint
    updateOrderHint(q);

    // Highlight next tray
    const nextSlot = document.getElementById('tray-' + nextIdx);
    if (nextSlot) nextSlot.classList.add('next-target');

    // Check complete
    if (nextIdx >= q.answer.length) {
      handleComplete(qIdx);
    }
  } else {
    // ── WRONG (sai thứ tự) ──
    block.classList.add('wrong-click');
    mistakes++;
    mistakeMap[q.vocabWord] = (mistakeMap[q.vocabWord] || 0) + 1;
    updateProgress();
  }
}

// ══════════════════════════════════
//  COMPLETE / MISSED
// ══════════════════════════════════
function handleComplete(qIdx) {
  answered = true;
  totalAnswered++;
  if (fallTimeout) { clearTimeout(fallTimeout); fallTimeout = null; }

  queue.shift();
  completed++;

  // Freeze remaining blocks
  activeBlocks.forEach(b => {
    if (!b.classList.contains('correct-click') && !b.classList.contains('wrong-click') && !b.classList.contains('gone')) {
      b.classList.add('frozen');
    }
  });

  showFeedback(true, qIdx);
}

function handleMissed(qIdx) {
  if (answered) return;
  answered = true;
  totalAnswered++;
  if (fallTimeout) { clearTimeout(fallTimeout); fallTimeout = null; }

  mistakes++;
  const q = QUESTIONS[qIdx];
  mistakeMap[q.vocabWord] = (mistakeMap[q.vocabWord] || 0) + 1;

  queue.shift();
  reinsertQuestion(qIdx);

  // Show correct answer in trays
  q.answer.forEach((word, i) => {
    const slot = document.getElementById('tray-' + i);
    if (slot) {
      slot.className = 'tray-slot filled';
      slot.textContent = word;
      slot.style.borderColor = '#FC4445';
      slot.style.color = '#FC4445';
    }
  });

  showFeedback(false, qIdx);
}

// ══════════════════════════════════
//  RETRY
// ══════════════════════════════════
function reinsertQuestion(qIdx) {
  const minPos = Math.min(2, queue.length);
  const maxPos = queue.length;
  const insertAt = minPos + Math.floor(Math.random() * (maxPos - minPos + 1));
  queue.splice(insertAt, 0, qIdx);
}

// ══════════════════════════════════
//  FEEDBACK
// ══════════════════════════════════
function showFeedback(isCorrect, qIdx) {
  const q = QUESTIONS[qIdx];
  const fb = document.getElementById('feedback');

  if (isCorrect) {
    fb.className = 'feedback show correct-fb';
    fb.innerHTML = `
      <div class="fb-title">&#10003; Sorted!</div>
      <div class="fb-sentence">${q.sentence}</div>
      <div class="fb-definition"><strong>${q.vocabWord}</strong> = ${q.vocabDef}</div>
    `;
  } else {
    fb.className = 'feedback show wrong-fb';
    fb.innerHTML = `
      <div class="fb-title">&#10007; Gravity won!</div>
      <div class="fb-sentence">${q.sentence}</div>
      <div class="fb-definition"><strong>${q.vocabWord}</strong> = ${q.vocabDef}</div>
      <div class="fb-retry">This sentence will orbit back!</div>
    `;
  }
  updateProgress();
  document.getElementById('next-btn').className = 'next-btn show';
}

// ══════════════════════════════════
//  NAVIGATION
// ══════════════════════════════════
function nextRound() {
  clearDropZone();
  if (queue.length === 0) endGame();
  else showRound();
}

// ══════════════════════════════════
//  END GAME
// ══════════════════════════════════
function endGame() {
  document.getElementById('game-screen').style.display = 'none';
  document.getElementById('end-screen').style.display = 'flex';

  document.getElementById('final-completed').textContent = QUESTIONS.length;
  document.getElementById('final-mistakes').textContent = mistakes;

  let emoji = '\uD83C\uDFC6';
  if (mistakes === 0) emoji = '\uD83C\uDF1F';
  else if (mistakes <= 5) emoji = '\uD83D\uDCAA';
  else if (mistakes <= 10) emoji = '\uD83D\uDE0A';
  else emoji = '\uD83D\uDCAD';
  document.getElementById('end-emoji').textContent = emoji;

  const tbody = document.getElementById('vocab-tbody');
  tbody.innerHTML = '';
  QUESTIONS.forEach(q => {
    const mc = mistakeMap[q.vocabWord] || 0;
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td class="vt-word">${q.vocabWord}</td>
      <td>${q.vocabDef}</td>
      <td class="vt-sentence">${q.sentence}</td>
      ${mc > 0 ? `<td style="color:#FC4445;">${mc}x</td>` : `<td style="color:#66FCF1;">&#10003;</td>`}
    `;
    tbody.appendChild(tr);
  });
}
