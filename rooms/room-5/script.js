const form = document.getElementById("answer-form");
const input = document.getElementById("answer-input");
const feedback = document.getElementById("feedback");
const hint = document.getElementById("hint");
let attempts = 0;

form.addEventListener("submit", (event) => {
  event.preventDefault();
  if (input.value.trim().toUpperCase() === "404A3") {
    window.location.assign("../room-6/index.html");
    return;
  }

  attempts += 1;
  feedback.textContent = "Ключ не підійшов. Перевір формулу в терміналі.";
  hint.hidden = attempts < 3;
});
