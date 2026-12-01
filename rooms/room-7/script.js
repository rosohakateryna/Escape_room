const number = 7;
const next = "../room-8/index.html";
const answerHash = "4972";

const numEl = document.getElementById("number");
if (numEl) numEl.textContent = `Кімната №${number}`;

// 1. Стирання попелу
const c = document.getElementById("c"), ctx = c.getContext("2d");
c.width = c.parentElement.offsetWidth;
ctx.fillStyle = "#475569"; ctx.fillRect(0, 0, c.width, 60);
let dr = false;
c.onmousedown = () => dr = true;
window.onmouseup = () => dr = false;
c.onmousemove = (e) => {
  if (!dr) return;
  const r = c.getBoundingClientRect();
  ctx.globalCompositeOperation = "destination-out";
  ctx.beginPath(); ctx.arc(e.clientX - r.left, e.clientY - r.top, 14, 0, 7); ctx.fill();
};

// 2. УФ-ліхтарик
const uv = document.getElementById("uv"), dk = document.getElementById("dk");
uv.onmousemove = (e) => {
  const r = uv.getBoundingClientRect();
  dk.style.setProperty("--x", e.clientX - r.left + "px");
  dk.style.setProperty("--y", e.clientY - r.top + "px");
};

// 3. Рація
document.getElementById("sl").oninput = (e) => {
  const v = +e.target.value, rs = document.getElementById("rs"), df = Math.abs(v - 103.5);
  rs.textContent = df <= 0.5 ? `${v} FM: Цифра 3 — 7` : df <= 2.5 ? `${v} FM — близько...` : `${v} FM — перешкоди`;
};

// 4. Мікроплівка
document.getElementById("mc").onclick = function () { this.classList.toggle("zoom"); };

// Перевірка коду та перехід у 8 кімнату
const form = document.getElementById("lock");
const input = document.getElementById("answer");
const message = document.getElementById("message");
const hint = document.getElementById("hint");
let wrongAttempts = 0;

if (form && input) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const userAnswer = input.value.trim().toUpperCase();

    if (userAnswer === answerHash) {
      if (message) message.textContent = "Код вірний! Переходимо далі...";
      window.location.assign(next);
      return;
    }

    wrongAttempts += 1;
    if (message) message.textContent = `Невірний код. Спроба ${wrongAttempts} з 3.`;
    if (wrongAttempts >= 3 && hint) hint.hidden = false;
  });
}
