
const getElement = (id) => document.getElementById(id);

function calculatePrediction() {
    const revenue = getElement("revenue").valueAsNumber;
    const orderValue = getElement("orderValue").valueAsNumber;
    const leadRate = getElement("leadRate").valueAsNumber;
    const prospectRate = getElement("prospectRate").valueAsNumber;

    if (!Number.isFinite(revenue) || revenue < 0 ||
        !Number.isFinite(orderValue) || orderValue <= 0 ||
        leadRate <= 0 || prospectRate <= 0) {
        return null;
    }

    const customers = Math.ceil(revenue / orderValue);
    const leads = Math.ceil(customers * 100 / leadRate);
    const prospects = Math.ceil(leads * 100 / prospectRate);

    if (![customers, leads, prospects].every(Number.isFinite)) {
        return null;
    }

    return { customers, leads, prospects };
}

function updatePrediction() {
    const prediction = calculatePrediction();

    getElement("leadRateValue").textContent =
        getElement("leadRate").value + "%";

    getElement("prospectRateValue").textContent =
        getElement("prospectRate").value + "%";

    getElement("error").textContent = prediction
        ? ""
        : "Please enter valid positive values.";

    const categories = ["prospects", "leads", "customers"];

    categories.forEach(function (category) {
        const amount = prediction ? prediction[category] : 0;
        const total = prediction ? prediction.prospects : 0;

        const percentage = total > 0
            ? amount / total * 100
            : 0;

        getElement(category).textContent = prediction
            ? amount.toLocaleString("en-US")
            : "—";

        getElement(category + "Percent").textContent =
            Number(percentage.toFixed(1)) + "%";

        getElement(category + "Bar").value = percentage;
    });

    document.dispatchEvent(
        new CustomEvent("predictionchange", {
            detail: prediction
        })
    );
}

const inputs = [
    "revenue",
    "orderValue",
    "leadRate",
    "prospectRate"
];

inputs.forEach(function (id) {
    getElement(id).addEventListener("input", updatePrediction);
});

updatePrediction();

function renderChart(prediction) {
    const chart = getElement("chart");
    chart.replaceChildren();

    const start = new Date(getElement("startDate").value);
    const end = new Date(getElement("endDate").value);

    if (!prediction) {
        return;
    }

    if (isNaN(start.getTime()) || isNaN(end.getTime()) || end < start) {
        chart.textContent = "Please select a valid campaign period.";
        return;
    }

    const months = Math.max(1, Math.ceil(
        (end - start) / (1000 * 60 * 60 * 24 * 30)
    ));

    const interval = Math.ceil(months / 12);

    const categories = [
        { key: "prospects", color: "#475569", height: "100%" },
        { key: "leads", color: "#0d9488", height: "74%" },
        { key: "customers", color: "#5eead4", height: "48%" }
    ];

    const legend = document.createElement("div");

    legend.style.cssText =
        "display:flex;flex-wrap:wrap;gap:14px;margin-bottom:20px;font-size:12px;";

    categories.forEach(function (category) {
        const item = document.createElement("span");
        item.textContent = "● " + category.key;
        item.style.color = category.color === "#475569"
            ? "#94a3b8"
            : category.color;
        legend.appendChild(item);
    });

    chart.appendChild(legend);

    for (let i = 1; i <= Math.ceil(months / interval); i++) {
        const month = Math.min(i * interval, months);

        const row = document.createElement("div");
        row.style.cssText =
            "display:flex;align-items:center;gap:10px;margin-bottom:14px;";

        const label = document.createElement("span");
        label.textContent = "Month " + month;
        label.style.cssText = "width:65px;font-size:12px;flex-shrink:0;";

        const track = document.createElement("div");
        track.style.cssText =
            "position:relative;flex:1;height:38px;background:#101827;border-radius:6px;overflow:hidden;";

        const details = [];

        categories.forEach(function (category) {
            const amount = Math.round(
                prediction[category.key] * month / months
            );

            const width = prediction.prospects > 0
                ? amount / prediction.prospects * 100
                : 0;

            const bar = document.createElement("div");

            bar.style.cssText =
                "position:absolute;left:0;top:50%;transform:translateY(-50%);border-radius:4px;";

            bar.style.width = width + "%";
            bar.style.height = category.height;
            bar.style.backgroundColor = category.color;

            track.appendChild(bar);

            details.push(category.key + ": " + amount);
        });

        track.title = details.join("\n");
        track.setAttribute("role", "img");
        track.setAttribute("aria-label", details.join(", "));

        row.appendChild(label);
        row.appendChild(track);
        chart.appendChild(row);
    }
}

document.addEventListener("predictionchange", function (event) {
    renderChart(event.detail);
});

getElement("startDate").addEventListener("input", updatePrediction);
getElement("endDate").addEventListener("input", updatePrediction);

renderChart(calculatePrediction());
