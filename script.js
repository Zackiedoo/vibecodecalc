// script.js

// We select the exact DOM elements we need.
// `querySelector` gives us a clean, modern way to target elements.
const display = document.querySelector("#display");
const history = document.querySelector("#history");
const keysContainer = document.querySelector(".calculator__keys");

// This object stores the calculator's current "memory" or state.
// Think of it as the brain of the calculator.
const calculatorState = {
  currentInput: "0",
  previousInput: null,
  operator: null,
  shouldResetDisplay: false,
};

// This function updates the visible calculator screen.
// FLOW: JS state -> DOM update
function updateDisplay() {
  display.textContent = calculatorState.currentInput;

  if (calculatorState.operator && calculatorState.previousInput !== null) {
    history.textContent = `${calculatorState.previousInput} ${calculatorState.operator}`;
  } else {
    history.textContent = "Ready";
  }
}

// Adds a number to the display.
function handleNumber(value) {
  // If a new number should replace the old display, start fresh.
  if (calculatorState.shouldResetDisplay) {
    calculatorState.currentInput = value;
    calculatorState.shouldResetDisplay = false;
    return;
  }

  // Prevent numbers like 00005 when display is currently just "0".
  if (calculatorState.currentInput === "0") {
    calculatorState.currentInput = value;
    return;
  }

  calculatorState.currentInput += value;
}

// Adds a decimal point only if one does not already exist.
function handleDecimal() {
  if (calculatorState.shouldResetDisplay) {
    calculatorState.currentInput = "0.";
    calculatorState.shouldResetDisplay = false;
    return;
  }

  if (!calculatorState.currentInput.includes(".")) {
    calculatorState.currentInput += ".";
  }
}

// Clears everything and resets the calculator.
function clearCalculator() {
  calculatorState.currentInput = "0";
  calculatorState.previousInput = null;
  calculatorState.operator = null;
  calculatorState.shouldResetDisplay = false;
}

// Deletes the last character from the current input.
function deleteLastCharacter() {
  if (calculatorState.shouldResetDisplay) {
    calculatorState.currentInput = "0";
    calculatorState.shouldResetDisplay = false;
    return;
  }

  calculatorState.currentInput = calculatorState.currentInput.slice(0, -1) || "0";
}

// Turns 25 into 0.25, useful for quick calculations.
function handlePercent() {
  calculatorState.currentInput = String(Number(calculatorState.currentInput) / 100);
}

// Switches positive to negative and vice versa.
function toggleSign() {
  if (calculatorState.currentInput === "0") return;
  calculatorState.currentInput = String(Number(calculatorState.currentInput) * -1);
}

// Performs the actual math.
function calculateResult() {
  if (calculatorState.previousInput === null || calculatorState.operator === null) {
    return;
  }

  const firstNumber = Number(calculatorState.previousInput);
  const secondNumber = Number(calculatorState.currentInput);
  let result = 0;

  switch (calculatorState.operator) {
    case "+":
      result = firstNumber + secondNumber;
      break;
    case "-":
      result = firstNumber - secondNumber;
      break;
    case "*":
      result = firstNumber * secondNumber;
      break;
    case "/":
      result = secondNumber === 0 ? "Error" : firstNumber / secondNumber;
      break;
    default:
      return;
  }

  calculatorState.currentInput =
    result === "Error" ? "Error" : String(Number(result.toFixed(10)));

  calculatorState.previousInput = null;
  calculatorState.operator = null;
  calculatorState.shouldResetDisplay = true;
}

// Stores the selected operator (+, -, *, /).
function handleOperator(nextOperator) {
  // If user already selected one operator and enters another,
  // we solve the previous operation first.
  if (calculatorState.operator && !calculatorState.shouldResetDisplay) {
    calculateResult();
  }

  calculatorState.previousInput = calculatorState.currentInput;
  calculatorState.operator = nextOperator;
  calculatorState.shouldResetDisplay = true;
}

// EVENT DELEGATION:
// Instead of placing one event listener on every button,
// we place ONE listener on the parent container: `.calculator__keys`.
// This is more scalable, cleaner, and a common senior-level DOM pattern.
//
// FLOW OF DATA:
// 1. User clicks a button.
// 2. The click "bubbles up" to `.calculator__keys`.
// 3. JS checks `e.target` to find the exact button that was clicked.
// 4. JS updates the calculator state.
// 5. `updateDisplay()` pushes the new value into the DOM with `textContent`.
keysContainer.addEventListener("click", (e) => {
  // `e.target` is the real element that triggered the click event.
  // We use it because the parent container listens for ALL clicks,
  // so we need a way to identify WHICH child button was actually pressed.
  const button = e.target.closest("button");

  // If the user somehow clicks empty space inside the container, stop here.
  if (!button) return;

  const { action, value } = button.dataset;

  // If calculator is showing Error and user presses a number, start fresh.
  if (calculatorState.currentInput === "Error" && !value && action !== "clear") {
    return;
  }

  // Number buttons only have `data-value`.
  // Operator buttons also have `data-value`, so we must exclude them here.
  if (value && !action) {
    handleNumber(value);
    updateDisplay();
    return;
  }

  switch (action) {
    case "decimal":
      handleDecimal();
      break;
    case "clear":
      clearCalculator();
      break;
    case "delete":
      deleteLastCharacter();
      break;
    case "percent":
      handlePercent();
      break;
    case "sign":
      toggleSign();
      break;
    case "operator":
      handleOperator(button.dataset.value);
      break;
    case "calculate":
      calculateResult();
      break;
    default:
      return;
  }

  updateDisplay();
});

// Initial screen paint when the page loads.
updateDisplay();
