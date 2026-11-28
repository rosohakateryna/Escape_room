const number = 3;
const next = "../room-4/index.html";
const answerHash = "07915fe7c4d1b930ab31e4807dcaa0b2f5ce124030ce6d365283fc38fce478cd";

const form = document.querySelector("#lock");
const message = document.querySelector("#message");
const attemptsInfo = document.querySelector("#attempts-info");
const terminalBox = document.querySelector("#terminal-box");
let mistakes = 0;

document.querySelector("#number").textContent = "КІМНАТА №" + number;

// Переключение вкладок диагностического терминала
const tabButtons = document.querySelectorAll(".tab-btn");
const tabPanels = document.querySelectorAll(".tab-panel");

tabButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    tabButtons.forEach((b) => b.classList.remove("active"));
    tabPanels.forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(btn.dataset.tab).classList.add("active");
  });
});

// Проверка кода двери и эффект растрескивания экрана
form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const answer = form.elements.answer.value.trim().toLowerCase();
  const bytes = new TextEncoder().encode(answer);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hash = Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, "0")
  ).join("");

  if (hash === answerHash) {
    window.location.href = next;
    return;
  }

  mistakes += 1;

  // Перезапуск анимации удара/тряски терминала
  terminalBox.classList.remove("shake");
  void terminalBox.offsetWidth;
  terminalBox.classList.add("shake");

  // Постепенное растрескивание стекла (1 -> 2 -> 3 стадия)
  if (mistakes >= 1) {
    document.querySelector("#crack-1").classList.add("visible");
    terminalBox.classList.add("dmg-1");
  }
  if (mistakes >= 2) {
    document.querySelector("#crack-2").classList.add("visible");
    terminalBox.classList.add("dmg-2");
  }
  if (mistakes >= 3) {
    document.querySelector("#crack-3").classList.add("visible");
    terminalBox.classList.add("dmg-3");
    document.body.classList.add("screen-damaged");
  }

  message.textContent = "ПОМИЛКА ДОСТУПУ! Пошкодження екрана: рівень " + Math.min(mistakes, 3) + "/3";

  const left = Math.max(0, 3 - mistakes);
  if (left > 0) {
    attemptsInfo.textContent = "Спроб до підказки: " + left;
  } else {
    attemptsInfo.textContent = "Підказку розблоковано нижче";
    document.querySelector("#hint").hidden = false;
  }
});