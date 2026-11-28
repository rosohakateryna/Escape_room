const number = 4;
const next = "../room-5/index.html";
const answerHash = "METR";

const form = document.getElementById("answer-form");
const input = document.getElementById("answer-input");
const message = document.getElementById("message");
const hint = document.getElementById("hint");

let wrongAttempts = 0;

if (form && input) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const userAnswer = input.value.trim().toUpperCase();

    if (userAnswer === answerHash) {
      if (message) {
        message.textContent = "Код вірний! Переходимо далі...";
      }
      window.location.assign(next);
      return;
    }

    wrongAttempts += 1;
    if (message) {
      message.textContent = `Невірний код. Спроба ${wrongAttempts} з 3.`;
    }

    if (wrongAttempts >= 3 && hint) {
      hint.hidden = false;
    }
  });
}
