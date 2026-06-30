function formatStadiumTooltip(stadium) {
  const rows = [
    ["Stadium", stadium.stadium],
    ["City", stadium.city],
    ["Region", stadium.region],
    ["Country", stadium.country],
    ["Host city", stadium.hostCity],
    ["Home teams", Array.isArray(stadium.homeTeams) ? stadium.homeTeams.join(", ") : stadium.homeTeams],
    ["Year built", stadium.yearBuilt],
    ["Capacity", stadium.capacity && stadium.capacity.toLocaleString()],
    ["Total matches", (stadium.totalMatches || stadium.matchCount) && (stadium.totalMatches || stadium.matchCount).toLocaleString()]
  ].filter((row) => row[1] !== undefined && row[1] !== null && row[1] !== "");

  const image = stadium.imagePath
    ? `<img class="stadium-tooltip-image" src="${stadium.imagePath}" alt="${stadium.stadium}">`
    : "";

  const details = rows.map((row) => `<div><strong>${row[0]}:</strong> ${row[1]}</div>`).join("");

  return `${image}<div class="stadium-tooltip-details">${details}</div>`;
}

function renderNorthAmericaMap(selector, stadiums) {
  const container = document.querySelector(selector);

  if (!container || !Array.isArray(stadiums) || stadiums.length === 0) {
    return;
  }

  container.innerHTML = "";

  const map = L.map(container, {
    zoomControl: true,
    minZoom: 3,
    maxZoom: 8,
    worldCopyJump: false
  });
  const baseMinZoom = 3;

  const maxBounds = L.latLngBounds(
    L.latLng(14, -140),
    L.latLng(70, -52)
  );

  map.setMaxBounds(maxBounds);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 19,
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(map);

  const capacities = stadiums.map((stadium) => stadium.tournamentCapacity || stadium.capacity);
  const minCapacity = Math.min(...capacities);
  const maxCapacity = Math.max(...capacities);
  const markersLayer = L.layerGroup().addTo(map);
  const tooltip = document.querySelector(".map-tooltip") || (() => {
    const node = document.createElement("div");
    node.className = "map-tooltip";
    document.body.appendChild(node);
    return node;
  })();

  function positionTooltip(mouseX, mouseY) {
    const margin = 16;
    const tooltipRect = tooltip.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let left = mouseX + margin;
    let top = mouseY - 20;

    if (left + tooltipRect.width > viewportWidth - margin) {
      left = mouseX - tooltipRect.width - margin;
    }

    if (left < margin) {
      left = margin;
    }

    if (top + tooltipRect.height > viewportHeight - margin) {
      top = viewportHeight - tooltipRect.height - margin;
    }

    if (top < margin) {
      top = margin;
    }

    tooltip.style.left = `${left}px`;
    tooltip.style.top = `${top}px`;
  }

  function getRadius(capacityValue) {
    if (minCapacity === maxCapacity) {
      return 10;
    }

    const normalized = (capacityValue - minCapacity) / (maxCapacity - minCapacity);
    return 6 + Math.sqrt(normalized) * 10;
  }

  const markerColors = {
    Canada: "#f4a261",
    Mexico: "#2d6a4f",
    "United States": "#d62828"
  };

  const bounds = [];

  function drawMarkers(filteredStadiums) {
    markersLayer.clearLayers();
    tooltip.style.opacity = "0";

    const visibleBounds = [];

    filteredStadiums.forEach((stadium) => {
      const latLng = [stadium.latitude, stadium.longitude];
      visibleBounds.push(latLng);

      const marker = L.circleMarker(latLng, {
        className: "stadium-circle",
        radius: getRadius(stadium.tournamentCapacity || stadium.capacity),
        fillColor: markerColors[stadium.country] || "#ff4d6d",
        color: "#ffffff",
        weight: 2,
        opacity: 1,
        fillOpacity: 0.88
      }).addTo(markersLayer);

      marker.on("mouseover", function(event) {
        this.setStyle({
          weight: 3,
          fillOpacity: 1
        });
        tooltip.innerHTML = `<div class="stadium-tooltip">${formatStadiumTooltip(stadium)}</div>`;
        tooltip.style.opacity = "1";
        positionTooltip(event.originalEvent.clientX, event.originalEvent.clientY);
      });

      marker.on("mousemove", function(event) {
        positionTooltip(event.originalEvent.clientX, event.originalEvent.clientY);
      });

      marker.on("mouseout", function() {
        this.setStyle({
          weight: 2,
          fillOpacity: 0.88
        });
        tooltip.style.opacity = "0";
      });
    });

    if (visibleBounds.length > 0) {
      map.setMinZoom(baseMinZoom);
      map.fitBounds(visibleBounds, {
        padding: [36, 36]
      });
      map.setMinZoom(map.getZoom());
    }
  }

  drawMarkers(stadiums);

  window.setTimeout(() => {
    map.invalidateSize();
    drawMarkers(stadiums);
  }, 50);

  return {
    update(filteredStadiums) {
      drawMarkers(filteredStadiums);
    }
  };
}
