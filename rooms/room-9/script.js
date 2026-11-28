// Правильный пароль от двери
const CORRECT_PASSWORD = "4825";

// Счётчик неудачных попыток
let failedAttempts = 0;

// Элементы интерфейса
const passwordInput = document.getElementById("password-input");
const submitBtn = document.getElementById("submit-btn");
const message = document.getElementById("message");
const hintBox = document.getElementById("hint-box");
const inspectionBox = document.getElementById("inspection-box");
const inspectionText = document.getElementById("inspection-text");

// Осмотр предметов
document.getElementById("btn-telescope").addEventListener("click", () => {
    showInspection("В окуляр телескопа видна Луна, а на линзе нацарапано: «Вторая цифра кода равна количеству планет в Солнечной системе (после исключения Плутона)».");
});

document.getElementById("btn-journal").addEventListener("click", () => {
    showInspection("Запись в журнале: «Чтобы не забыть шифр, я спрятал первую цифру на самом верху — в названии этой страницы, а последнюю написал невидимыми чернилами прямо над кодовым замком».");
});

document.getElementById("btn-map").addEventListener("click", () => {
    showInspection("На старинной карте красным кружком обведены звёзды-близнецы Кастор и Поллукс. Рядом приписка: «Третья цифра — столько звёзд в этом созвездии обведено кружком».");
});

function showInspection(text) {
    inspectionBox.classList.remove("hidden");
    inspectionText.textContent = text;
}

// Проверка введённого кода
function checkPassword() {
    const userCode = passwordInput.value.trim();

    if (userCode === CORRECT_PASSWORD) {
        message.textContent = "Верно! Замок с тихим щелчком открылся. Путь свободен!";
        message.className = "status-msg success";
        passwordInput.disabled = true;
        submitBtn.disabled = true;

        // Раскомментируйте строку ниже и впишите имя файла следующей комнаты, когда объедините проект:
        // setTimeout(() => { window.location.href = "room2.html"; }, 2000);
    } else {
        failedAttempts++;
        message.textContent = `Неверный код! Попыток использовано: ${failedAttempts}`;
        message.className = "status-msg error";
        passwordInput.value = "";
        passwordInput.focus();

        // После 3 ошибок открываем блок с подсказкой
        if (failedAttempts >= 3) {
            hintBox.classList.remove("hidden");
        }
    }
}

submitBtn.addEventListener("click", checkPassword);

passwordInput.addEventListener("keypress", (event) => {
    if (event.key === "Enter") {
        checkPassword();
    }
});