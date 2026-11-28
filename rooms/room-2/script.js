const number = 2;
const next = "../room-3/index.html";
const answerHash = "666836430489d9de100f394cbe6c48a64a07b6a6c1d9cd5df29206f95ff96a32";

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
