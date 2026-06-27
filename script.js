const regions = ["Global", "Europe", "North America", "Greater China", "Emerging Markets", "LATAM", "Japan/South Korea"];
const categories = ["All", "Footwear", "Apparel", "Accessories"];
const riskLevels = ["All", "High", "Medium", "Low"];

const productFamilies = [
  "Running footwear",
  "Lifestyle footwear",
  "Training footwear",
  "Teamwear apparel",
  "Outdoor apparel",
  "Originals apparel",
  "Performance accessories",
  "Bags & gear",
  "Socks",
  "Seasonal launch products"
];

const supplyData = [
  { region: "Europe", category: "Footwear", forecast: 168, supply: 136 },
  { region: "Europe", category: "Apparel", forecast: 94, supply: 88 },
  { region: "Europe", category: "Accessories", forecast: 42, supply: 45 },
  { region: "North America", category: "Footwear", forecast: 142, supply: 130 },
  { region: "North America", category: "Apparel", forecast: 84, supply: 90 },
  { region: "North America", category: "Accessories", forecast: 38, supply: 36 },
  { region: "Greater China", category: "Footwear", forecast: 118, supply: 121 },
  { region: "Greater China", category: "Apparel", forecast: 68, supply: 61 },
  { region: "Greater China", category: "Accessories", forecast: 27, supply: 25 },
  { region: "Emerging Markets", category: "Footwear", forecast: 106, supply: 92 },
  { region: "Emerging Markets", category: "Apparel", forecast: 76, supply: 69 },
  { region: "Emerging Markets", category: "Accessories", forecast: 36, supply: 31 },
  { region: "LATAM", category: "Footwear", forecast: 72, supply: 66 },
  { region: "LATAM", category: "Apparel", forecast: 49, supply: 45 },
  { region: "LATAM", category: "Accessories", forecast: 22, supply: 20 },
  { region: "Japan/South Korea", category: "Footwear", forecast: 58, supply: 61 },
  { region: "Japan/South Korea", category: "Apparel", forecast: 36, supply: 34 },
  { region: "Japan/South Korea", category: "Accessories", forecast: 18, supply: 17 }
].map(d => ({ ...d, gap: d.supply - d.forecast, gapPct: (d.supply - d.forecast) / d.forecast }));

const exceptions = [
  ["P01", "Europe", "Footwear", "Seasonal launch products", "Supply below forecast", "Launch availability risk", 94, "Supply Planning", "Escalate allocation and supplier confirmation"],
  ["P02", "Emerging Markets", "Footwear", "Running footwear", "Replenishment delay", "Store fill-rate risk", 88, "Market Operations", "Review inbound ETA and substitute supply"],
  ["P03", "Europe", "Apparel", "Outdoor apparel", "Inventory aging risk", "Markdown exposure", 82, "Finance", "Validate aging stock and transfer options"],
  ["P04", "Greater China", "Apparel", "Forecast bias", "Originals apparel", "Over-forecast risk", 79, "Demand Planning", "Recheck market signal and bias correction"],
  ["P05", "North America", "Footwear", "Missing confirmed supply", "Training footwear", "Planning blind spot", 76, "Supply Planning", "Refresh vendor confirmation"],
  ["P06", "LATAM", "Accessories", "Conflicting market data", "Bags & gear", "Reporting trust issue", 68, "Data Owner", "Fix market mapping rule"],
  ["P07", "Emerging Markets", "Accessories", "Late refresh", "Performance accessories", "Stale decision data", 63, "Tech / BI", "Check load job and refresh SLA"],
  ["P08", "Europe", "Footwear", "Duplicate SKU-market record", "Lifestyle footwear", "Double-count risk", 61, "Data Owner", "Deduplicate SKU-market key"],
  ["P09", "North America", "Apparel", "Supply below forecast", "Teamwear apparel", "Wholesale service risk", 58, "Supply Planning", "Rebalance from surplus markets"],
  ["P10", "Greater China", "Accessories", "Inventory aging risk", "Socks", "Working capital exposure", 53, "Finance", "Review clearance and pack-down actions"],
  ["P11", "Japan/South Korea", "Footwear", "Forecast bias", "Running footwear", "Demand signal volatility", 47, "Demand Planning", "Confirm promo calendar"],
  ["P12", "LATAM", "Footwear", "Replenishment delay", "Training footwear", "Late seasonal availability", 44, "Market Operations", "Expedite top doors only"],
  ["P13", "Europe", "Accessories", "Missing confirmed supply", "Performance accessories", "Low confidence supply plan", 39, "Supply Planning", "Request supplier update"],
  ["P14", "Emerging Markets", "Apparel", "Conflicting market data", "Teamwear apparel", "Market code mismatch", 36, "Data Owner", "Align market hierarchy"],
  ["P15", "North America", "Accessories", "Late refresh", "Bags & gear", "Low decision impact", 28, "Tech / BI", "Monitor next refresh"]
].map(([priority, region, category, productFamily, type, impact, riskScore, owner, action]) => ({
  priority, region, category, productFamily, type, impact, riskScore, owner, action,
  riskLevel: riskScore >= 70 ? "High" : riskScore >= 45 ? "Medium" : "Low"
}));

const rootCauseData = [
  { label: "Initial supply gap", value: -18 },
  { label: "Supplier confirmation delay", value: -7 },
  { label: "Transport delay", value: -4 },
  { label: "Allocation constraint", value: -5 },
  { label: "Forecast bias correction", value: 3 },
  { label: "Current open gap", value: -31, total: true }
];

const qualityChecks = [
  ["Missing forecast", "Warning", 28, "Creates blind spots", "Demand Planning"],
  ["Missing confirmed supply", "Critical", 41, "Blocks supply coverage", "Supply Planning"],
  ["Duplicate SKU-market records", "Warning", 19, "Inflates planning view", "Data Owner"],
  ["Conflicting market codes", "Warning", 14, "Breaks regional rollup", "Data Owner"],
  ["Late refresh", "Critical", 5, "Stale executive view", "Tech / BI"],
  ["Unvalidated KPI definition", "Open", 3, "Weakens trust", "BI Governance"],
  ["Missing business owner", "Open", 8, "No action path", "Leadership"]
].map(([check, status, records, impact, owner]) => ({ check, status, records, impact, owner }));

const filters = {
  region: "Global",
  category: "All",
  risk: "All"
};

const tooltip = d3.select("#tooltip");

function wrapAxisLabels(selection, width) {
  selection.each(function () {
    const text = d3.select(this);
    const words = text.text().split(/\s+/).filter(Boolean);
    const x = text.attr("x");
    const y = text.attr("y");
    let line = [];
    let lineNumber = 0;
    const lineHeight = 1.05;
    text.text(null);
    let tspan = text.append("tspan").attr("x", x).attr("y", y).attr("dy", "1.15em");

    words.forEach(word => {
      line.push(word);
      tspan.text(line.join(" "));
      if (tspan.node().getComputedTextLength() > width && line.length > 1) {
        line.pop();
        tspan.text(line.join(" "));
        line = [word];
        tspan = text.append("tspan")
          .attr("x", x)
          .attr("y", y)
          .attr("dy", `${1.15 + (++lineNumber * lineHeight)}em`)
          .text(word);
      }
    });
  });
}

function fillSelect(id, values) {
  const select = document.querySelector(id);
  select.innerHTML = values.map(value => `<option value="${value}">${value}</option>`).join("");
  select.addEventListener("change", event => {
    const key = id.includes("region") ? "region" : id.includes("category") ? "category" : "risk";
    filters[key] = event.target.value;
    updateDashboard();
  });
}

fillSelect("#region-filter", regions);
fillSelect("#category-filter", categories);
fillSelect("#risk-filter", riskLevels);

function filteredSupply() {
  return supplyData.filter(d =>
    (filters.region === "Global" || d.region === filters.region) &&
    (filters.category === "All" || d.category === filters.category)
  );
}

function filteredExceptions() {
  return exceptions.filter(d =>
    (filters.region === "Global" || d.region === filters.region) &&
    (filters.category === "All" || d.category === filters.category) &&
    (filters.risk === "All" || d.riskLevel === filters.risk)
  ).sort((a, b) => b.riskScore - a.riskScore);
}

function summarizeSupply(data) {
  const nested = d3.rollups(
    data,
    values => ({
      forecast: d3.sum(values, d => d.forecast),
      supply: d3.sum(values, d => d.supply)
    }),
    d => filters.region === "Global" ? d.region : d.category
  );

  return nested.map(([name, values]) => ({
    name,
    forecast: values.forecast,
    supply: values.supply,
    gap: values.supply - values.forecast,
    gapPct: (values.supply - values.forecast) / values.forecast
  }));
}

function riskClass(level) {
  return level === "High" ? "risk-high" : level === "Medium" ? "risk-medium" : "risk-low";
}

function updateKpis() {
  const supply = filteredSupply();
  const exceptionsFiltered = filteredExceptions();
  const demand = d3.sum(supply, d => d.forecast);
  const confirmed = d3.sum(supply, d => d.supply);
  const coverage = demand ? confirmed / demand : 0;
  const highCount = exceptionsFiltered.filter(d => d.riskLevel === "High").length;
  const exposure = 24 + exceptionsFiltered.reduce((sum, d) => sum + d.riskScore, 0) / 42;
  const delay = 3.6 + exceptionsFiltered.filter(d => d.type.includes("delay") || d.type.includes("Replenishment")).length * 0.9;
  const quality = Math.max(72, 92 - exceptionsFiltered.filter(d => ["Late refresh", "Duplicate SKU-market record", "Conflicting market data"].includes(d.type)).length * 3);

  document.querySelector("#kpi-coverage").textContent = `${(coverage * 100).toFixed(1)}%`;
  document.querySelector("#kpi-high").textContent = highCount;
  document.querySelector("#kpi-inventory").textContent = `CHF ${exposure.toFixed(1)}M`;
  document.querySelector("#kpi-delay").textContent = `${delay.toFixed(1)} days`;
  document.querySelector("#kpi-quality").textContent = `${quality}%`;
  document.querySelector("#kpi-accuracy").textContent = filters.category === "Accessories" ? "85.9%" : filters.region === "Europe" ? "79.8%" : "82.4%";
}

function drawSupplyChart() {
  const data = summarizeSupply(filteredSupply());
  const container = d3.select("#supply-chart");
  container.selectAll("*").remove();

  const width = container.node().clientWidth;
  const height = container.node().clientHeight || 390;
  const margin = { top: 26, right: 28, bottom: 86, left: 68 };
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;
  const svg = container.append("svg").attr("width", width).attr("height", height);
  const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

  const x0 = d3.scaleBand().domain(data.map(d => d.name)).range([0, innerWidth]).padding(0.28);
  const x1 = d3.scaleBand().domain(["Forecast", "Supply"]).range([0, x0.bandwidth()]).padding(0.18);
  const y = d3.scaleLinear().domain([0, d3.max(data, d => Math.max(d.forecast, d.supply)) * 1.18 || 1]).nice().range([innerHeight, 0]);

  g.append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${innerHeight})`)
    .call(d3.axisBottom(x0).tickSizeOuter(0))
    .selectAll("text")
    .attr("transform", null)
    .style("text-anchor", "middle")
    .style("font-size", "15px")
    .style("font-weight", "800")
    .call(wrapAxisLabels, Math.max(72, x0.bandwidth() * 1.3));

  g.append("g")
    .attr("class", "axis")
    .call(d3.axisLeft(y).ticks(5).tickFormat(d => `${d}k`));

  g.append("g")
    .selectAll("line")
    .data(y.ticks(5))
    .join("line")
    .attr("class", "grid-line")
    .attr("x1", 0)
    .attr("x2", innerWidth)
    .attr("y1", d => y(d))
    .attr("y2", d => y(d));

  const groups = g.selectAll(".group")
    .data(data)
    .join("g")
    .attr("transform", d => `translate(${x0(d.name)},0)`);

  groups.selectAll("rect")
    .data(d => [
      { key: "Forecast", value: d.forecast, parent: d },
      { key: "Supply", value: d.supply, parent: d }
    ])
    .join("rect")
    .attr("x", d => x1(d.key))
    .attr("y", innerHeight)
    .attr("width", x1.bandwidth())
    .attr("height", 0)
    .attr("rx", 4)
    .attr("fill", d => d.key === "Forecast" ? "rgba(245,239,223,0.28)" : d.parent.gap < 0 ? "var(--red)" : "var(--lime)")
    .on("mouseenter", (event, d) => showTooltip(event, `
      <strong>${d.parent.name}</strong><br>
      Forecast units: ${d.parent.forecast}k<br>
      Confirmed supply: ${d.parent.supply}k<br>
      Gap: ${d.parent.gap}k (${d3.format("+.1%")(d.parent.gapPct)})
    `))
    .on("mousemove", moveTooltip)
    .on("mouseleave", hideTooltip)
    .transition()
    .duration(700)
    .attr("y", d => y(d.value))
    .attr("height", d => innerHeight - y(d.value));

  const legend = svg.append("g").attr("transform", `translate(${margin.left},8)`);
  [["Forecast demand", "rgba(245,239,223,0.42)"], ["Confirmed supply", "var(--lime)"]].forEach((item, i) => {
    legend.append("rect").attr("x", i * 190).attr("y", 0).attr("width", 18).attr("height", 8).attr("rx", 4).attr("fill", item[1]);
    legend.append("text").attr("x", i * 190 + 26).attr("y", 8).attr("class", "chart-label").text(item[0]).style("font-size", "12px");
  });

  const worst = data.slice().sort((a, b) => a.gap - b.gap)[0];
  const targetName = filters.region === "Global" ? worst?.name : `${filters.region} ${worst?.name}`;
  document.querySelector("#supply-insight").textContent = worst
    ? `${targetName} shows the largest negative supply gap (${worst.gap}k units) and should be reviewed before the next planning cycle.`
    : "No supply gap found for this filter combination.";
}

function drawExceptionTable() {
  const rows = filteredExceptions().slice(0, 12);
  const tbody = document.querySelector("#exception-table");
  tbody.innerHTML = rows.map(d => `
    <tr>
      <td>${d.priority}</td>
      <td>${d.region}</td>
      <td>${d.category}</td>
      <td>${d.productFamily}</td>
      <td>${d.type}</td>
      <td>${d.impact}</td>
      <td><span class="risk-pill ${riskClass(d.riskLevel)}">${d.riskLevel} ${d.riskScore}</span></td>
      <td>${d.owner}</td>
      <td>${d.action}</td>
    </tr>
  `).join("");
}

function drawWaterfall() {
  const container = d3.select("#waterfall-chart");
  container.selectAll("*").remove();
  const width = container.node().clientWidth;
  const height = container.node().clientHeight || 350;
  const margin = { top: 30, right: 24, bottom: 142, left: 58 };
  const innerWidth = width - margin.left - margin.right;
  const innerHeight = height - margin.top - margin.bottom;

  let running = 0;
  const data = rootCauseData.map(d => {
    const start = d.total ? 0 : running;
    const end = d.total ? d.value : running + d.value;
    if (!d.total) running = end;
    return { ...d, start, end };
  });

  const x = d3.scaleBand().domain(data.map(d => d.label)).range([0, innerWidth]).padding(0.36);
  const y = d3.scaleLinear().domain([d3.min(data, d => Math.min(d.start, d.end)) * 1.25, 6]).nice().range([innerHeight, 0]);
  const svg = container.append("svg").attr("width", width).attr("height", height);
  const g = svg.append("g").attr("transform", `translate(${margin.left},${margin.top})`);

  g.append("g").attr("class", "axis").call(d3.axisLeft(y).ticks(5).tickFormat(d => `${d}k`));
  g.append("g")
    .attr("class", "axis")
    .attr("transform", `translate(0,${innerHeight})`)
    .call(d3.axisBottom(x).tickSizeOuter(0))
    .selectAll("text")
    .attr("transform", "rotate(-24)")
    .attr("dx", "-0.55em")
    .attr("dy", "0.35em")
    .style("text-anchor", "end");

  g.append("line")
    .attr("x1", 0)
    .attr("x2", innerWidth)
    .attr("y1", y(0))
    .attr("y2", y(0))
    .attr("stroke", "rgba(244,238,220,.35)");

  g.selectAll("rect")
    .data(data)
    .join("rect")
    .attr("x", d => x(d.label))
    .attr("width", x.bandwidth())
    .attr("rx", 4)
    .attr("y", d => y(Math.max(d.start, d.end)))
    .attr("height", d => Math.abs(y(d.start) - y(d.end)))
    .attr("fill", d => d.total ? "var(--lime)" : d.value < 0 ? "var(--red)" : "var(--mint)")
    .on("mouseenter", (event, d) => showTooltip(event, `<strong>${d.label}</strong><br>${d.value > 0 ? "+" : ""}${d.value}k units`))
    .on("mousemove", moveTooltip)
    .on("mouseleave", hideTooltip);

  g.selectAll(".value")
    .data(data)
    .join("text")
    .attr("class", "chart-label")
    .attr("x", d => x(d.label) + x.bandwidth() / 2)
    .attr("y", d => y(Math.max(d.start, d.end)) - 8)
    .attr("text-anchor", "middle")
    .text(d => `${d.value > 0 ? "+" : ""}${d.value}k`);
}

function drawQualityChecks() {
  document.querySelector("#quality-list").innerHTML = qualityChecks.map(d => {
    const statusClass = d.status === "Critical" ? "bad" : d.status === "Warning" ? "warn" : "";
    return `
      <div class="quality-row">
        <strong>${d.check}</strong>
        <span class="status ${statusClass}">${d.status}</span>
        <span>${d.records} affected records · ${d.impact}</span>
        <span>${d.owner}</span>
      </div>
    `;
  }).join("");
}

function showTooltip(event, html) {
  tooltip.html(html).style("opacity", 1);
  moveTooltip(event);
}

function moveTooltip(event) {
  tooltip
    .style("left", `${Math.min(window.innerWidth - 290, event.clientX + 16)}px`)
    .style("top", `${event.clientY + 16}px`);
}

function hideTooltip() {
  tooltip.style("opacity", 0);
}

function updateDashboard() {
  updateKpis();
  drawSupplyChart();
  drawExceptionTable();
  drawWaterfall();
  drawQualityChecks();
}

window.addEventListener("resize", () => {
  drawSupplyChart();
  drawWaterfall();
});

updateDashboard();
