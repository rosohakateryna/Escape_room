const number = 3;
const next = "../finale/index.html";
const answerHash = "07c903ce633842c12f7430406521a6d57fd72de978b2c667a5bf8ec2cc7f9a9c";

const form = document.querySelector("#lock");
const message = document.querySelector("#message");
let mistakes = 0;
document.querySelector("#number").textContent = "Кімната " + number;

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const answer = form.elements.answer.value.trim().toLowerCase();
  const bytes = new TextEncoder().encode(answer);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");

  if (hash === answerHash) {
    window.location.href = next;
    return;
  }

  message.textContent = "Код не підійшов. Спробуй ще раз.";
  mistakes += 1;
  if (mistakes >= 3) document.querySelector("#hint").hidden = false;
});