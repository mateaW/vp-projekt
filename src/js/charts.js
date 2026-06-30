function renderCountryPieChart(selector, stadiums) {
  const container = d3.select(selector);

  if (container.empty()) {
    return;
  }

  container.selectAll("*").remove();

  const width = container.node().clientWidth || 520;
  const height = 320;
  const radius = Math.min(width, height) * 0.32;

  const colorScale = d3.scaleOrdinal()
    .domain(["Canada", "United States", "Mexico"])
    .range(["#f4a261", "#d62828", "#2d6a4f"]);

  const grouped = d3.rollups(
    stadiums,
    (values) => values.length,
    (stadium) => stadium.country
  ).map(([country, count]) => ({ country, count }));

  if (grouped.length === 0) {
    const svg = container
      .append("svg")
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr("class", "pie-chart-svg");

    svg
      .append("text")
      .attr("x", width / 2)
      .attr("y", height / 2)
      .attr("class", "pie-empty-label")
      .text("No stadiums match the selected filters.");

    return;
  }

  const svg = container
    .append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("class", "pie-chart-svg");

  const chartGroup = svg
    .append("g")
    .attr("transform", `translate(${width * 0.36}, ${height / 2})`);

  const pie = d3.pie()
    .sort(null)
    .value((d) => d.count);

  const arc = d3.arc()
    .innerRadius(0)
    .outerRadius(radius);

  const hoverArc = d3.arc()
    .innerRadius(0)
    .outerRadius(radius + 10);

  const labelArc = d3.arc()
    .innerRadius(radius * 0.7)
    .outerRadius(radius * 0.7);

  chartGroup
    .selectAll("path")
    .data(pie(grouped))
    .join("path")
    .attr("d", arc)
    .attr("fill", (d) => colorScale(d.data.country))
    .attr("stroke", "#ffffff")
    .attr("stroke-width", 2)
    .on("mouseenter", function(event, d) {
      d3.select(this)
        .transition()
        .duration(140)
        .attr("d", hoverArc(d));
    })
    .on("mouseleave", function(event, d) {
      d3.select(this)
        .transition()
        .duration(140)
        .attr("d", arc(d));
    });

  chartGroup
    .selectAll("text")
    .data(pie(grouped))
    .join("text")
    .attr("transform", (d) => `translate(${labelArc.centroid(d)})`)
    .attr("class", "pie-slice-label")
    .each(function(d) {
      const total = d3.sum(grouped, (item) => item.count);
      const percentage = total === 0 ? 0 : Math.round((d.data.count / total) * 100);
      const text = d3.select(this);

      text.selectAll("tspan").remove();

      text.append("tspan")
        .attr("x", 0)
        .attr("dy", "-0.2em")
        .text(d.data.count);

      text.append("tspan")
        .attr("x", 0)
        .attr("dy", "1.1em")
        .text(`${percentage}%`);
    });

  const legend = svg
    .append("g")
    .attr("transform", `translate(${width * 0.68}, ${height * 0.28})`);

  const legendItems = legend
    .selectAll("g")
    .data(grouped)
    .join("g")
    .attr("transform", (_, index) => `translate(0, ${index * 36})`);

  legendItems
    .append("circle")
    .attr("r", 8)
    .attr("fill", (d) => colorScale(d.country));

  legendItems
    .append("text")
    .attr("x", 18)
    .attr("y", 4)
    .attr("class", "pie-legend-label")
    .text((d) => `${d.country} (${d.count})`);
}

function renderMatchesBarChart(selector, stadiums) {
  const container = d3.select(selector);

  if (container.empty()) {
    return;
  }

  container.selectAll("*").remove();

  const data = [...stadiums]
    .map((stadium) => ({
      label: stadium.hostCity,
      matches: stadium.totalMatches || stadium.matchCount || 0,
      country: stadium.country
    }))
    .sort((a, b) => b.matches - a.matches || d3.ascending(a.label, b.label));

  const width = container.node().clientWidth || 420;
  const barHeight = 30;
  const gap = 10;
  const margin = { top: 8, right: 24, bottom: 12, left: 180 };
  const height = Math.max(220, margin.top + margin.bottom + data.length * (barHeight + gap));

  const svg = container
    .append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("class", "bar-chart-svg");

  if (data.length === 0) {
    svg
      .append("text")
      .attr("x", width / 2)
      .attr("y", height / 2)
      .attr("class", "pie-empty-label")
      .text("No stadiums match the selected filters.");
    return;
  }

  const colorScale = d3.scaleOrdinal()
    .domain(["Canada", "United States", "Mexico"])
    .range(["#f4a261", "#d62828", "#2d6a4f"]);

  const x = d3.scaleLinear()
    .domain([0, d3.max(data, (d) => d.matches)])
    .range([margin.left, width - margin.right]);

  const y = d3.scaleBand()
    .domain(data.map((d) => d.label))
    .range([margin.top, height - margin.bottom])
    .padding(0.24);

  svg
    .append("g")
    .attr("class", "bar-grid")
    .attr("transform", `translate(0, ${height - margin.bottom})`)
    .call(
      d3.axisBottom(x)
        .ticks(5)
        .tickSize(-(height - margin.top - margin.bottom))
    )
    .call((g) => g.select(".domain").remove());

  svg
    .append("g")
    .selectAll("text")
    .data(data)
    .join("text")
    .attr("class", "bar-label")
    .attr("x", margin.left - 12)
    .attr("y", (d) => (y(d.label) || 0) + y.bandwidth() / 2 + 4)
    .attr("text-anchor", "end")
    .text((d) => d.label);

  svg
    .append("g")
    .selectAll("rect")
    .data(data)
    .join("rect")
    .attr("class", "match-bar")
    .attr("x", margin.left)
    .attr("y", (d) => y(d.label))
    .attr("width", (d) => x(d.matches) - margin.left)
    .attr("height", y.bandwidth())
    .attr("rx", 7)
    .attr("fill", (d) => colorScale(d.country));

  svg
    .append("g")
    .selectAll("text")
    .data(data)
    .join("text")
    .attr("class", "bar-value")
    .attr("x", (d) => x(d.matches) + 8)
    .attr("y", (d) => (y(d.label) || 0) + y.bandwidth() / 2 + 4)
    .text((d) => d.matches);
}

function renderMatchesCapacityChart(selector, stadiums) {
  const container = d3.select(selector);

  if (container.empty()) {
    return;
  }

  container.selectAll("*").remove();

  const width = container.node().clientWidth || 520;
  const height = 320;
  const margin = { top: 18, right: 22, bottom: 44, left: 58 };

  const svg = container
    .append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("class", "scatter-chart-svg");
  const tooltip = d3.select("body")
    .selectAll(".chart-tooltip")
    .data([null])
    .join("div")
    .attr("class", "chart-tooltip")
    .style("opacity", 0);

  function positionTooltip(mouseX, mouseY) {
    const margin = 16;
    const tooltipNode = tooltip.node();
    const tooltipRect = tooltipNode.getBoundingClientRect();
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

    tooltip
      .style("left", `${left}px`)
      .style("top", `${top}px`);
  }

  if (stadiums.length === 0) {
    svg
      .append("text")
      .attr("x", width / 2)
      .attr("y", height / 2)
      .attr("class", "pie-empty-label")
      .text("No stadiums match the selected filters.");
    return;
  }

  const colorScale = d3.scaleOrdinal()
    .domain(["Canada", "United States", "Mexico"])
    .range(["#f4a261", "#d62828", "#2d6a4f"]);

  const x = d3.scaleLinear()
    .domain(d3.extent(stadiums, (d) => d.capacity))
    .nice()
    .range([margin.left, width - margin.right]);

  const y = d3.scaleLinear()
    .domain([0, d3.max(stadiums, (d) => d.totalMatches || d.matchCount || 0)])
    .nice()
    .range([height - margin.bottom, margin.top]);

  svg
    .append("g")
    .attr("class", "scatter-grid")
    .attr("transform", `translate(0, ${height - margin.bottom})`)
    .call(
      d3.axisBottom(x)
        .ticks(5)
        .tickFormat((value) => `${Math.round(value / 1000)}k`)
        .tickSize(-(height - margin.top - margin.bottom))
    )
    .call((g) => g.select(".domain").remove());

  svg
    .append("g")
    .attr("class", "scatter-grid")
    .attr("transform", `translate(${margin.left}, 0)`)
    .call(
      d3.axisLeft(y)
        .ticks(5)
        .tickSize(-(width - margin.left - margin.right))
    )
    .call((g) => g.select(".domain").remove());

  svg
    .append("text")
    .attr("class", "axis-label")
    .attr("x", width / 2)
    .attr("y", height - 10)
    .attr("text-anchor", "middle")
    .text("Capacity");

  svg
    .append("text")
    .attr("class", "axis-label")
    .attr("transform", `translate(16, ${height / 2}) rotate(-90)`)
    .attr("text-anchor", "middle")
    .text("Total matches");

  const points = svg
    .append("g")
    .selectAll("g")
    .data(stadiums)
    .join("g")
    .attr("transform", (d) => `translate(${x(d.capacity)}, ${y(d.totalMatches || d.matchCount || 0)})`);

  points
    .append("circle")
    .attr("class", "scatter-point")
    .attr("r", 8)
    .attr("fill", (d) => colorScale(d.country))
    .on("mouseenter", function(event, d) {
      d3.select(this).attr("r", 10);
      tooltip
        .style("opacity", 1)
        .html(`
          <div class="chart-tooltip-card">
          <div><strong>Stadium:</strong> ${d.hostCity}</div>
          <div><strong>Total matches:</strong> ${d.totalMatches || d.matchCount || 0}</div>
          <div><strong>Capacity:</strong> ${d.capacity.toLocaleString()}</div>
          </div>
        `);
      positionTooltip(event.clientX, event.clientY);
    })
    .on("mousemove", function(event) {
      positionTooltip(event.clientX, event.clientY);
    })
    .on("mouseleave", function() {
      d3.select(this).attr("r", 8);
      tooltip.style("opacity", 0);
    });
}

function renderYearBuiltTimeline(selector, stadiums) {
  const container = d3.select(selector);

  if (container.empty()) {
    return;
  }

  container.selectAll("*").remove();

  const width = container.node().clientWidth || 520;
  const rowHeight = 34;
  const margin = { top: 24, right: 28, bottom: 58, left: 138 };

  const tooltip = d3.select("body")
    .selectAll(".chart-tooltip")
    .data([null])
    .join("div")
    .attr("class", "chart-tooltip")
    .style("opacity", 0);

  function positionTooltip(mouseX, mouseY) {
    const offset = 16;
    const tooltipNode = tooltip.node();
    const tooltipRect = tooltipNode.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;

    let left = mouseX + offset;
    let top = mouseY - 20;

    if (left + tooltipRect.width > viewportWidth - offset) {
      left = mouseX - tooltipRect.width - offset;
    }

    if (left < offset) {
      left = offset;
    }

    if (top + tooltipRect.height > viewportHeight - offset) {
      top = viewportHeight - tooltipRect.height - offset;
    }

    if (top < offset) {
      top = offset;
    }

    tooltip
      .style("left", `${left}px`)
      .style("top", `${top}px`);
  }

  const colorScale = d3.scaleOrdinal()
    .domain(["Canada", "United States", "Mexico"])
    .range(["#f4a261", "#d62828", "#2d6a4f"]);

  const data = [...stadiums]
    .filter((stadium) => Number.isFinite(stadium.yearBuilt))
    .sort((a, b) => a.yearBuilt - b.yearBuilt || d3.ascending(a.hostCity, b.hostCity));

  const height = Math.max(420, margin.top + margin.bottom + data.length * rowHeight);

  const svg = container
    .append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("class", "scatter-chart-svg");

  if (stadiums.length === 0) {
    svg
      .append("text")
      .attr("x", width / 2)
      .attr("y", height / 2)
      .attr("class", "pie-empty-label")
      .text("No stadiums match the selected filters.");
    return;
  }

  if (data.length === 0) {
    svg
      .append("text")
      .attr("x", width / 2)
      .attr("y", height / 2)
      .attr("class", "pie-empty-label")
      .text("No year built data available.");
    return;
  }

  const minYear = d3.min(data, (d) => d.yearBuilt);
  const maxYear = d3.max(data, (d) => d.yearBuilt);

  const x = d3.scaleLinear()
    .domain([minYear - 1, maxYear + 1])
    .range([margin.left, width - margin.right]);

  const y = d3.scalePoint()
    .domain(data.map((d) => d.hostCity))
    .range([margin.top, height - margin.bottom])
    .padding(0.5);

  svg
    .append("g")
    .attr("class", "scatter-grid")
    .attr("transform", `translate(0, ${height - margin.bottom + 6})`)
    .call(
      d3.axisBottom(x)
        .tickFormat(d3.format("d"))
        .ticks(Math.min(8, Math.max(4, maxYear - minYear)))
    )
    .call((g) => g.select(".domain").attr("stroke", "#324861"));

  svg
    .append("line")
    .attr("x1", x(minYear - 1))
    .attr("x2", x(maxYear + 1))
    .attr("y1", margin.top - 6)
    .attr("y2", margin.top - 6)
    .attr("stroke", "transparent");

  const rows = svg
    .append("g")
    .selectAll("line")
    .data(data)
    .join("g")
    .attr("transform", (d) => `translate(0, ${y(d.hostCity)})`);

  rows
    .append("line")
    .attr("x1", margin.left)
    .attr("x2", width - margin.right)
    .attr("y1", 0)
    .attr("y2", 0)
    .attr("stroke", "#22364d")
    .attr("stroke-width", 1)
    .attr("stroke-dasharray", "4 5");

  rows
    .append("text")
    .attr("class", "bar-label")
    .attr("x", margin.left - 14)
    .attr("y", 4)
    .attr("text-anchor", "end")
    .text((d) => d.hostCity);

  rows
    .append("circle")
    .attr("cx", (d) => x(d.yearBuilt))
    .attr("cy", 0)
    .attr("r", 8)
    .attr("fill", (d) => colorScale(d.country))
    .attr("stroke", "#ffffff")
    .attr("stroke-width", 2)
    .style("cursor", "pointer")
    .on("mouseenter", function(event, d) {
      d3.select(this).attr("r", 10);
      tooltip
        .style("opacity", 1)
        .html(`
          <div class="chart-tooltip-card">
            <div><strong>Stadium:</strong> ${d.stadium}</div>
            <div><strong>Host city:</strong> ${d.hostCity}</div>
            <div><strong>Year built:</strong> ${d.yearBuilt}</div>
            <div><strong>Country:</strong> ${d.country}</div>
          </div>
        `);
      positionTooltip(event.clientX, event.clientY);
    })
    .on("mousemove", function(event) {
      positionTooltip(event.clientX, event.clientY);
    })
    .on("mouseleave", function() {
      d3.select(this).attr("r", 8);
      tooltip.style("opacity", 0);
    });

  rows
    .append("text")
    .attr("class", "stacked-legend-label")
    .attr("x", (d) => x(d.yearBuilt) + 12)
    .attr("y", 4)
    .attr("text-anchor", "start")
    .text((d) => d.yearBuilt);

  svg
    .append("text")
    .attr("class", "axis-label")
    .attr("x", (margin.left + width - margin.right) / 2)
    .attr("y", height - 12)
    .attr("text-anchor", "middle")
    .text("Year built");
}

function renderStageStackedChart(selector, stadiums) {
  const container = d3.select(selector);

  if (container.empty()) {
    return;
  }

  container.selectAll("*").remove();

  const data = [...stadiums]
    .map((stadium) => ({
      label: stadium.hostCity,
      groupStage: stadium.stageMatches?.groupStage || 0,
      roundOf32Stage: stadium.stageMatches?.roundOf32Stage || 0,
      roundOf16Stage: stadium.stageMatches?.roundOf16Stage || 0,
      quarterfinalStage: stadium.stageMatches?.quarterfinalStage || 0,
      semifinalStage: stadium.stageMatches?.semifinalStage || 0,
      thirdPlaceStage: stadium.stageMatches?.thirdPlaceStage || 0,
      finalStage: stadium.stageMatches?.finalStage || 0,
      totalMatches: stadium.totalMatches || stadium.matchCount || 0
    }))
    .sort((a, b) => b.totalMatches - a.totalMatches || d3.ascending(a.label, b.label));

  const width = container.node().clientWidth || 980;
  const barHeight = 22;
  const gap = 8;
  const margin = { top: 78, right: 40, bottom: 28, left: 170 };
  const height = Math.max(280, margin.top + margin.bottom + data.length * (barHeight + gap));

  const svg = container
    .append("svg")
    .attr("viewBox", `0 0 ${width} ${height}`)
    .attr("class", "stacked-chart-svg");

  if (data.length === 0) {
    svg
      .append("text")
      .attr("x", width / 2)
      .attr("y", height / 2)
      .attr("class", "pie-empty-label")
      .text("No stadiums match the selected filters.");
    return;
  }

  const keys = [
    "groupStage",
    "roundOf32Stage",
    "roundOf16Stage",
    "quarterfinalStage",
    "semifinalStage",
    "thirdPlaceStage",
    "finalStage"
  ];
  const colorScale = d3.scaleOrdinal()
    .domain(keys)
    .range(["#1d73d4", "#3e92ff", "#5aaf32", "#2d7d2b", "#8b3fb3", "#f4d35e", "#f4a261"]);

  const labels = {
    groupStage: "Group stage",
    roundOf32Stage: "Round of 32",
    roundOf16Stage: "Round of 16",
    quarterfinalStage: "Quarterfinal",
    semifinalStage: "Semifinal",
    thirdPlaceStage: "Third place",
    finalStage: "Final"
  };

  const x = d3.scaleLinear()
    .domain([0, d3.max(data, (d) => d.totalMatches)])
    .nice()
    .range([margin.left, width - margin.right]);

  const y = d3.scaleBand()
    .domain(data.map((d) => d.label))
    .range([margin.top, height - margin.bottom])
    .padding(0.22);

  svg
    .append("g")
    .attr("class", "stacked-grid")
    .attr("transform", `translate(0, ${height - margin.bottom})`)
    .call(
      d3.axisBottom(x)
        .ticks(6)
        .tickSize(-(height - margin.top - margin.bottom))
    )
    .call((g) => g.select(".domain").remove());

  const rows = svg
    .append("g")
    .selectAll("g")
    .data(data)
    .join("g")
    .attr("transform", (d) => `translate(0, ${y(d.label) || 0})`);

  rows
    .append("text")
    .attr("class", "bar-label")
    .attr("x", margin.left - 12)
    .attr("y", y.bandwidth() / 2 + 4)
    .attr("text-anchor", "end")
    .text((d) => d.label);

  rows
    .append("rect")
    .attr("class", "stacked-bar-track")
    .attr("x", margin.left)
    .attr("y", 0)
    .attr("width", x(d3.max(data, (d) => d.totalMatches)) - margin.left)
    .attr("height", y.bandwidth())
    .attr("rx", 4);

  rows.each(function(d) {
    let start = 0;
    const row = d3.select(this);

    keys.forEach((key) => {
      const value = d[key] || 0;
      if (value <= 0) {
        return;
      }

      row
        .append("rect")
        .attr("class", "stacked-bar-segment")
        .attr("x", x(start))
        .attr("y", 0)
        .attr("width", Math.max(0, x(start + value) - x(start)))
        .attr("height", y.bandwidth())
        .attr("rx", 4)
        .attr("fill", colorScale(key))
        .on("mouseenter", function() {
          d3.select(this)
            .transition()
            .duration(120)
            .attr("opacity", 0.78)
            .attr("stroke", "#ffffff")
            .attr("stroke-width", 2);
        })
        .on("mouseleave", function() {
          d3.select(this)
            .transition()
            .duration(120)
            .attr("opacity", 1)
            .attr("stroke", "none")
            .attr("stroke-width", 0);
        });

      row
        .append("text")
        .attr("class", "stacked-segment-value")
        .attr("x", x(start) + (x(start + value) - x(start)) / 2)
        .attr("y", y.bandwidth() / 2 + 4)
        .attr("text-anchor", "middle")
        .text(value);

      start += value;
    });
  });

  rows
    .on("mouseenter", function() {
      d3.select(this)
        .selectAll(".stacked-bar-segment")
        .transition()
        .duration(120)
        .attr("opacity", 0.8);

      d3.select(this)
        .select(".stacked-bar-track")
        .transition()
        .duration(120)
        .attr("fill", "#e2edf9");
    })
    .on("mouseleave", function() {
      d3.select(this)
        .selectAll(".stacked-bar-segment")
        .transition()
        .duration(120)
        .attr("opacity", 1);

      d3.select(this)
        .select(".stacked-bar-track")
        .transition()
        .duration(120)
        .attr("fill", "#eef4fb");
    });

  svg
    .append("g")
    .selectAll("text")
    .data(data)
    .join("text")
    .attr("class", "bar-value")
    .attr("x", (d) => x(d.totalMatches) + 8)
    .attr("y", (d) => (y(d.label) || 0) + y.bandwidth() / 2 + 4)
    .text((d) => d.totalMatches);

  const legend = svg.append("g").attr("transform", `translate(${margin.left}, 18)`);
  const legendColumns = 4;
  const legendColumnWidth = 140;
  const legendRowHeight = 24;

  const legendItems = legend
    .selectAll("g")
    .data(keys)
    .join("g")
    .attr("transform", (_, index) => {
      const column = index % legendColumns;
      const row = Math.floor(index / legendColumns);
      return `translate(${column * legendColumnWidth}, ${row * legendRowHeight})`;
    });

  legendItems
    .append("circle")
    .attr("r", 6)
    .attr("fill", (key) => colorScale(key));

  legendItems
    .append("text")
    .attr("x", 12)
    .attr("y", 4)
    .attr("class", "stacked-legend-label")
    .text((key) => labels[key]);
}
