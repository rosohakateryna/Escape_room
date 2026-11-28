const number = 2;
const next = "../room-3/index.html";
const answerHash = "013f12404ac0fb387631df1511d3cc83c3b63ca5bee5d7ecd089b49191d3cad9  ";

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
  message.textContent = "Доступ заборонено! Код не підійшов.";
  mistakes += 1;
  if (mistakes >= 3) document.querySelector("#hint").hidden = false;
});
