const number = 2;
const next = "../room-3/index.html";
// SHA-256 для слова "код" (в нижнем регистре, т.к. форма делает .toLowerCase())
const answerHash = "87fc5157a761fc742b0258fe3753a062257288f65f2c6bf74200b4829b14df95";

const form = document.querySelector("#lock");
const message = document.querySelector("#message");
const answerInput = document.querySelector("#answer");
document.querySelector("#number").textContent = "Кімната " + number;

let mistakes = 0;

// 6 кодов цели + 7 слотов в буфере (максимум 1 холостой ход)
const TARGET_SEQ = ["1C", "E9", "55", "7A", "BD", "E9"];
const BUFFER_SIZE = 7;
const TIME_LIMIT = 40.0;
const MAX_ATTEMPTS = 3;
const LOCKOUT_SECONDS = 10;

/*
  ЕДИНСТВЕННЫЙ РАБОЧИЙ ПУТЬ:
    1) (0,2) 1C [К]
    2) (4,2) E9 [О]
    3) (4,5) 55 [Д]
    4) (1,5) 7A [-]
    5) (1,1) BD [0]
    6) (5,1) E9 [2]
    Слово без разделителя "-02": "код"
*/
const MATRIX = [
  [
    { hex: "1C", glyph: "К" },
    { hex: "55", glyph: "В" },
    { hex: "1C", glyph: "К" },
    { hex: "BD", glyph: "Н" },
    { hex: "1C", glyph: "К" },
    { hex: "7A", glyph: "А" }
  ],
  [
    { hex: "BD", glyph: "Р" },
    { hex: "BD", glyph: "0" },
    { hex: "7A", glyph: "С" },
    { hex: "E9", glyph: "М" },
    { hex: "55", glyph: "Л" },
    { hex: "7A", glyph: "-" }
  ],
  [
    { hex: "7A", glyph: "С" },
    { hex: "55", glyph: "Т" },
    { hex: "BD", glyph: "Х" },
    { hex: "BD", glyph: "І" },
    { hex: "7A", glyph: "З" },
    { hex: "1C", glyph: "П" }
  ],
  [
    { hex: "E9", glyph: "О" },
    { hex: "1C", glyph: "У" },
    { hex: "55", glyph: "Д" },
    { hex: "7A", glyph: "К" },
    { hex: "E9", glyph: "О" },
    { hex: "55", glyph: "Д" }
  ],
  [
    { hex: "55", glyph: "Д" },
    { hex: "7A", glyph: "Г" },
    { hex: "E9", glyph: "О" },
    { hex: "1C", glyph: "Ф" },
    { hex: "BD", glyph: "Т" },
    { hex: "55", glyph: "Д" }
  ],
  [
    { hex: "1C", glyph: "М" },
    { hex: "E9", glyph: "2" },
    { hex: "55", glyph: "Е" },
    { hex: "7A", glyph: "Ш" },
    { hex: "1C", glyph: "В" },
    { hex: "BD", glyph: "Н" }
  ]
];

const boardEl = document.querySelector("#matrix-board");
const targetEl = document.querySelector("#target-seq");
const bufferEl = document.querySelector("#buffer-seq");
const stepEl = document.querySelector("#step-indicator");
const extractedBox = document.querySelector("#extracted-box");
const extractedWordEl = document.querySelector("#extracted-word");
const timerBar = document.querySelector(".timer-bar");
const timerValueEl = document.querySelector("#timer-value");
const timerFillEl = document.querySelector("#timer-fill");
const attemptsLeftEl = document.querySelector("#attempts-left");
const resetBtn = document.querySelector("#reset-breach");

let picked = [];
let turnMode = "row";
let activeLine = 0;
let timeLeft = TIME_LIMIT;
let timerId = null;
let breached = false;
let timedOut = false;
let attemptsLeft = MAX_ATTEMPTS;
let lockoutTimerId = null;

function stopTimer() {
  if (timerId !== null) {
    clearInterval(timerId);
    timerId = null;
  }
}

function updateTimerUI() {
  timerValueEl.textContent = Math.max(0, timeLeft).toFixed(2);
  const pct = Math.max(0, (timeLeft / TIME_LIMIT) * 100);
  timerFillEl.style.width = pct + "%";
  timerBar.classList.toggle("danger", timeLeft <= 10);
  if (attemptsLeftEl) {
    attemptsLeftEl.textContent = attemptsLeft;
  }
}

function registerFailure(reasonText) {
  stopTimer();
  attemptsLeft = Math.max(0, attemptsLeft - 1);
  updateTimerUI();

  if (attemptsLeft === 0) {
    triggerLockout();
  } else {
    message.textContent = `${reasonText} Залишилось спроб до перезавантаження ICE: ${attemptsLeft}.`;
    renderBoard();
  }
}

function triggerLockout() {
  let sec = LOCKOUT_SECONDS;
  resetBtn.disabled = true;
  boardEl.classList.add("locked-out");
  stepEl.textContent = `ТРИВОГА ICE · ПЕРЕЗАВАНТАЖЕННЯ ВУЗЛА (${sec}с)`;
  message.textContent = `Вичерпано всі спроби! Захист ICE заблокував матрицю на ${LOCKOUT_SECONDS} секунд.`;
  renderBoard();

  lockoutTimerId = setInterval(() => {
    sec -= 1;
    if (sec <= 0) {
      clearInterval(lockoutTimerId);
      lockoutTimerId = null;
      attemptsLeft = MAX_ATTEMPTS;
      resetBtn.disabled = false;
      boardEl.classList.remove("locked-out");
      resetBreach(true);
    } else {
      stepEl.textContent = `ТРИВОГА ICE · ПЕРЕЗАВАНТАЖЕННЯ ВУЗЛА (${sec}с)`;
    }
  }, 1000);
}

function startTimer() {
  if (timerId !== null || breached) return;
  const startedAt = performance.now();
  const initialTime = timeLeft;

  timerId = setInterval(() => {
    const elapsed = (performance.now() - startedAt) / 1000;
    timeLeft = initialTime - elapsed;
    if (timeLeft <= 0) {
      timeLeft = 0;
      timedOut = true;
      updateTimerUI();
      registerFailure("ЧАС ВИЙШОВ!");
      return;
    }
    updateTimerUI();
  }, 50);
}

function findMatchedSlice() {
  const maxStart = picked.length - TARGET_SEQ.length;
  for (let start = 0; start <= maxStart; start += 1) {
    let ok = true;
    for (let j = 0; j < TARGET_SEQ.length; j += 1) {
      if (picked[start + j].hex !== TARGET_SEQ[j]) {
        ok = false;
        break;
      }
    }
    if (ok) {
      return picked.slice(start, start + TARGET_SEQ.length);
    }
  }
  return null;
}

function getMatchedPrefixCount() {
  for (let start = 0; start < picked.length; start += 1) {
    let len = 0;
    while (
      start + len < picked.length &&
      len < TARGET_SEQ.length &&
      picked[start + len].hex === TARGET_SEQ[len]
    ) {
      len += 1;
    }
    if (start + len === picked.length) {
      return len;
    }
  }
  return 0;
}

function renderTargets() {
  targetEl.innerHTML = "";
  const matchedCount = breached ? TARGET_SEQ.length : getMatchedPrefixCount();
  TARGET_SEQ.forEach((code, idx) => {
    const slot = document.createElement("span");
    slot.className = "seq-slot";
    if (idx < matchedCount) {
      slot.classList.add("matched");
    }
    slot.textContent = code;
    targetEl.appendChild(slot);
  });
}

function renderBuffer() {
  bufferEl.innerHTML = "";
  for (let i = 0; i < BUFFER_SIZE; i += 1) {
    const slot = document.createElement("span");
    slot.className = "seq-slot";
    if (picked[i]) {
      slot.classList.add(breached ? "matched" : "filled");
      slot.textContent = picked[i].hex;
    } else {
      slot.textContent = "--";
    }
    bufferEl.appendChild(slot);
  }
}

function isAlreadyPicked(r, c) {
  return picked.some((item) => item.r === r && item.c === c);
}

function isAllowedCell(r, c) {
  if (
    breached ||
    timedOut ||
    lockoutTimerId !== null ||
    picked.length >= BUFFER_SIZE ||
    isAlreadyPicked(r, c)
  ) {
    return false;
  }
  return turnMode === "row" ? r === activeLine : c === activeLine;
}

function renderBoard() {
  boardEl.innerHTML = "";
  const bufferFull = picked.length >= BUFFER_SIZE;

  MATRIX.forEach((row, r) => {
    row.forEach((cell, c) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "cell-btn";

      const isPicked = isAlreadyPicked(r, c);
      const allowed = !bufferFull && isAllowedCell(r, c);

      if (isPicked) btn.classList.add("picked");
      if (allowed) btn.classList.add("active-axis");
      btn.disabled = !allowed;

      btn.innerHTML = `<span class="cell-hex">${cell.hex}</span><span class="cell-glyph">${cell.glyph}</span>`;
      btn.addEventListener("click", () => handleSelect(r, c));
      boardEl.appendChild(btn);
    });
  });

  if (lockoutTimerId === null) {
    if (breached) {
      stepEl.textContent = "ПРОТОКОЛ ЗАВАНТАЖЕНО · ДОСТУП ВІДКРИТО";
    } else if (timedOut) {
      stepEl.textContent = "З'ЄДНАННЯ РОЗІРВАНО · СКИНЬТЕ МАТРИЦЮ";
    } else if (bufferFull) {
      stepEl.textContent = "ТУПИК · БУФЕР ЗАПОВНЕНО, СКИНЬТЕ МАТРИЦЮ";
    } else {
      const axisLabel = turnMode === "row" ? `РЯДКУ ${activeLine + 1}` : `СТОВПЦІ ${activeLine + 1}`;
      stepEl.textContent = `СЛОТ ${picked.length + 1}/${BUFFER_SIZE} · ОБЕРІТЬ КОМІРКУ В ${axisLabel}`;
    }
  }

  renderTargets();
  renderBuffer();
}

function handleSelect(r, c) {
  if (!isAllowedCell(r, c)) return;

  if (picked.length === 0) {
    startTimer();
  }

  picked.push({ r, c, ...MATRIX[r][c] });

  const matchedSlice = findMatchedSlice();
  if (matchedSlice) {
    breached = true;
    stopTimer();
    // Собираем первые 3 символа ("код"), отбрасывая хвост "-02"
    const word = matchedSlice
      .slice(0, 3)
      .map((item) => item.glyph)
      .join("")
      .toLowerCase();
    extractedWordEl.textContent = word;
    extractedBox.hidden = false;
    message.textContent = "";
    renderBoard();
    return;
  }

  if (picked.length < BUFFER_SIZE) {
    if (turnMode === "row") {
      turnMode = "col";
      activeLine = c;
    } else {
      turnMode = "row";
      activeLine = r;
    }
    renderBoard();
  } else {
    renderBoard();
    registerFailure("ТУПИКОВА ГІЛКА! Буфер переповнено, послідовність не зібрана.");
  }
}

function resetBreach(fromLockout = false) {
  if (lockoutTimerId !== null) return;

  if (!fromLockout && picked.length > 0 && !breached && !timedOut) {
    attemptsLeft = Math.max(0, attemptsLeft - 1);
    if (attemptsLeft === 0) {
      stopTimer();
      updateTimerUI();
      triggerLockout();
      return;
    }
  }

  stopTimer();
  picked = [];
  turnMode = "row";
  activeLine = 0;
  timeLeft = TIME_LIMIT;
  breached = false;
  timedOut = false;
  extractedBox.hidden = true;
  message.textContent = "";
  updateTimerUI();
  renderBoard();
}

resetBtn.addEventListener("click", () => resetBreach(false));
document.querySelector("#fill-answer").addEventListener("click", () => {
  answerInput.value = extractedWordEl.textContent.trim();
  answerInput.focus();
});

updateTimerUI();
renderBoard();

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const answer = form.elements.answer.value.trim().toLowerCase();
  const bytes = new TextEncoder().encode(answer);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
  if (hash === answerHash) {
    window.location.href = next;
    return;
  }
  message.textContent = "Доступ заборонено! Код не підійшов.";
  mistakes += 1;
  if (mistakes >= 3) document.querySelector("#hint").hidden = false;
});
