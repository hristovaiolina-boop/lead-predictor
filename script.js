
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

const translations = {
    en: {
        language: "Language",
        currency: "Currency",
        startDate: "Campaign Start",
        endDate: "Campaign End",
        revenue: "Total Revenue",
        orderValue: "Avg. Order Value",
        forecast: "Campaign Forecast",
        prospects: "Prospects",
        leads: "Leads",
        customers: "Customers",
        leadRate: "Lead Response Rate",
        prospectRate: "Prospect Response Rate",
        month: "Month",
        USD: "US Dollar ($)",
        EUR: "Euro (€)",
        GBP: "British Pound (£)",
        error: "Please enter valid values.",
        dateError: "Please select a valid campaign period."
    },
    bg: {
        language: "Език",
        currency: "Валута",
        startDate: "Начало на кампанията",
        endDate: "Край на кампанията",
        revenue: "Общ оборот",
        orderValue: "Средна стойност на поръчката",
        forecast: "Прогноза за кампанията",
        prospects: "Контакти",
        leads: "Потенциални клиенти",
        customers: "Клиенти",
        leadRate: "Процент успешни продажби",
        prospectRate: "Процент отговори от контакти",
        month: "Месец",
        USD: "Щатски долар ($)",
        EUR: "Евро (€)",
        GBP: "Британска лира (£)",
        error: "Моля, въведете валидни стойности.",
        dateError: "Моля, изберете валиден период."
    }
};

const currencySymbols = {
    USD: "$",
    EUR: "€",
    GBP: "£"
};

function applySettings() {
    const language = getElement("language").value;
    const currency = getElement("currency").value;
    const words = translations[language];

    document.documentElement.lang = language;

    document.querySelectorAll("[data-i18n]").forEach(function (element) {
        const key = element.dataset.i18n;
        element.textContent = words[key] || key;
    });

    document.querySelector('label[for="revenue"]').textContent =
        words.revenue + " (" + currencySymbols[currency] + ")";

    document.querySelector('label[for="orderValue"]').textContent =
        words.orderValue + " (" + currencySymbols[currency] + ")";

    Array.from(getElement("currency").options).forEach(function (option) {
        option.textContent = words[option.value];
    });

    updatePrediction();
}

document.addEventListener("predictionchange", function (event) {
    const language = getElement("language").value;
    const words = translations[language];
    const locale = language === "bg" ? "bg-BG" : "en-US";
    const prediction = event.detail;
    const chart = getElement("chart");
    const keys = ["prospects", "leads", "customers"];

    if (prediction) {
        keys.forEach(function (key) {
            getElement(key).textContent =
                prediction[key].toLocaleString(locale);
        });
    } else {
        getElement("error").textContent = words.error;
    }

    if (chart.textContent === "Please select a valid campaign period.") {
        chart.textContent = words.dateError;
        return;
    }

    if (chart.firstElementChild) {
        Array.from(chart.firstElementChild.children).forEach(function (item, index) {
            item.textContent = "● " + words[keys[index]];
        });

        Array.from(chart.children).slice(1).forEach(function (row) {
            row.firstElementChild.textContent =
                row.firstElementChild.textContent.replace("Month", words.month);
        });
    }

    chart.querySelectorAll('[role="img"]').forEach(function (track) {
        let details = track.title;

        keys.forEach(function (key) {
            details = details.replace(key, words[key]);
        });

        track.title = details;
        track.setAttribute("aria-label", details.replaceAll("\n", ", "));
    });
});

getElement("language").addEventListener("change", applySettings);
getElement("currency").addEventListener("change", applySettings);

applySettings();
