const stations = [...document.querySelectorAll("[data-station]")];
const route = document.getElementById("route");
const check = document.getElementById("check");
const reset = document.getElementById("reset");
const message = document.getElementById("message");
const hint = document.getElementById("hint");
const next = document.getElementById("next");

const correctRoute = ["spark", "wave", "pulse", "bridge"];
let selected = [];
let attempts = 0;

// Кожне натискання додає станцію до маршруту.
for (const station of stations) {
  station.addEventListener("click", () => {
    selected.push(station);
    station.disabled = true;
    route.textContent = selected.map(button => button.lastChild.textContent.trim()).join(" → ");
    check.disabled = selected.length !== stations.length;
    (check.disabled ? stations.find(button => !button.disabled) : check).focus();
  });
}

// Скидаємо маршрут, але зберігаємо кількість невдалих спроб.
function clearRoute() {
  selected = [];
  for (const station of stations) station.disabled = false;
  route.textContent = "Маршрут ще порожній.";
  check.disabled = true;
}

reset.addEventListener("click", () => {
  clearRoute();
  message.textContent = "";
  stations[0].focus();
});

check.addEventListener("click", () => {
  const isCorrect = correctRoute.every((id, index) => selected[index]?.dataset.station === id);
  if (isCorrect) {
    message.textContent = "Маршрут відновлено! Потяг вирушає, двері до архіву відкрито.";
    next.hidden = false;
    check.disabled = true;
    reset.disabled = true;
    hint.hidden = true;
    next.focus();
    return;
  }

  attempts += 1;
  clearRoute();
  message.textContent = "Потяг не рушив. Звір порядок станцій із записом диспетчера.";
  hint.hidden = attempts < 3;
  stations[0].focus();
});
