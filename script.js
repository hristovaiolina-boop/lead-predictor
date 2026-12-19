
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
