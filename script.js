/* ==================================================
   GLOBAL DATA
================================================== */

let signals = [];
let scanNumber = 0;
let historyLabels = ["Scan 1", "Scan 2", "Scan 3", "Scan 4", "Scan 5"];
let historyValues = [5, 8, 6, 11, 9];
let scanRunning = false;

/* ==================================================
   DOM LOADED INIT
================================================== */

document.addEventListener("DOMContentLoaded", function () {

    /* --- SIDEBAR NAVIGATION --- */
    const menuItems = document.querySelectorAll(".menu li");
    const pages = document.querySelectorAll(".page");
    const pageTitle = document.getElementById("pageTitle");

    const titles = {
        dashboard: "Electronic Warfare Intelligence Dashboard",
        smartscan: "Smart Scan Control Center",
        analytics: "Signal Analytics",
        history: "Detection History",
        system: "System Information"
    };

    menuItems.forEach(item => {
        item.addEventListener("click", function () {
            const page = this.getAttribute("data-page");

            menuItems.forEach(menu => menu.classList.remove("active"));
            this.classList.add("active");

            pages.forEach(section => section.classList.remove("active-page"));
            document.getElementById(page).classList.add("active-page");

            pageTitle.textContent = titles[page];

            setTimeout(() => {
                if (typeof analyticsChart !== "undefined") analyticsChart.resize();
                if (typeof priorityChart !== "undefined") priorityChart.resize();
                if (typeof historyChart !== "undefined") historyChart.resize();
            }, 100);
        });
    });

    /* --- BUTTON EVENT LISTENERS --- */
    const scanButtons = document.querySelectorAll(".scan-trigger-btn");
    scanButtons.forEach(button => {
        button.addEventListener("click", startScan);
    });

    /* --- CHARTS INITIALIZATION --- */
    initCharts();
});

/* ==================================================
   SPECTRUM DATA & CHARTS
================================================== */

const frequencyLabels = [];
for (let i = 0; i < 60; i++) {
    frequencyLabels.push((1 + i * 0.25).toFixed(2) + " GHz");
}

let spectrumData = frequencyLabels.map(() => Math.floor(Math.random() * 30) + 5);

let spectrumChart, historyChart, analyticsChart, priorityChart;

function initCharts() {
    // Spectrum Chart
    const spectrumCtx = document.getElementById("spectrumChart").getContext("2d");
    spectrumChart = new Chart(spectrumCtx, {
        type: "line",
        data: {
            labels: frequencyLabels,
            datasets: [{
                label: "Simulated Signal Activity",
                data: spectrumData,
                borderWidth: 2,
                pointRadius: 0,
                tension: .35,
                fill: true
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            animation: false,
            scales: {
                x: { ticks: { color: "#7890a8", maxTicksLimit: 10 }, grid: { color: "#142b40" } },
                y: { beginAtZero: true, max: 100, ticks: { color: "#7890a8" }, grid: { color: "#142b40" } }
            },
            plugins: { legend: { labels: { color: "#b8cde0" } } }
        }
    });

    // History Chart
    const historyCtx = document.getElementById("historyChart").getContext("2d");
    historyChart = new Chart(historyCtx, {
        type: "bar",
        data: {
            labels: historyLabels,
            datasets: [{ label: "Signals Detected", data: historyValues, borderWidth: 1 }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: { ticks: { color: "#7890a8" }, grid: { color: "#142b40" } },
                y: { beginAtZero: true, ticks: { color: "#7890a8" }, grid: { color: "#142b40" } }
            },
            plugins: { legend: { labels: { color: "#b8cde0" } } }
        }
    });

    // Analytics Chart
    const analyticsCtx = document.getElementById("analyticsChart").getContext("2d");
    analyticsChart = new Chart(analyticsCtx, {
        type: "doughnut",
        data: {
            labels: ["Low", "Medium", "High"],
            datasets: [{ data: [0, 0, 0], borderWidth: 1 }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { labels: { color: "#b8cde0" } } }
        }
    });

    // Priority Chart
    const priorityCtx = document.getElementById("priorityChart").getContext("2d");
    priorityChart = new Chart(priorityCtx, {
        type: "bar",
        data: {
            labels: ["Low", "Medium", "High"],
            datasets: [{ label: "Signals", data: [0, 0, 0], borderWidth: 1 }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            scales: {
                x: { ticks: { color: "#7890a8" }, grid: { color: "#142b40" } },
                y: { beginAtZero: true, ticks: { color: "#7890a8" }, grid: { color: "#142b40" } }
            },
            plugins: { legend: { labels: { color: "#b8cde0" } } }
        }
    });
}

/* ==================================================
   SIGNAL GENERATOR & UI HELPERS
================================================== */

function generateSignals() {
    const classifications = ["Unknown", "Communication", "Navigation", "Radar-like", "Telemetry"];
    let result = [];
    const signalcount =  Math.floor(Math.random()*11) + 10;
    for (let i = 0; i < signalcount; i++) {
        const strength = Math.floor(Math.random() * 90) + 10;
        let priority = strength >= 75 ? "HIGH" : (strength >= 45 ? "MEDIUM" : "LOW");

        result.push({
            id: "SIG-" + String(i + 1).padStart(3, "0"),
            frequency: (1 + Math.random() * 14).toFixed(2),
            strength: strength,
            classification: classifications[Math.floor(Math.random() * classifications.length)],
            priority: priority
        });
    }
    return result;
}

function displaySignals(data) {
    const table = document.getElementById("historyTable");
    table.innerHTML = "";

    data.forEach(signal => {
        const row = document.createElement("tr");
        row.innerHTML = `
            <td>${signal.id}</td>
            <td>${signal.frequency} GHz</td>
            <td>${signal.strength}%</td>
            <td>${signal.classification}</td>
            <td><span class="badge ${signal.priority.toLowerCase()}">${signal.priority}</span></td>
        `;
        table.appendChild(row);
    });
}

function addLog(message) {
    const logs = [document.getElementById("scanLog"), document.getElementById("scanPageLog")];

    logs.forEach(log => {
        if (!log) return;
        const line = document.createElement("div");
        line.className = "log-line";
        line.textContent = "> " + message;
        log.appendChild(line);
        log.scrollTop = log.scrollHeight;
    });
}

function updateProgress(value) {
    document.getElementById("progressBar").style.width = value + "%";
    document.getElementById("progressText").textContent = value + "%";
    document.getElementById("scanPageBar").style.width = value + "%";
    document.getElementById("scanPageProgress").textContent = value + "%";
}

/* ==================================================
   START & FINISH SCAN ENGINE
================================================== */

function startScan() {
    if (scanRunning) return;
    scanRunning = true;

    const buttons = document.querySelectorAll(".btn");
    buttons.forEach(button => {
        button.disabled = true;
        button.textContent = "⏳ SCANNING...";
    });

    document.getElementById("scanStatus").textContent = "SCANNING";
    document.getElementById("scanLog").innerHTML = "";
    document.getElementById("scanPageLog").innerHTML = "";

    updateProgress(0);
    addLog("Initializing simulated spectrum scan...");

    signals = generateSignals();
    let progress = 0;

    const spectrumAnimation = setInterval(() => {
        spectrumData = spectrumData.map(value => {
            const movement = Math.floor(Math.random() * 20) - 10;
            return Math.max(2, Math.min(100, value + movement));
        });

        spectrumChart.data.datasets[0].data = spectrumData;
        spectrumChart.update("none");
    }, 300);

    const scanInterval = setInterval(() => {
        progress += Math.floor(Math.random() * 10) + 5;
        if (progress > 100) progress = 100;

        updateProgress(progress);

        if (progress < 25) addLog("Scanning simulated spectrum sectors...");
        else if (progress < 50) addLog("Detecting signal activity...");
        else if (progress < 75) addLog("Classifying signal patterns...");
        else if (progress < 95) addLog("Assigning adaptive priorities...");
        else addLog("Finalizing scan analysis...");

        if (progress >= 100) {
            clearInterval(scanInterval);
            clearInterval(spectrumAnimation);
            finishScan();
        }
    }, 500);
}

function finishScan() {
    scanRunning = false;

    const total = signals.length;
    const high = signals.filter(s => s.priority === "HIGH").length;
    const medium = signals.filter(s => s.priority === "MEDIUM").length;
    const low = signals.filter(s => s.priority === "LOW").length;
    const efficiency = Math.floor(75 + Math.random() * 23);

    document.getElementById("totalSignals").textContent = total;
    document.getElementById("highSignals").textContent = high;
    document.getElementById("efficiency").textContent = efficiency + "%";
    document.getElementById("scanStatus").textContent = "COMPLETE";

    document.getElementById("analyticsTotal").textContent = total;
    document.getElementById("analyticsHigh").textContent = high;
    document.getElementById("analyticsEfficiency").textContent = efficiency + "%";

    displaySignals(signals);

    analyticsChart.data.datasets[0].data = [low, medium, high];
    analyticsChart.update();

    priorityChart.data.datasets[0].data = [low, medium, high];
    priorityChart.update();

    scanNumber++;
    historyLabels.push("Scan " + scanNumber);
    historyValues.push(total);

    if (historyLabels.length > 10) {
        historyLabels.shift();
        historyValues.shift();
    }

    historyChart.data.labels = historyLabels;
    historyChart.data.datasets[0].data = historyValues;
    historyChart.update();

    addLog(total + " simulated signals detected.");
    addLog(high + " high-priority signals identified.");
    addLog(medium + " medium-priority signals identified.");
    addLog(low + " low-priority signals identified.");
    addLog("Adaptive scan allocation completed.");
    addLog("SMART SCAN COMPLETE.");

    const buttons = document.querySelectorAll(".btn");
    buttons.forEach(button => {
        button.disabled = false;
        button.textContent = "▶ START SMART SCAN";
    });
}

/* ==================================================
   LIVE SPECTRUM IDLE ANIMATION
================================================== */

setInterval(() => {
    if (scanRunning || !spectrumChart) return;

    spectrumData = spectrumData.map(value => {
        const movement = Math.random() * 6 - 3;
        return Math.max(3, Math.min(100, value + movement));
    });

    spectrumChart.data.datasets[0].data = spectrumData;
    spectrumChart.update("none");
}, 1000);