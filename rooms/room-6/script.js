const stations = [...document.querySelectorAll("[data-station]")];
const route = document.getElementById("route");
const check = document.getElementById("check");
const reset = document.getElementById("reset");
const message = document.getElementById("message");
const hint = document.getElementById("hint");
const next = document.getElementById("next");

const sound = document.getElementById("sound");
let soundEnabled = true;
let departureAudio;

sound.addEventListener("click", () => {
  soundEnabled = !soundEnabled;
  sound.setAttribute("aria-pressed", String(soundEnabled));
  sound.textContent = soundEnabled ? "Звук потяга · увімкнено" : "Звук потяга · вимкнено";
  if (!soundEnabled && departureAudio) departureAudio.muted = true;
});

const code = document.getElementById("code");
const correctRoute = ["spark", "echo", "wave", "pulse", "frost", "bridge"];
let selected = [];
let attempts = 0;

// Кожне натискання додає станцію до маршруту.
for (const station of stations) {
  station.addEventListener("click", () => {
    selected.push(station);
    station.classList.add("r6-selected");
    const complete = selected.length === correctRoute.length;
    for (const button of stations) {
      button.disabled = complete || selected.includes(button);
    }
    route.textContent = selected.map(button => button.dataset.name).join(" → ");
    check.disabled = !complete;
    (complete ? code : stations.find(button => !button.disabled)).focus();
  });
}

// Скидаємо маршрут, але зберігаємо кількість невдалих спроб.
function clearRoute() {
  selected = [];
  for (const station of stations) {
    station.disabled = false;
    station.classList.remove("r6-selected");
  }
  route.textContent = "Маршрут ще порожній.";
  check.disabled = true;
}

reset.addEventListener("click", () => {
  clearRoute();
  code.value = "";
  message.textContent = "";
  stations[0].focus();
});

check.addEventListener("click", () => {
  const isCorrect = correctRoute.every((id, index) => selected[index]?.dataset.station === id);
  if (!/^\d{3}$/.test(code.value)) {
    message.textContent = "Введи три цифри коду відправлення.";
    code.focus();
    return;
  }

  const enteredRouteCode = [1, 3, 5].map(index => selected[index].dataset.digit).join("");
  if (isCorrect && code.value === enteredRouteCode) {
    message.textContent = "Маршрут відновлено! Потяг вирушає, двері до архіву відкрито.";
    next.hidden = false;
    check.disabled = true;
    reset.disabled = true;
    code.readOnly = true;
    hint.hidden = true;
    document.body.classList.add("r6-departed");
    if (soundEnabled) {
      departureAudio = new Audio("departure.wav");
      departureAudio.volume = 0.65;
      departureAudio.play().catch(() => {});
    }
    next.focus();
    return;
  }

  attempts += 1;
  hint.hidden = attempts < 3;
  if (isCorrect) {
    message.textContent = "Маршрут правильний. Звір сигнали на парних зупинках.";
    code.focus();
    return;
  }

  clearRoute();
  code.value = "";
  message.textContent = "Потяг не рушив. Звір маршрут із записом диспетчера.";
  stations[0].focus();
});
