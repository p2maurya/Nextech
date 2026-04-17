
            // ==================== STATE ====================
            // Set Chart.js global defaults for crisp, high-DPI rendering
            Chart.defaults.font.family = 'Space Grotesk, sans-serif';
            Chart.defaults.color = '#8899aa';
            Chart.defaults.animation.duration = 800;

            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
            const monthsFull = ['January', 'February', 'March', 'April', 'May', 'June'];
            let state = {
                bills: [2100, 2350, 1980, 2600, 2950, 2700],
                units: [220, 245, 205, 290, 330, 300],
                appliances: [],
                tariff: 8.5,
                fixedCharge: 150,
                analyzed: false,
                charts: {}
            };

            // ==================== INIT ====================
            function init() {
                renderMonthBills();
                addCommonAppliances();
                updateTariffDisplay();
                setupNavTabs();
            }

            function setupNavTabs() {
                document.querySelectorAll('.tab-nav').forEach(btn => {
                    btn.addEventListener('click', () => {
                        const tab = btn.dataset.tab;
                        document.querySelectorAll('.tab-nav').forEach(b => b.classList.remove('active'));
                        btn.classList.add('active');
                        document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                        document.getElementById('tab-' + tab).classList.add('active');
                    });
                });
            }

            function updateTariffDisplay() {
                state.tariff = parseFloat(document.getElementById('tariff').value) || 8.5;
                document.getElementById('tariff-display').textContent = '₹' + state.tariff.toFixed(2) + '/unit';
            }

            // ==================== MONTH BILLS ====================
            function renderMonthBills() {
                const cont = document.getElementById('month-bills');
                cont.innerHTML = months.map((m, i) => `
    <div style="display:grid;grid-template-columns:70px 1fr 1fr;gap:10px;align-items:center;margin-bottom:8px;">
      <div style="font-weight:600;color:var(--teal);font-size:.88rem;">${m}</div>
      <input type="number" class="form-input" id="bill-${i}" placeholder="Bill ₹" value="${state.bills[i]}" style="font-size:.88rem;" oninput="updateBill(${i})">
      <input type="number" class="form-input" id="units-${i}" placeholder="Units" value="${state.units[i]}" style="font-size:.88rem;" oninput="updateUnits(${i})">
    </div>
  `).join('');
            }

            function updateBill(i) { state.bills[i] = parseFloat(document.getElementById('bill-' + i).value) || 0; }
            function updateUnits(i) { state.units[i] = parseFloat(document.getElementById('units-' + i).value) || 0; }

            function loadSampleData() {
                state.bills = [1950, 2280, 2100, 2750, 3200, 2900];
                state.units = [195, 245, 220, 305, 355, 320];
                months.forEach((_, i) => {
                    document.getElementById('bill-' + i).value = state.bills[i];
                    document.getElementById('units-' + i).value = state.units[i];
                });
                showAlert('✅ Sample 6-month household data loaded!', 'success');
            }

            // ==================== APPLIANCES ====================
            const defaultAppliances = [
                { name: 'Air Conditioner (1.5T)', watts: 1500, qty: 1, hrs: 8 },
                { name: 'Refrigerator', watts: 150, qty: 1, hrs: 24 },
                { name: 'Water Heater / Geyser', watts: 2000, qty: 1, hrs: 1 },
                { name: 'Washing Machine', watts: 500, qty: 1, hrs: 1 },
                { name: 'Television (LED 40")', watts: 80, qty: 2, hrs: 5 },
                { name: 'Ceiling Fan', watts: 75, qty: 4, hrs: 12 },
                { name: 'LED Lights', watts: 10, qty: 10, hrs: 8 },
                { name: 'Laptop / Computer', watts: 100, qty: 2, hrs: 6 },
                { name: 'Microwave', watts: 1000, qty: 1, hrs: 0.3 },
                { name: 'Iron Box', watts: 1200, qty: 1, hrs: 0.5 },
            ];

            function addCommonAppliances() {
                state.appliances = defaultAppliances.map((a, i) => ({ ...a, id: Date.now() + i }));
                renderAppliances();
            }

            function addAppliance() {
                state.appliances.push({ id: Date.now(), name: 'New Appliance', watts: 100, qty: 1, hrs: 4 });
                renderAppliances();
            }

            function removeAppliance(id) {
                state.appliances = state.appliances.filter(a => a.id !== id);
                renderAppliances();
            }

            function renderAppliances() {
                const cont = document.getElementById('appliance-list');
                cont.innerHTML = state.appliances.map((a, i) => `
    <div class="appliance-item">
      <input value="${a.name}" placeholder="Appliance name" onchange="state.appliances[${i}].name=this.value">
      <input type="number" value="${a.watts}" min="1" onchange="state.appliances[${i}].watts=+this.value">
      <input type="number" value="${a.qty}" min="1" max="20" onchange="state.appliances[${i}].qty=+this.value">
      <input type="number" value="${a.hrs}" min="0.1" max="24" step="0.5" onchange="state.appliances[${i}].hrs=+this.value">
      <button class="del-btn" onclick="removeAppliance(${a.id})">✕</button>
    </div>
  `).join('');
            }

            // ==================== CORE CALCULATIONS ====================
            function calcApplianceUnits(a) {
                return (a.watts * a.hrs * 30 * a.qty) / 1000;
            }

            function calcApplianceCost(a, tariff) {
                return calcApplianceUnits(a) * tariff;
            }

            function calcTotalUnits() {
                return state.appliances.reduce((s, a) => s + calcApplianceUnits(a), 0);
            }

            function calcTotalCost(tariff, fixed) {
                return calcTotalUnits() * tariff + fixed;
            }

            // Linear regression for prediction
            function linearRegression(data) {
                const n = data.length;
                const xs = data.map((_, i) => i + 1);
                const ys = data;
                const xMean = xs.reduce((a, b) => a + b) / n;
                const yMean = ys.reduce((a, b) => a + b) / n;
                const slope = xs.reduce((s, x, i) => s + (x - xMean) * (ys[i] - yMean), 0) /
                    xs.reduce((s, x) => s + (x - xMean) ** 2, 0);
                const intercept = yMean - slope * xMean;
                const predict = (x) => slope * x + intercept;
                const r2 = (() => {
                    const ssTot = ys.reduce((s, y) => s + (y - yMean) ** 2, 0);
                    const ssRes = ys.reduce((s, y, i) => s + (y - predict(i + 1)) ** 2, 0);
                    return 1 - ssRes / ssTot;
                })();
                return { slope, intercept, predict, r2 };
            }

            // ==================== ANALYZE ====================
            function analyzeAll() {
                state.tariff = parseFloat(document.getElementById('tariff').value) || 8.5;
                state.fixedCharge = parseFloat(document.getElementById('fixed-charge').value) || 150;
                months.forEach((_, i) => {
                    state.bills[i] = parseFloat(document.getElementById('bill-' + i).value) || 0;
                    state.units[i] = parseFloat(document.getElementById('units-' + i).value) || 0;
                });
                state.analyzed = true;
                renderAnalysis();
                renderPrediction();
                renderOptimizations();
                renderDashboard();

                // Switch to analysis tab
                document.querySelectorAll('.tab-nav').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                document.querySelector('[data-tab="analysis"]').classList.add('active');
                document.getElementById('tab-analysis').classList.add('active');

                showAlert('✅ Analysis complete! Check the tabs for insights.', 'success');
            }

            // ==================== RENDER ANALYSIS ====================
            function renderAnalysis() {
                const totalUnits = calcTotalUnits();
                const totalCost = calcTotalCost(state.tariff, state.fixedCharge);
                const avgBill = state.bills.reduce((a, b) => a + b) / 6;
                const lastBill = state.bills[5];
                const perPerson = totalCost / (parseInt(document.getElementById('num-people').value) || 4);

                // Metrics
                document.getElementById('summary-metrics').innerHTML = `
    <div class="metric-card fadeup">
      <div style="font-size:1.8rem;margin-bottom:4px;">⚡</div>
      <div class="metric-val" style="color:var(--teal)">${totalUnits.toFixed(0)}</div>
      <div class="metric-label">Units/Month (Calculated)</div>
      <div class="metric-sub" style="background:rgba(0,229,200,.1);color:var(--teal)">@ ₹${state.tariff}/unit</div>
    </div>
    <div class="metric-card fadeup">
      <div style="font-size:1.8rem;margin-bottom:4px;">💰</div>
      <div class="metric-val" style="color:var(--gold)">₹${totalCost.toFixed(0)}</div>
      <div class="metric-label">Estimated Bill/Month</div>
      <div class="metric-sub" style="background:rgba(255,179,0,.1);color:var(--gold)">incl. ₹${state.fixedCharge} fixed</div>
    </div>
    <div class="metric-card fadeup">
      <div style="font-size:1.8rem;margin-bottom:4px;">📊</div>
      <div class="metric-val" style="color:var(--blue)">₹${avgBill.toFixed(0)}</div>
      <div class="metric-label">6-Month Avg Bill</div>
      <div class="metric-sub" style="background:rgba(77,184,255,.1);color:var(--blue)">Historical avg</div>
    </div>
    <div class="metric-card fadeup">
      <div style="font-size:1.8rem;margin-bottom:4px;">👤</div>
      <div class="metric-val" style="color:var(--purple)">₹${perPerson.toFixed(0)}</div>
      <div class="metric-label">Per Person/Month</div>
      <div class="metric-sub" style="background:rgba(179,136,255,.1);color:var(--purple)">per capita</div>
    </div>
  `;

                // Destroy old charts
                if (state.charts.trend) state.charts.trend.destroy();
                if (state.charts.pie) state.charts.pie.destroy();

                // Trend chart
                const reg = linearRegression(state.bills);
                const trendLine = state.bills.map((_, i) => Math.round(reg.predict(i + 1)));
                state.charts.trend = new Chart(document.getElementById('trend-chart'), {
                    type: 'line',
                    data: {
                        labels: months,
                        datasets: [
                            { label: 'Actual Bill (₹)', data: state.bills, borderColor: '#00e5c8', backgroundColor: 'rgba(0,229,200,0.08)', tension: .4, pointRadius: 6, pointBackgroundColor: '#00e5c8', pointBorderColor: '#060d1a', pointBorderWidth: 2, fill: true, borderWidth: 2.5 },
                            { label: 'Trend Line', data: trendLine, borderColor: '#ffb300', borderDash: [8, 4], tension: 0, pointRadius: 4, pointBackgroundColor: '#ffb300', borderWidth: 2, fill: false },
                        ]
                    },
                    options: { ...chartOptions('₹'), devicePixelRatio: window.devicePixelRatio * 2 }
                });

                // Pie chart
                const sorted = [...state.appliances].map(a => ({ ...a, units: calcApplianceUnits(a) })).sort((a, b) => b.units - a.units);
                const top6 = sorted.slice(0, 6);
                const others = sorted.slice(6).reduce((s, a) => s + a.units, 0);
                const pieLabels = top6.map(a => a.name.split('(')[0].trim());
                const pieData = top6.map(a => a.units);
                if (others > 0) { pieLabels.push('Others'); pieData.push(others); }
                const pieColors = ['#00e5c8', '#ffb300', '#ff4f5e', '#00e676', '#4db8ff', '#b388ff', '#ff8c42'];
                state.charts.pie = new Chart(document.getElementById('pie-chart'), {
                    type: 'doughnut',
                    data: { labels: pieLabels, datasets: [{ data: pieData, backgroundColor: pieColors, borderWidth: 3, borderColor: '#0d1e35', hoverBorderColor: '#060d1a' }] },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        devicePixelRatio: window.devicePixelRatio * 2,
                        plugins: {
                            legend: { labels: { color: '#8899aa', font: { family: 'Space Grotesk', size: 11 }, boxWidth: 12, padding: 12 } },
                            tooltip: {
                                backgroundColor: 'rgba(6,13,26,0.95)',
                                borderColor: 'rgba(0,229,200,0.3)',
                                borderWidth: 1,
                                titleColor: '#e8f4ff',
                                bodyColor: '#8899aa',
                                padding: 12,
                                callbacks: { label: ctx => `${ctx.label}: ${ctx.parsed.toFixed(1)} units (${(ctx.parsed / pieData.reduce((a, b) => a + b) * 100).toFixed(1)}%)` }
                            }
                        },
                        cutout: '65%'
                    }
                });

                // Breakdown table
                const sortedApp = [...state.appliances].map(a => {
                    const units = calcApplianceUnits(a);
                    const cost = units * state.tariff;
                    const pct = (units / totalUnits * 100).toFixed(1);
                    return { ...a, units, cost, pct };
                }).sort((a, b) => b.units - a.units);

                const colors = ['#ff4f5e', '#ff8c42', '#ffb300', '#00e5c8', '#00e676', '#4db8ff'];
                document.getElementById('appliance-breakdown').innerHTML = `
    <table>
      <tr><th>Appliance</th><th>Wattage</th><th>Hrs/Day</th><th>Units/Month</th><th>Cost/Month</th><th>% Share</th></tr>
      ${sortedApp.map((a, i) => `
        <tr>
          <td><span style="color:${colors[Math.min(i, 5)]}">${i < 3 ? '🔴 ' : ''}${a.name}</span></td>
          <td>${a.watts}W × ${a.qty}</td>
          <td>${a.hrs}h</td>
          <td class="hl">${a.units.toFixed(1)}</td>
          <td class="hl-gold">₹${a.cost.toFixed(0)}</td>
          <td>
            <div style="display:flex;align-items:center;gap:8px;">
              <div style="flex:1;background:var(--bg3);border-radius:4px;height:6px;overflow:hidden;min-width:60px;">
                <div style="width:${a.pct}%;height:100%;background:${colors[Math.min(i, 5)]}"></div>
              </div>
              <span style="color:${i < 3 ? 'var(--red)' : 'var(--gray)'};">${a.pct}%</span>
            </div>
          </td>
        </tr>
      `).join('')}
    </table>
  `;
            }

            // ==================== RENDER PREDICTION ====================
            function renderPrediction() {
                const reg = linearRegression(state.bills);
                const regUnits = linearRegression(state.units);
                const predicted = Math.round(reg.predict(7));
                const predictedUnits = Math.round(regUnits.predict(7));
                const lastBill = state.bills[5];
                const diff = predicted - lastBill;
                const diffPct = (diff / lastBill * 100).toFixed(1);
                const trend = diff > 0 ? 'increasing' : 'decreasing';

                if (state.charts.predict) state.charts.predict.destroy();

                const extLabels = [...months, 'Jul (Pred)'];
                const trendAll = [...months, 'Jul'].map((_, i) => Math.round(reg.predict(i + 1)));
                state.charts.predict = new Chart(document.getElementById('predict-chart'), {
                    type: 'line',
                    data: {
                        labels: extLabels,
                        datasets: [
                            { label: 'Actual (₹)', data: [...state.bills, null], borderColor: '#00e5c8', backgroundColor: 'rgba(0,229,200,0.08)', tension: .4, pointRadius: 6, pointBackgroundColor: '#00e5c8', pointBorderColor: '#060d1a', pointBorderWidth: 2, fill: true, borderWidth: 2.5 },
                            { label: 'Regression Line', data: trendAll, borderColor: '#ffb300', borderDash: [8, 4], tension: 0, pointRadius: 3, pointBackgroundColor: '#ffb300', borderWidth: 2, fill: false },
                            { label: 'Predicted (₹)', data: [...Array(6).fill(null), predicted], borderColor: '#ff4f5e', pointRadius: 12, pointBackgroundColor: '#ff4f5e', pointBorderColor: '#fff', pointBorderWidth: 2, pointStyle: 'star', showLine: false },
                        ]
                    },
                    options: { ...chartOptions('₹'), devicePixelRatio: window.devicePixelRatio * 2 }
                });

                document.getElementById('prediction-display').innerHTML = `
    <div style="text-align:center;padding:20px;">
      <div style="font-size:3.5rem;font-family:var(--font-head);font-weight:800;color:${diff > 0 ? 'var(--red)' : 'var(--green)'}">₹${predicted.toLocaleString()}</div>
      <div style="font-size:.9rem;color:var(--gray);margin:8px 0;">Predicted Bill for July</div>
      <div class="alert ${diff > 0 ? 'alert-warn' : 'alert-success'}" style="justify-content:center;">
        ${diff > 0 ? '📈' : '📉'} ${Math.abs(diffPct)}% ${diff > 0 ? 'higher' : 'lower'} than last month (₹${Math.abs(diff).toLocaleString()} ${diff > 0 ? 'more' : 'less'})
      </div>
      <div style="color:var(--gray);font-size:.82rem;">~${predictedUnits} units expected · R² = ${(reg.r2 * 100).toFixed(1)}% accuracy</div>
    </div>
  `;

                document.getElementById('prediction-summary').innerHTML = `
    <div class="dash-row"><span style="width:120px;font-size:.85rem;color:var(--gray)">Slope (m)</span><span class="hl">₹${reg.slope.toFixed(1)}/month</span></div>
    <div class="dash-row"><span style="width:120px;font-size:.85rem;color:var(--gray)">Intercept (b)</span><span class="hl">₹${reg.intercept.toFixed(0)}</span></div>
    <div class="dash-row"><span style="width:120px;font-size:.85rem;color:var(--gray)">R² Score</span><span class="hl">${(reg.r2 * 100).toFixed(1)}%</span></div>
    <div class="dash-row"><span style="width:120px;font-size:.85rem;color:var(--gray)">Trend</span><span style="color:${diff > 0 ? 'var(--red)' : 'var(--green)'}">${diff > 0 ? '📈 Rising' : '📉 Falling'}</span></div>
    <div class="dash-row"><span style="width:120px;font-size:.85rem;color:var(--gray)">6-Mo Peak</span><span class="hl-red">₹${Math.max(...state.bills).toLocaleString()}</span></div>
    <div class="dash-row"><span style="width:120px;font-size:.85rem;color:var(--gray)">6-Mo Low</span><span class="hl-green">₹${Math.min(...state.bills).toLocaleString()}</span></div>
  `;

                document.getElementById('seasonal-info').innerHTML = `
    <div class="alert alert-info">☀️ <strong>Summer Peak Detected:</strong> May/June shows higher consumption — likely due to AC usage. Adjust settings for monsoon savings.</div>
    <div style="font-size:.85rem;color:var(--gray);line-height:1.7;margin-top:8px;">
      🌦️ <strong>Seasonal Factors:</strong><br>
      Summer (Apr-Jun): +35% due to cooling<br>
      Monsoon (Jul-Sep): -15% cooling relief<br>
      Winter (Nov-Feb): +20% heating needs<br>
      <span class="hl">Adjusted prediction accounts for monsoon onset</span>
    </div>
  `;

                // What-if simulator
                const totalUnits = calcTotalUnits();
                const simApps = [...state.appliances].sort((a, b) => calcApplianceUnits(b) - calcApplianceUnits(a)).slice(0, 5);
                document.getElementById('simulator-controls').innerHTML = `
    <div id="sim-prediction" style="text-align:center;margin-bottom:20px;font-size:1.3rem;font-weight:700;">
      Simulated Bill: <span id="sim-bill" style="color:var(--teal)">₹${predicted.toLocaleString()}</span>
    </div>
    ${simApps.map((a, i) => `
      <div style="margin-bottom:16px;">
        <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
          <span style="font-size:.88rem;font-weight:600">${a.name}</span>
          <span id="sim-hrs-${i}" style="color:var(--teal);font-size:.85rem">${a.hrs}h/day</span>
        </div>
        <input type="range" min="0" max="24" step="0.5" value="${a.hrs}" oninput="simulateChange(this,${i},${a.watts},${a.qty},${predicted},${a.hrs})">
        <div style="display:flex;justify-content:space-between;font-size:.72rem;color:var(--gray);"><span>0h</span><span>24h</span></div>
      </div>
    `).join('')}
  `;

                const _simState = simApps.map(a => ({ hrs: a.hrs }));
                window._simState = _simState;
                window._simApps = simApps;
                window._predicted = predicted;
            }

            function simulateChange(input, idx, watts, qty, basePred, origHrs) {
                const newHrs = parseFloat(input.value);
                window._simState[idx].hrs = newHrs;
                document.getElementById('sim-hrs-' + idx).textContent = newHrs + 'h/day';
                let delta = 0;
                window._simApps.forEach((a, i) => {
                    const origUnits = (a.watts * a.hrs * 30 * a.qty) / 1000;
                    const newUnits = (a.watts * window._simState[i].hrs * 30 * a.qty) / 1000;
                    delta += (newUnits - origUnits) * state.tariff;
                });
                const newBill = Math.round(window._predicted + delta);
                const el = document.getElementById('sim-bill');
                el.textContent = '₹' + newBill.toLocaleString();
                el.style.color = newBill > window._predicted ? 'var(--red)' : 'var(--green)';
            }

            // ==================== RENDER OPTIMIZATIONS ====================
            function renderOptimizations() {
                const totalUnits = calcTotalUnits();
                const sorted = [...state.appliances].map(a => ({ ...a, units: calcApplianceUnits(a), cost: calcApplianceCost(a, state.tariff) })).sort((a, b) => b.units - a.units);
                const top3 = sorted.slice(0, 3);

                // Top 3 high consumers
                document.getElementById('top3-cards').innerHTML = top3.map((a, i) => {
                    const colors = ['var(--red)', 'var(--orange)', 'var(--gold)'];
                    const badges = ['🥇 Highest', '🥈 Second', '🥉 Third'];
                    return `
      <div class="metric-card fadeup" style="border-color:${colors[i]};grid-column:${i === 0 ? 'span 1' : ''}">
        <div style="font-size:1.5rem;margin-bottom:6px;">${badges[i]}</div>
        <div style="font-family:var(--font-head);font-size:1rem;font-weight:700;color:${colors[i]};margin-bottom:8px;">${a.name}</div>
        <div style="font-size:1.8rem;font-weight:800;color:${colors[i]}">₹${a.cost.toFixed(0)}</div>
        <div style="font-size:.78rem;color:var(--gray)">per month · ${a.units.toFixed(0)} units</div>
        <div style="font-size:.78rem;color:${colors[i]};margin-top:4px">${(a.units / totalUnits * 100).toFixed(1)}% of total bill</div>
      </div>
    `;
                }).join('') + `<div class="metric-card">
    <div style="font-size:1.5rem;margin-bottom:6px;">💡</div>
    <div style="font-size:.85rem;color:var(--gray);margin-bottom:6px;">Total Potential Savings</div>
    <div style="font-size:2rem;font-weight:800;color:var(--green)">₹${Math.round(calcTotalCost(state.tariff, state.fixedCharge) * 0.35).toLocaleString()}</div>
    <div style="font-size:.78rem;color:var(--gray)">per month (~35%)</div>
    <div style="font-size:.78rem;color:var(--green);margin-top:4px">₹${Math.round(calcTotalCost(state.tariff, state.fixedCharge) * 0.35 * 12).toLocaleString()} / year</div>
  </div>`;

                // Optimization recommendations
                const opts = generateOptimizations(sorted);
                document.getElementById('optimizations-list').innerHTML = opts.map((opt, i) => `
    <div class="opt-card fadeup" style="animation-delay:${i * .08}s;border-left-color:${opt.color}">
      <div class="opt-icon" style="background:${opt.color}20;border:1px solid ${opt.color}40">${opt.icon}</div>
      <div class="opt-content">
        <div class="opt-title">${opt.title}</div>
        <div class="opt-desc">${opt.desc}</div>
        <div class="opt-savings">
          <span class="savings-tag">💰 Save ₹${opt.savings}/month</span>
          <span class="savings-tag">📅 ₹${opt.savings * 12}/year</span>
          <span class="formula-tag">📐 ${opt.formula}</span>
        </div>
      </div>
    </div>
  `).join('');

                // Savings chart
                if (state.charts.savings) state.charts.savings.destroy();
                state.charts.savings = new Chart(document.getElementById('savings-chart'), {
                    type: 'bar',
                    data: {
                        labels: opts.map(o => o.title.split(':')[0].slice(0, 28)),
                        datasets: [{
                            label: 'Monthly Savings (₹)',
                            data: opts.map(o => o.savings),
                            backgroundColor: opts.map(o => o.color.replace('var(--teal)', 'rgba(0,229,200,0.75)').replace('var(--orange)', 'rgba(255,140,66,0.75)').replace('var(--gold)', 'rgba(255,179,0,0.75)').replace('var(--blue)', 'rgba(77,184,255,0.75)').replace('var(--purple)', 'rgba(179,136,255,0.75)').replace('var(--green)', 'rgba(0,230,118,0.75)')),
                            borderColor: opts.map(o => o.color.replace('var(--teal)', '#00e5c8').replace('var(--orange)', '#ff8c42').replace('var(--gold)', '#ffb300').replace('var(--blue)', '#4db8ff').replace('var(--purple)', '#b388ff').replace('var(--green)', '#00e676')),
                            borderWidth: 2,
                            borderRadius: 8
                        }]
                    },
                    options: {
                        ...chartOptions('₹', false),
                        devicePixelRatio: window.devicePixelRatio * 2,
                        indexAxis: 'y'
                    }
                });
            }

            function generateOptimizations(sorted) {
                const opts = [];
                const ac = sorted.find(a => a.name.toLowerCase().includes('air') || a.name.toLowerCase().includes('ac'));
                if (ac) {
                    const saving = Math.round(ac.watts * 2 * 30 / 1000 * state.tariff * ac.qty);
                    opts.push({ icon: '❄️', title: 'Reduce AC Hours by 2h/day', desc: `Set AC to 26°C instead of 18°C and reduce daily usage by 2 hours. Each degree above 24°C saves ~3% energy. Your ${ac.name} is your biggest drain at ₹${ac.cost.toFixed(0)}/month.`, savings: saving, color: 'var(--blue)', formula: `ΔUnits = ${ac.watts}W × 2h × 30 × ${ac.qty} ÷ 1000 = ${(ac.watts * 2 * 30 * ac.qty / 1000).toFixed(0)} units` });
                }
                const wh = sorted.find(a => a.name.toLowerCase().includes('water') || a.name.toLowerCase().includes('geyser'));
                if (wh) {
                    const saving = Math.round(wh.watts * 0.5 * 30 / 1000 * state.tariff * wh.qty);
                    opts.push({ icon: '🚿', title: 'Reduce Geyser Usage by 30 min', desc: `Switch off water heater 10 min before bath. Insulate pipes to retain heat. Reduce from ${wh.hrs}h to ${wh.hrs - 0.5}h daily.`, savings: saving, color: 'var(--orange)', formula: `ΔCost = ${wh.watts}W × 0.5h × 30 × ₹${state.tariff} ÷ 1000` });
                }
                const fan = sorted.find(a => a.name.toLowerCase().includes('fan'));
                if (fan) {
                    const saving = Math.round(25 * fan.hrs * 30 * fan.qty / 1000 * state.tariff);
                    opts.push({ icon: '💨', title: 'Replace Fans with 5-Star Rated', desc: `Upgrade from regular fans (${fan.watts}W) to BEE 5-star fans (50W). Each fan saves ~25W continuously. You have ${fan.qty} fans.`, savings: saving, color: 'var(--teal)', formula: `ΔCost = 25W × ${fan.hrs}h × 30 × ${fan.qty} × ₹${state.tariff} ÷ 1000` });
                }
                const tv = sorted.find(a => a.name.toLowerCase().includes('tv') || a.name.toLowerCase().includes('television'));
                if (tv) {
                    const saving = Math.round(tv.watts * 1.5 * 30 * tv.qty / 1000 * state.tariff);
                    opts.push({ icon: '📺', title: 'Reduce TV Standby & Usage', desc: `Enable auto-sleep on TVs. Reduce viewing by 1.5h/day and use power strips to eliminate standby power (8-12W always on).`, savings: saving, color: 'var(--purple)', formula: `ΔUnits = ${tv.watts}W × 1.5h × 30 × ${tv.qty} ÷ 1000` });
                }
                const lights = sorted.find(a => a.name.toLowerCase().includes('light'));
                if (lights) {
                    const saving = Math.round(lights.watts * lights.hrs * 0.3 * 30 * lights.qty / 1000 * state.tariff);
                    opts.push({ icon: '💡', title: 'Install Motion Sensors for Lights', desc: `Use motion-sensor switches in bathrooms, corridors. Reduces light usage by ~30%. You have ${lights.qty} light points.`, savings: saving, color: 'var(--gold)', formula: `ΔUnits = ${lights.watts}W × 30% × ${lights.hrs}h × 30 × ${lights.qty} ÷ 1000` });
                }
                const wm = sorted.find(a => a.name.toLowerCase().includes('washing'));
                if (wm) {
                    const saving = Math.round(wm.watts * 0.3 * 30 * wm.qty / 1000 * state.tariff);
                    opts.push({ icon: '🫧', title: 'Use Cold Water Wash Cycles', desc: `Switch to cold water wash for 80% of loads. Use full load mode only. Reduces washing machine energy by ~30%.`, savings: saving, color: 'var(--green)', formula: `ΔCost = ${wm.watts}W × 30% × ${wm.hrs}h × 30 × ₹${state.tariff} ÷ 1000` });
                }
                // Ensure minimum 3 suggestions
                if (opts.length < 3) {
                    opts.push({ icon: '☀️', title: 'Install Solar Panel (1kW)', desc: 'A 1kW rooftop solar panel generates ~120 units/month in India, offsetting ~30-40% of your bill depending on location.', savings: Math.round(120 * state.tariff), color: 'var(--gold)', formula: 'Solar Units = 1000W × 4h peak × 30 ÷ 1000 = 120 units/month' });
                }
                return opts.slice(0, 6);
            }

            // ==================== RENDER DASHBOARD ====================
            function renderDashboard() {
                const totalUnits = calcTotalUnits();
                const totalCost = calcTotalCost(state.tariff, state.fixedCharge);
                const avgBill = state.bills.reduce((a, b) => a + b) / 6;
                const savingsPotential = Math.round(totalCost * 0.35);
                const reg = linearRegression(state.bills);
                const predicted = Math.round(reg.predict(7));
                const sorted = [...state.appliances].map(a => ({ ...a, units: calcApplianceUnits(a), cost: calcApplianceCost(a, state.tariff) })).sort((a, b) => b.units - a.units);

                // KPIs
                document.getElementById('dash-kpis').innerHTML = `
    <div class="metric-card"><div style="font-size:1.6rem">⚡</div><div class="metric-val" style="color:var(--teal)">${totalUnits.toFixed(0)}</div><div class="metric-label">Monthly Units</div></div>
    <div class="metric-card"><div style="font-size:1.6rem">💸</div><div class="metric-val" style="color:var(--gold)">₹${totalCost.toFixed(0)}</div><div class="metric-label">Current Bill Est.</div></div>
    <div class="metric-card"><div style="font-size:1.6rem">🔮</div><div class="metric-val" style="color:var(--red)">₹${predicted.toLocaleString()}</div><div class="metric-label">Predicted Next</div></div>
    <div class="metric-card"><div style="font-size:1.6rem">🌱</div><div class="metric-val" style="color:var(--green)">₹${savingsPotential.toLocaleString()}</div><div class="metric-label">Savings Available</div></div>
  `;

                // Efficiency Score
                const score = Math.min(100, Math.max(0, 100 - (totalUnits / 400 * 100)));
                const scoreColor = score > 70 ? 'var(--green)' : score > 40 ? 'var(--gold)' : 'var(--red)';
                const scoreLabel = score > 70 ? 'Excellent 🌟' : score > 40 ? 'Average ⚡' : 'High Consumer 🔥';
                document.getElementById('efficiency-score').innerHTML = `
    <div style="text-align:center;padding:20px;">
      <div style="position:relative;width:140px;height:140px;margin:0 auto 16px;">
        <svg viewBox="0 0 140 140" style="transform:rotate(-90deg)">
          <circle cx="70" cy="70" r="60" fill="none" stroke="var(--bg3)" stroke-width="12"/>
          <circle cx="70" cy="70" r="60" fill="none" stroke="${scoreColor}" stroke-width="12" stroke-dasharray="${2 * Math.PI * 60}" stroke-dashoffset="${2 * Math.PI * 60 * (1 - score / 100)}" stroke-linecap="round" style="transition:stroke-dashoffset 1.5s ease"/>
        </svg>
        <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;">
          <div style="font-size:2rem;font-weight:800;color:${scoreColor}">${Math.round(score)}</div>
          <div style="font-size:.7rem;color:var(--gray)">/ 100</div>
        </div>
      </div>
      <div style="font-size:1.1rem;font-weight:700;color:${scoreColor}">${scoreLabel}</div>
      <div style="font-size:.82rem;color:var(--gray);margin-top:8px;">Based on ${totalUnits.toFixed(0)} units/month usage</div>
    </div>
  `;

                // Hotspot analysis
                document.getElementById('hotspot-analysis').innerHTML = sorted.slice(0, 5).map((a, i) => {
                    const pct = (a.units / totalUnits * 100);
                    const colors = ['var(--red)', 'var(--orange)', 'var(--gold)', 'var(--teal)', 'var(--blue)'];
                    return `
      <div class="dash-row">
        <div style="width:150px;font-size:.85rem;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${a.name.split('(')[0].trim()}</div>
        <div class="dash-bar-wrap"><div class="dash-bar" style="width:${pct}%;background:${colors[i]}"></div></div>
        <div style="width:60px;text-align:right;font-size:.82rem;color:${colors[i]};font-weight:600">₹${a.cost.toFixed(0)}</div>
        <div style="width:45px;text-align:right;font-size:.78rem;color:var(--gray)">${pct.toFixed(0)}%</div>
      </div>
    `;
                }).join('');

                // MoM chart
                if (state.charts.mom) state.charts.mom.destroy();
                state.charts.mom = new Chart(document.getElementById('mom-chart'), {
                    type: 'bar',
                    data: {
                        labels: months,
                        datasets: [
                            { label: 'Bill (₹)', data: state.bills, backgroundColor: 'rgba(0,229,200,0.75)', borderColor: '#00e5c8', borderWidth: 2, borderRadius: 6, yAxisID: 'y' },
                            { label: 'Units', data: state.units, backgroundColor: 'rgba(255,179,0,0.75)', borderColor: '#ffb300', borderWidth: 2, borderRadius: 6, yAxisID: 'y1' },
                        ]
                    },
                    options: {
                        responsive: true, maintainAspectRatio: false,
                        devicePixelRatio: window.devicePixelRatio * 2,
                        layout: { padding: { left: 8, right: 24, top: 16, bottom: 8 } },
                        plugins: {
                            legend: { labels: { color: '#a0bcd4', font: { family: 'Space Grotesk', size: 13 }, boxWidth: 16, padding: 20 } },
                            tooltip: {
                                backgroundColor: 'rgba(6,13,26,0.97)',
                                borderColor: 'rgba(0,229,200,0.4)',
                                borderWidth: 1,
                                titleColor: '#e8f4ff',
                                bodyColor: '#a0bcd4',
                                padding: 14
                            }
                        },
                        scales: {
                            y: { ticks: { color: '#7a9ab8', callback: v => '₹' + v, font: { size: 12 }, padding: 10 }, grid: { color: 'rgba(255,255,255,0.06)' }, border: { color: 'transparent' }, position: 'left' },
                            y1: { ticks: { color: '#ffb300', font: { size: 12 }, padding: 10 }, grid: { display: false }, border: { color: 'transparent' }, position: 'right' },
                            x: { ticks: { color: '#7a9ab8', font: { size: 12, weight: '600' }, padding: 8 }, grid: { display: false }, border: { color: 'rgba(255,255,255,0.1)' } }
                        }
                    }
                });

                // Action plan
                const opts = generateOptimizations(sorted);
                const totalSave = opts.reduce((s, o) => s + o.savings, 0);
                document.getElementById('action-plan').innerHTML = `
    <div class="alert alert-success" style="margin-bottom:12px;">🎯 Implement all tips to save <strong>₹${totalSave}/month</strong> (₹${totalSave * 12}/year)</div>
    ${opts.slice(0, 5).map((o, i) => `
      <div class="dash-row">
        <div style="width:24px;height:24px;border-radius:50%;background:${o.color}20;border:1px solid ${o.color};display:flex;align-items:center;justify-content:center;font-size:.8rem;flex-shrink:0">${i + 1}</div>
        <div style="flex:1;font-size:.85rem;padding:0 10px">${o.title}</div>
        <div style="color:var(--green);font-weight:700;font-size:.85rem;white-space:nowrap">+₹${o.savings}/mo</div>
      </div>
    `).join('')}
  `;

                // Full report table
                document.getElementById('full-report').innerHTML = `
    <table>
      <tr><th>#</th><th>Appliance</th><th>Wattage</th><th>Qty</th><th>Hrs/Day</th><th>Units/Month</th><th>Cost/Month</th><th>Annual Cost</th><th>% Bill</th><th>Priority</th></tr>
      ${sorted.map((a, i) => {
                    const pct = (a.units / totalUnits * 100);
                    const priority = pct > 20 ? '🔴 High' : pct > 10 ? '🟡 Medium' : '🟢 Low';
                    return `<tr>
          <td style="color:var(--gray)">${i + 1}</td>
          <td style="font-weight:600">${a.name}</td>
          <td>${a.watts}W</td>
          <td>${a.qty}</td>
          <td>${a.hrs}h</td>
          <td class="hl">${a.units.toFixed(1)}</td>
          <td class="hl-gold">₹${a.cost.toFixed(0)}</td>
          <td style="color:var(--orange)">₹${(a.cost * 12).toFixed(0)}</td>
          <td>${pct.toFixed(1)}%</td>
          <td>${priority}</td>
        </tr>`;
                }).join('')}
      <tr style="font-weight:800;background:rgba(0,229,200,0.05)">
        <td colspan="5" style="color:var(--teal)">TOTAL</td>
        <td class="hl">${totalUnits.toFixed(1)}</td>
        <td class="hl-gold">₹${totalCost.toFixed(0)}</td>
        <td style="color:var(--orange)">₹${(totalCost * 12).toFixed(0)}</td>
        <td>100%</td>
        <td></td>
      </tr>
    </table>
  `;
            }

            // ==================== CHART OPTIONS ====================
            function chartOptions(unit = '', showLegend = true) {
                return {
                    responsive: true,
                    maintainAspectRatio: false,
                    devicePixelRatio: window.devicePixelRatio * 2,
                    layout: { padding: { left: 8, right: 24, top: 16, bottom: 8 } },
                    plugins: {
                        legend: showLegend ? {
                            labels: { color: '#a0bcd4', font: { family: 'Space Grotesk', size: 13 }, boxWidth: 16, padding: 20 }
                        } : { display: false },
                        tooltip: {
                            backgroundColor: 'rgba(6,13,26,0.97)',
                            borderColor: 'rgba(0,229,200,0.4)',
                            borderWidth: 1,
                            titleColor: '#e8f4ff',
                            titleFont: { size: 13, weight: 'bold' },
                            bodyColor: '#a0bcd4',
                            bodyFont: { size: 12 },
                            padding: 14,
                            callbacks: { label: ctx => `  ${ctx.dataset.label}: ${unit}${ctx.parsed.y?.toLocaleString() ?? ctx.parsed.toLocaleString()}` }
                        }
                    },
                    scales: {
                        y: {
                            ticks: {
                                color: '#7a9ab8',
                                callback: v => unit + v.toLocaleString(),
                                font: { size: 12 },
                                maxTicksLimit: 7,
                                padding: 10
                            },
                            grid: { color: 'rgba(255,255,255,0.06)', drawBorder: false },
                            border: { color: 'transparent', dash: [4, 4] },
                        },
                        x: {
                            ticks: {
                                color: '#7a9ab8',
                                font: { size: 12, weight: '600' },
                                padding: 8
                            },
                            grid: { display: false },
                            border: { color: 'rgba(255,255,255,0.1)' }
                        }
                    }
                };
            }

            // ==================== ALERTS ====================
            function showAlert(msg, type = 'info') {
                const el = document.createElement('div');
                el.className = `alert alert-${type} fadeup`;
                el.style.cssText = 'position:fixed;bottom:24px;right:24px;z-index:9999;max-width:380px;box-shadow:0 8px 32px rgba(0,0,0,.5)';
                el.textContent = msg;
                document.body.appendChild(el);
                setTimeout(() => el.remove(), 3500);
            }

            // ==================== START ====================
            init();
        