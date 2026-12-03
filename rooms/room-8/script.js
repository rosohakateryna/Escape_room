// Код доступу: 8351
const SECRET_CODE = "8351";
const MAX_FAILED_ATTEMPTS = 3;

let failedAttempts = 0;
let isRoomSolved = false;
let isServerPowered = false;
let isScannerDecoded = false;
let currentActiveItem = null;

// Елементи DOM
const nodeButtons = document.querySelectorAll(".node-btn");
const itemTagEl = document.getElementById("item-tag");
const itemTitleEl = document.getElementById("item-title");
const itemDescriptionEl = document.getElementById("item-description");
const itemActionAreaEl = document.getElementById("item-action-area");

const serverBadgeEl = document.getElementById("server-badge");
const scannerBadgeEl = document.getElementById("scanner-badge");
const sysStatusEl = document.getElementById("sys-status");

const codeInputEl = document.getElementById("code-input");
const submitCodeBtn = document.getElementById("submit-code-btn");
const feedbackEl = document.getElementById("feedback-message");
const attemptsCounterEl = document.getElementById("attempts-counter");
const hintBoxEl = document.getElementById("hint-box");
const nextStageBtn = document.getElementById("next-stage-btn");

// Відображення даних обраного об'єкта
function renderItem(itemKey) {
  currentActiveItem = itemKey;
  itemActionAreaEl.innerHTML = "";
  itemActionAreaEl.classList.add("hidden");

  nodeButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.item === itemKey);
  });

  if (itemKey === "monolith") {
    itemTagEl.textContent = "// OBJ_01 :: АРХІТЕКТУРА ШИФРУ";
    itemTitleEl.textContent = "МОНОЛІТНИЙ ЕКРАН";
    itemDescriptionEl.innerHTML =
      "На матовій скляній панелі вигравіювано матрицю послідовності ключа для Сектору 08:<br><br>" +
      "<strong>ПОРЯДОК ВВЕДЕННЯ: [ Δ-2 ] — [ Δ-4 ] — [ Δ-1 ] — [ Δ-3 ]</strong><br><br>" +
      "Самі значення фрагментів Δ розподілені між вузлами приміщення.";
  }

  if (itemKey === "server") {
    itemTagEl.textContent = "// OBJ_02 :: СХОВИЩЕ ДАНИХ";
    itemTitleEl.textContent = "СЕРВЕРНИЙ МАСИВ";

    if (!isServerPowered) {
      itemDescriptionEl.textContent =
        "Стійка знеструмлена. Індикатори живлення згасли. Доступ до локальних реєстрів пам'яті заблоковано.";
      
      const powerBtn = document.createElement("button");
      powerBtn.type = "button";
      powerBtn.className = "mini-action-btn";
      powerBtn.textContent = "[ ПОДАТИ РЕЗЕРВНЕ ЖИВЛЕННЯ ]";
      powerBtn.addEventListener("click", () => {
        isServerPowered = true;
        serverBadgeEl.textContent = "ONLINE";
        serverBadgeEl.classList.add("online");
        renderItem("server");
      });

      itemActionAreaEl.appendChild(powerBtn);
      itemActionAreaEl.classList.remove("hidden");
    } else {
      itemDescriptionEl.innerHTML =
        "Живлення відновлено. Зчитано перші два сегменти реєстру:<br><br>" +
        "• <strong>Δ-1</strong> = кількість континентів на Землі мінус 2 (7 - 2 = <strong>5</strong>)<br>" +
        "• <strong>Δ-2</strong> = бітів в одному байті (<strong>8</strong>)";
    }
  }

  if (itemKey === "scanner") {
    itemTagEl.textContent = "// OBJ_03 :: АНАЛІЗАТОР";
    itemTitleEl.textContent = "ДЕШИФРАТОР СТОЛУ";

    if (!isScannerDecoded) {
      itemDescriptionEl.textContent =
        "На металевій поверхні закріплено кристал пам'яті з пошкодженим сектором. Потрібно запустити глибоке сканування.";

      const scanBtn = document.createElement("button");
      scanBtn.type = "button";
      scanBtn.className = "mini-action-btn";
      scanBtn.textContent = "[ ЗАПУСТИТИ ДЕШИФРУВАННЯ ]";
      scanBtn.addEventListener("click", () => {
        scanBtn.disabled = true;
        scanBtn.textContent = "ОБРОБКА СИГНАЛУ...";
        
        setTimeout(() => {
          isScannerDecoded = true;
          scannerBadgeEl.textContent = "РОЗШИФРОВАНО";
          scannerBadgeEl.classList.add("online");
          renderItem("scanner");
        }, 700);
      });

      itemActionAreaEl.appendChild(scanBtn);
      itemActionAreaEl.classList.remove("hidden");
    } else {
      itemDescriptionEl.innerHTML =
        "Структуру кристалу відновлено. Отримано останні два сегменти:<br><br>" +
        "• <strong>Δ-3</strong> = перше непарне натуральне число (<strong>1</strong>)<br>" +
        "• <strong>Δ-4</strong> = сторін у трикутника (<strong>3</strong>)";
    }
  }

  if (itemKey === "door") {
    itemTagEl.textContent = "// OBJ_04 :: ПЕРИМЕТР";
    itemTitleEl.textContent = "ГЕРМОШЛЮЗ ВИХОДУ";
    itemDescriptionEl.textContent =
      "Масивна титанова плита блокує вихід із Сектору 08. Введіть 4-значний ключ у термінал нижче згідно зі схемою Моноліту (OBJ_01).";
  }
}

nodeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    renderItem(button.dataset.item);
  });
});

// Перевірка коду
function checkCode() {
  if (isRoomSolved) return;

  const enteredCode = codeInputEl.value.trim();

  if (enteredCode.length < 4) {
    setFeedback("ПОМИЛКА: ПОТРІБНО 4 ЦИФРИ.", "error");
    return;
  }

  if (enteredCode === SECRET_CODE) {
    isRoomSolved = true;
    setFeedback("ДОСТУП ДОЗВОЛЕНО. ГЕРМОШЛЮЗ СЕКТОРУ 08 ВІДЧИНЯЄТЬСЯ.", "success");
    sysStatusEl.textContent = "STATUS: UNLOCKED";
    sysStatusEl.className = "status-unlocked";

    codeInputEl.disabled = true;
    submitCodeBtn.disabled = true;

    itemTagEl.textContent = "// СИСТЕМНЕ ПОВІДОМЛЕННЯ";
    itemTitleEl.textContent = "ПРОТОКОЛ ІЗОЛЯЦІЇ ЗНЯТО";
    itemDescriptionEl.textContent =
      "Ви успішно синхронізували дані Сектору 08 та відкрили шлюз. Натисніть кнопку нижче, щоб перейти далі.";
    itemActionAreaEl.classList.add("hidden");

    // Показуємо кнопку переходу на наступну сторінку
    nextStageBtn.classList.remove("hidden");
    return;
  }

  failedAttempts += 1;
  attemptsCounterEl.textContent = `ПОМИЛКИ: ${failedAttempts} / ${MAX_FAILED_ATTEMPTS}`;
  setFeedback("ВІДМОВА В ДОСТУПІ: НЕВІРНИЙ КЛЮЧ.", "error");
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

codeInputEl.addEventListener("input", () => {
  codeInputEl.value = codeInputEl.value.replace(/\D/g, "");
});
