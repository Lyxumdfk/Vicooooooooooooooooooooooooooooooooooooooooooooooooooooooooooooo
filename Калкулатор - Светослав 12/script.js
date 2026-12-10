const ids = ["income", "rent", "food", "transport", "goal"];
const inputs = ids.map(id => document.getElementById(id));
const result = document.getElementById("result");
const expensesText = document.getElementById("expenses");
const balanceText = document.getElementById("balance");
const statusText = document.getElementById("status");
const goalStatus = document.getElementById("goal-status");
const storageKey = "monthly-budget";

function saveData() {
    const values = inputs.map(input => input.value);
    try {
        localStorage.setItem(storageKey, JSON.stringify(values));
    } catch (error) {
        // Калкулаторът работи и при недостъпно локално хранилище.
    }
}

function calculate() {
    const values = inputs.map(input => Number(input.value || 0));
    if (inputs.some(input => input.validity.badInput) || values.some(value => !Number.isFinite(value) || value < 0)) {
        alert("Моля, въведете валидни неотрицателни числа!");
        return;
    }

    const [income, rent, food, transport, goal] = values;
    // Използваме стотинки, за да избегнем грешки при закръгляне.
    const total = Math.round(rent * 100) + Math.round(food * 100) + Math.round(transport * 100);
    const remaining = Math.round(income * 100) - total;

    expensesText.textContent = (total / 100).toFixed(2) + " лв.";
    balanceText.textContent = (remaining / 100).toFixed(2) + " лв.";

    result.classList.remove("positive", "negative");
    if (remaining >= 0) {
        result.classList.add("positive");
        statusText.textContent = remaining === 0 ? "Бюджетът ви е балансиран." : "Бюджетът ви е в добро състояние!";
    } else {
        result.classList.add("negative");
        statusText.textContent = "Внимание! Разходите ви надвишават дохода.";
    }

    goalStatus.hidden = inputs[4].value === "";
    if (!goalStatus.hidden) {
        goalStatus.textContent = remaining >= Math.round(goal * 100)
            ? "Постигате целта си за спестявания!"
            : "Остатъкът не е достатъчен за целта ви за спестявания.";
    }
    result.hidden = false;
    saveData();
}

document.getElementById("calculate").addEventListener("click", calculate);

document.getElementById("clear").addEventListener("click", function () {
    inputs.forEach(input => input.value = "");
    expensesText.textContent = "0.00 лв.";
    balanceText.textContent = "0.00 лв.";
    statusText.textContent = "";
    goalStatus.textContent = "";
    goalStatus.hidden = true;
    result.classList.remove("positive", "negative");
    result.hidden = true;
    try { localStorage.removeItem(storageKey); } catch (error) {}
});

document.getElementById("budget-form").addEventListener("submit", function (event) {
    event.preventDefault();
    calculate();
});

inputs.forEach(input => input.addEventListener("input", saveData));

try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (Array.isArray(saved)) {
        inputs.forEach((input, index) => input.value = saved[index] ?? "");
        if (inputs.some(input => input.value !== "") && inputs.every(input => Number(input.value) >= 0)) {
            calculate();
        }
    }
} catch (error) {}
