
const SECRET_CODE = "7429";
const MAX_FAILED_ATTEMPTS = 3;

let failedAttempts = 0;
let isRoomSolved = false;

const itemsData = {
  painting: {
    title: "Стара картина",
    description:
      "На полотні зображено нічний маяк і штормове море. У нижньому правому куті ледь помітний підпис художника, але цифр тут немає."
  },
  bookshelf: {
    title: "Книжкова полиця",
    description:
      "Серед старих томів виділяється пошарпаний щоденник. На закладці червоним чорнилом виведено: «Перші дві цифри коду — 74»."
  },
  desk: {
    title: "Записка на столі",
    description:
      "На дерев’яному столі лежить зім’ятий аркуш паперу з поспішним почерком: «Не забудь хвіст шифру — 29»."
  },
  door: {
    title: "Двері з кодовим замком",
    description:
      "Масивні дубові двері обладнані електронним замком із чотирма кнопками. Потрібно ввести правильний 4-значний код."
  }
};

const hotspotButtons = document.querySelectorAll(".hotspot");
const itemTitleEl = document.getElementById("item-title");
const itemDescriptionEl = document.getElementById("item-description");
const codeInputEl = document.getElementById("code-input");
const submitCodeBtn = document.getElementById("submit-code-btn");
const feedbackEl = document.getElementById("feedback-message");
const attemptsCounterEl = document.getElementById("attempts-counter");
const hintBoxEl = document.getElementById("hint-box");

// Обробка натискання на предмети в кімнаті
hotspotButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const itemKey = button.dataset.item;
    const item = itemsData[itemKey];

    if (!item) return;

    itemTitleEl.textContent = item.title;
    itemDescriptionEl.textContent = item.description;
  });
});

// Перевірка введеного коду
function checkCode() {
  if (isRoomSolved) return;

  const enteredCode = codeInputEl.value.trim();

  if (enteredCode.length < 4) {
    setFeedback("Введіть усі 4 цифри коду.", "error");
    return;
  }

  if (enteredCode === SECRET_CODE) {
    isRoomSolved = true;
    setFeedback("Замок клацнув! Двері відчинено — кімнату пройдено!", "success");
    codeInputEl.disabled = true;
    submitCodeBtn.disabled = true;
    itemTitleEl.textContent = "Вихід відкрито";
    itemDescriptionEl.textContent =
      "Вітаємо! Ви розгадали шифр кімнати та можете переходити до наступного етапу.";
    return;
  }

  // Якщо код неправильний
  failedAttempts += 1;
  attemptsCounterEl.textContent = `Невдалих спроб: ${failedAttempts} / ${MAX_FAILED_ATTEMPTS}`;
  setFeedback("Невірний код. Спробуйте ще раз.", "error");
  codeInputEl.value = "";
  codeInputEl.focus();

  if (failedAttempts >= MAX_FAILED_ATTEMPTS) {
    hintBoxEl.classList.remove("hidden");
  }
}

function setFeedback(message, type) {
  feedbackEl.textContent = message;
  feedbackEl.className = `feedback ${type}`;
}

submitCodeBtn.addEventListener("click", checkCode);

codeInputEl.addEventListener("keydown", (event) => {
  if (event.key === "Enter") {
    checkCode();
  }
});

// Дозволяємо вводити лише цифри
codeInputEl.addEventListener("input", () => {
  codeInputEl.value = codeInputEl.value.replace(/\D/g, "");
});