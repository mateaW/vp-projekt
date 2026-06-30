document.addEventListener("DOMContentLoaded", () => {
  fetch("data/stadiums.json?v=2", { cache: "no-store" })
    .then((response) => {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      return response.json();
    })
    .then((stadiums) => {
      const mapController = renderNorthAmericaMap("#north-america-map", stadiums);
      initializeDashboard(stadiums, mapController);
      renderCountryPieChart("#country-pie-chart", stadiums);
      renderMatchesCapacityChart("#matches-capacity-chart", stadiums);
      renderYearBuiltTimeline("#year-built-chart", stadiums);
      renderMatchesBarChart("#matches-bar-chart", stadiums);
      renderStageStackedChart("#stage-stacked-chart", stadiums);
    })
    .catch((error) => {
      console.error("Stadium data could not be loaded.", error);
    });
});

function initializeDashboard(stadiums, mapController) {
  const countries = [...new Set(stadiums.map((stadium) => stadium.country))];
  const capacityValues = stadiums.map((stadium) => stadium.capacity);
  const matchValues = stadiums.map((stadium) => stadium.totalMatches || stadium.matchCount || 0);

  const state = {
    countries: new Set(countries),
    capacityMin: Math.min(...capacityValues),
    capacityMax: Math.max(...capacityValues),
    matchesMin: Math.min(...matchValues),
    matchesMax: Math.max(...matchValues)
  };

  const elements = {
    countryFilters: document.getElementById("country-filters"),
    capacityMin: document.getElementById("capacity-min"),
    capacityMax: document.getElementById("capacity-max"),
    matchesMin: document.getElementById("matches-min"),
    matchesMax: document.getElementById("matches-max"),
    capacityLabel: document.getElementById("capacity-range-label"),
    matchesLabel: document.getElementById("matches-range-label"),
    kpiStadiums: document.getElementById("kpi-stadiums"),
    kpiMatches: document.getElementById("kpi-matches"),
    kpiCapacity: document.getElementById("kpi-capacity"),
    filtersToggle: document.getElementById("filters-toggle"),
    filtersClose: document.getElementById("filters-close"),
    filtersSidebar: document.getElementById("filters-sidebar"),
    sidebarBackdrop: document.getElementById("sidebar-backdrop"),
    clearFilters: document.getElementById("clear-filters")
  };

  setupFiltersSidebar(elements);
  const countryCheckboxes = [];

  countries.forEach((country) => {
    const label = document.createElement("label");
    label.className = "checkbox-item";

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = true;
    checkbox.value = country;
    checkbox.addEventListener("change", () => {
      if (checkbox.checked) {
        state.countries.add(country);
      } else {
        state.countries.delete(country);
      }
      applyFilters();
    });

    const text = document.createElement("span");
    text.textContent = country;

    label.appendChild(checkbox);
    label.appendChild(text);
    elements.countryFilters.appendChild(label);
    countryCheckboxes.push(checkbox);
  });

  setupRange(elements.capacityMin, capacityValues, state.capacityMin);
  setupRange(elements.capacityMax, capacityValues, state.capacityMax);
  setupRange(elements.matchesMin, matchValues, state.matchesMin);
  setupRange(elements.matchesMax, matchValues, state.matchesMax);

  elements.capacityMin.addEventListener("input", () => {
    state.capacityMin = Math.min(Number(elements.capacityMin.value), state.capacityMax);
    elements.capacityMin.value = state.capacityMin;
    applyFilters();
  });

  elements.capacityMax.addEventListener("input", () => {
    state.capacityMax = Math.max(Number(elements.capacityMax.value), state.capacityMin);
    elements.capacityMax.value = state.capacityMax;
    applyFilters();
  });

  elements.matchesMin.addEventListener("input", () => {
    state.matchesMin = Math.min(Number(elements.matchesMin.value), state.matchesMax);
    elements.matchesMin.value = state.matchesMin;
    applyFilters();
  });

  elements.matchesMax.addEventListener("input", () => {
    state.matchesMax = Math.max(Number(elements.matchesMax.value), state.matchesMin);
    elements.matchesMax.value = state.matchesMax;
    applyFilters();
  });

  if (elements.clearFilters) {
    elements.clearFilters.addEventListener("click", () => {
      state.countries = new Set(countries);
      state.capacityMin = Math.min(...capacityValues);
      state.capacityMax = Math.max(...capacityValues);
      state.matchesMin = Math.min(...matchValues);
      state.matchesMax = Math.max(...matchValues);

      countryCheckboxes.forEach((checkbox) => {
        checkbox.checked = true;
      });

      elements.capacityMin.value = state.capacityMin;
      elements.capacityMax.value = state.capacityMax;
      elements.matchesMin.value = state.matchesMin;
      elements.matchesMax.value = state.matchesMax;

      applyFilters();
    });
  }

  function applyFilters() {
    elements.capacityLabel.textContent = `${formatNumber(state.capacityMin)} - ${formatNumber(state.capacityMax)}`;
    elements.matchesLabel.textContent = `${state.matchesMin} - ${state.matchesMax}`;

    const filtered = stadiums.filter((stadium) => {
      const matches = stadium.totalMatches || stadium.matchCount || 0;
      return state.countries.has(stadium.country)
        && stadium.capacity >= state.capacityMin
        && stadium.capacity <= state.capacityMax
        && matches >= state.matchesMin
        && matches <= state.matchesMax;
    });

    updateKpis(filtered, elements);
    mapController.update(filtered);
    renderCountryPieChart("#country-pie-chart", filtered);
    renderMatchesCapacityChart("#matches-capacity-chart", filtered);
    renderYearBuiltTimeline("#year-built-chart", filtered);
    renderMatchesBarChart("#matches-bar-chart", filtered);
    renderStageStackedChart("#stage-stacked-chart", filtered);
  }

  applyFilters();
}

function setupFiltersSidebar(elements) {
  const {
    filtersToggle,
    filtersClose,
    filtersSidebar,
    sidebarBackdrop
  } = elements;

  if (!filtersToggle || !filtersClose || !filtersSidebar || !sidebarBackdrop) {
    return;
  }

  function openSidebar() {
    filtersSidebar.classList.add("is-open");
    sidebarBackdrop.classList.add("is-open");
    filtersSidebar.setAttribute("aria-hidden", "false");
    filtersToggle.setAttribute("aria-expanded", "true");
  }

  function closeSidebar() {
    filtersSidebar.classList.remove("is-open");
    sidebarBackdrop.classList.remove("is-open");
    filtersSidebar.setAttribute("aria-hidden", "true");
    filtersToggle.setAttribute("aria-expanded", "false");
  }

  filtersToggle.addEventListener("click", openSidebar);
  filtersClose.addEventListener("click", closeSidebar);
  sidebarBackdrop.addEventListener("click", closeSidebar);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeSidebar();
    }
  });
}

function setupRange(input, values, initialValue) {
  input.min = Math.min(...values);
  input.max = Math.max(...values);
  input.step = 1;
  input.value = initialValue;
}

function updateKpis(filtered, elements) {
  const totalStadiums = filtered.length;
  const totalMatches = filtered.reduce((sum, stadium) => sum + (stadium.totalMatches || stadium.matchCount || 0), 0);
  const averageCapacity = totalStadiums === 0
    ? 0
    : Math.round(filtered.reduce((sum, stadium) => sum + stadium.capacity, 0) / totalStadiums);

  elements.kpiStadiums.textContent = totalStadiums.toString();
  elements.kpiMatches.textContent = totalMatches.toString();
  elements.kpiCapacity.textContent = formatNumber(averageCapacity);
}

function formatNumber(value) {
  return value.toLocaleString();
}
