const number = 5;
const next = "../room-6/index.html";
const answerHash = 40962624bfc236888ff8a68a74b0c30166b7245423520bb28196b67f57d5e332

const numEl = document.getElementById("number");
const form = document.getElementById("lock");
const input = document.getElementById("answer");
const message = document.getElementById("message");
const hint = document.getElementById("hint");

if (numEl) {
  numEl.textContent = "Кімната " + number;
}

let wrongCount = 0;

async function sha256Hex(text) {
  const clean = text.trim().toLowerCase();
  const data = new TextEncoder().encode(clean);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const userHash = await sha256Hex(input.value);

  if (userHash === answerHash.trim().toLowerCase()) {
    message.textContent = "Доступ відкрито! Переходимо далі...";
    window.location.href = next;
  } else {
    wrongCount += 1;
    message.textContent = "Невірний код. Спробуйте ще раз.";
    input.value = "";
    input.focus();

    if (wrongCount >= 3 && hint) {
      hint.hidden = false;
    }
  }
});
