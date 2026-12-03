
const display = document.getElementById("display");

let currentInput = "0";
let firstOperand = null;
let operator = null;
let waitingForSecondOperand = false;

// Update Display
function updateDisplay() {
    display.textContent = currentInput;
}

// Enter Number
function inputNumber(number) {
    if (currentInput === "Error") {
        currentInput = number;
        waitingForSecondOperand = false;
    } else if (waitingForSecondOperand) {
        currentInput = number;
        waitingForSecondOperand = false;
    } else {
        currentInput = currentInput === "0"
            ? number
            : currentInput + number;
    }

    updateDisplay();
}

// Enter Decimal
function inputDecimal() {
    if (currentInput === "Error") {
        currentInput = "0.";
        waitingForSecondOperand = false;
    } else if (waitingForSecondOperand) {
        currentInput = "0.";
        waitingForSecondOperand = false;
    } else if (!currentInput.includes(".")) {
        currentInput += ".";
    }

    updateDisplay();
}

// Choose Operator
function chooseOperator(nextOperator) {
    if (currentInput === "Error") return;

    const inputValue = parseFloat(currentInput);

    if (operator && waitingForSecondOperand) {
        operator = nextOperator;
        return;
    }

    if (firstOperand === null) {
        firstOperand = inputValue;
    } else if (operator) {
        const result = calculate(firstOperand, inputValue, operator);

        if (result === "Error") {
            currentInput = "Error";
            firstOperand = null;
            operator = null;
            waitingForSecondOperand = true;
            updateDisplay();
            return;
        }

        currentInput = String(result);
        firstOperand = result;
        updateDisplay();
    }

    operator = nextOperator;
    waitingForSecondOperand = true;
}

// Calculate
function calculate(first, second, op) {
    switch (op) {
        case "+":
            return first + second;

        case "-":
            return first - second;

        case "*":
            return first * second;

        case "/":
            return second === 0 ? "Error" : first / second;

        default:
            return second;
    }
}

// Equals
function performCalculation() {
    if (operator === null || waitingForSecondOperand) {
        return;
    }

    const secondOperand = parseFloat(currentInput);
    const result = calculate(firstOperand, secondOperand, operator);

    currentInput = String(result);

    firstOperand = null;
    operator = null;
    waitingForSecondOperand = true;

    updateDisplay();
}

// Clear
function clearCalculator() {
    currentInput = "0";
    firstOperand = null;
    operator = null;
    waitingForSecondOperand = false;

    updateDisplay();
}

// Delete Last Digit
function deleteLastDigit() {
    if (waitingForSecondOperand || currentInput === "Error") {
        return;
    }

    currentInput = currentInput.length > 1
        ? currentInput.slice(0, -1)
        : "0";

    updateDisplay();
}

// Percentage
function calculatePercentage() {
    if (currentInput === "Error") return;

    currentInput = String(parseFloat(currentInput) / 100);
    updateDisplay();
}

// Buttons
document.querySelectorAll(".btn").forEach(button => {
    button.addEventListener("click", () => {

        if (button.dataset.number !== undefined) {
            if (button.dataset.number === ".") {
                inputDecimal();
            } else {
                inputNumber(button.dataset.number);
            }

        } else if (button.dataset.operator !== undefined) {
            chooseOperator(button.dataset.operator);

        } else if (button.dataset.action === "clear") {
            clearCalculator();

        } else if (button.dataset.action === "delete") {
            deleteLastDigit();

        } else if (button.dataset.action === "percent") {
            calculatePercentage();

        } else if (button.dataset.action === "calculate") {
            performCalculation();
        }
    });
});

// Keyboard Support
document.addEventListener("keydown", event => {

    if (event.key >= "0" && event.key <= "9") {
        inputNumber(event.key);
    }

    if (event.key === ".") {
        inputDecimal();
    }

    if (["+", "-", "*", "/"].includes(event.key)) {
        chooseOperator(event.key);
    }

    if (event.key === "Enter" || event.key === "=") {
        event.preventDefault();
        performCalculation();
    }

    if (event.key === "Backspace") {
        event.preventDefault();
        deleteLastDigit();
    }

    if (event.key === "Escape") {
        clearCalculator();
    }
});

// Initial Display
updateDisplay();
