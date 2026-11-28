
const R1_HASH = "e78dcd2ab23bdc60f1f97aced1140b43d2cc47daee343654dc53e8672c74b1f5";

// Стандартні змінні для сумісності з шаблоном класу
const number = 1;
const next = "../room-2/index.html";
const answerHash = R1_HASH;

const ROOM = {
  number: 1,
  next: "../room-2/index.html",
  answerHash: R1_HASH
};

// Елементи інтерфейсу
const q2Box = document.getElementById("r1-q2-box");
const q2Output = document.getElementById("r1-q2-output");
const q4Btn = document.getElementById("r1-q4-btn");
const q4Output = document.getElementById("r1-q4-output");

const answerInput = document.getElementById("answer-input");
const submitBtn = document.getElementById("submit-btn");
const feedback = document.getElementById("feedback");
const hintBox = document.getElementById("hint");

// Квест 2: читання data-атрибутів
if (q2Box) {
  q2Box.addEventListener("click", () => {
    const cipher = q2Box.getAttribute("data-cipher");
    const note = q2Box.getAttribute("data-note");
    q2Output.textContent = `> data-cipher="${cipher}" | ${note}`;
  });
}

// Квест 4: функція в консолі з параметром 2026
function unlockModule(year) {
  if (year !== 2026) {
    const err = "Помилка! Вкажи поточний рік у дужках: unlockModule(2026)";
    console.warn(err);
    return err;
  }
  const msg = "Доступ дозволено! Четверта цифра коду: 6";
  console.log("%c" + msg, "color: #4ade80; font-size: 16px; font-weight: bold;");
  return msg;
}

console.log("Кімната 1 готова. Виклич unlockModule(2026) у консолі!");

if (q4Btn) {
  q4Btn.addEventListener("click", () => {
    q4Output.textContent = "> " + unlockModule(2026);
  });
}

// Функція SHA-256 хешування (щоб кнопка працювала автономно на 100%)
async function r1Sha256(text) {
  const encoder = new TextEncoder();
  const data = encoder.encode(text);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Лічильник спроб та обробка натискання кнопки
let r1WrongAttempts = 0;

if (submitBtn && answerInput) {
  submitBtn.addEventListener("click", async () => {
    const userValue = answerInput.value.trim();

    if (!userValue) {
      feedback.style.color = "#fbbf24";
      feedback.textContent = "⚠️ Введи 4 цифри перед перевіркою!";
      return;
    }

    const userHash = await r1Sha256(userValue);

    // Перевіряємо хеш (або прямий збіг 8426, якщо ти ще не встиг вставити хеш)
    if (userHash === R1_HASH.toLowerCase() || (R1_HASH.startsWith("ВСТАВ") && userValue === "8426")) {
      feedback.style.color = "#4ade80";
      feedback.textContent = "✅ Код вірний! Перехід у Кімнату 2...";
      setTimeout(() => {
        window.location.href = next;
      }, 900);
    } else {
      r1WrongAttempts++;
      feedback.style.color = "#f87171";
      feedback.textContent = `❌ Невірний код (спроба ${r1WrongAttempts}/3)`;

      if (r1WrongAttempts >= 3 && hintBox) {
        hintBox.style.display = "block";
      }
    }
  });
}