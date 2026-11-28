const hideButtons = document.querySelectorAll(".hide-btn");
const showButton = document.getElementById("showButton");
const jobCards = document.querySelectorAll(".job-card");

const toggleFiltersBtn = document.getElementById("toggleFiltersBtn");
const filtersPanel = document.getElementById("filtersPanel");
const cityFilter = document.getElementById("cityFilter");
const minPayFilter = document.getElementById("minPayFilter");
const resetFiltersBtn = document.getElementById("resetFiltersBtn");

toggleFiltersBtn.addEventListener("click", function () {
  filtersPanel.hidden = !filtersPanel.hidden;
});

function applyFilters() {
  const selectedCity = cityFilter.value;
  const minPay = Number(minPayFilter.value) || 0;

  jobCards.forEach(function (card) {
    if (card.dataset.manuallyHidden === "true") {
      card.hidden = true;
      return;
    }

    const cardCity = card.dataset.city;
    const cardPay = Number(card.dataset.pay) || 0;

    const matchesCity = selectedCity === "all" || cardCity === selectedCity;
    const matchesPay = cardPay >= minPay;

    card.hidden = !(matchesCity && matchesPay);
  });
}

hideButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    const card = button.closest(".job-card");
    if (card) {
      card.dataset.manuallyHidden = "true";
      card.hidden = true;
    }
  });
});

resetFiltersBtn.addEventListener("click", function () {
  cityFilter.value = "all";
  minPayFilter.value = "";
  applyFilters();
});

showButton.addEventListener("click", function () {
  jobCards.forEach(function (card) {
    card.dataset.manuallyHidden = "false";
  });
  applyFilters();
});

cityFilter.addEventListener("change", applyFilters);
minPayFilter.addEventListener("input", applyFilters);
