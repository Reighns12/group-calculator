// =============================================
//  logic.js — Person 2
//  Covers:
//    - Math operations (add, subtract, multiply, divide)
//    - Input & event handling (button clicks, keyboard)
//    - Error handling (divide by zero, invalid input)
// =============================================


// ---- SECTION 1: MATH OPERATIONS ----

function add(a, b) {
  return a + b;
}

function subtract(a, b) {
  return a - b;
}

function multiply(a, b) {
  return a * b;
}

function divide(a, b) {
  if (b === 0) return "Error: ÷ by 0";
  return a / b;
}

/**
 * Routes two numbers and an operator to the right function.
 * @param {number|string} a
 * @param {string} op  — '+' | '-' | '*' | '/'
 * @param {number|string} b
 * @returns {number|string}
 */
function calculate(a, op, b) {
  const numA = parseFloat(a);
  const numB = parseFloat(b);

  if (isNaN(numA) || isNaN(numB)) return "Error: Invalid input";

  let result;
  switch (op) {
    case "+": result = add(numA, numB);      break;
    case "-": result = subtract(numA, numB); break;
    case "*": result = multiply(numA, numB); break;
    case "/": result = divide(numA, numB);   break;
    default:  return "Error: Unknown operator";
  }

  // Fix floating-point issues (e.g. 0.1 + 0.2 = 0.30000000004)
  if (typeof result === "number") {
    result = parseFloat(result.toPrecision(12));
  }

  return result;
}


// ---- SECTION 2: CALCULATOR STATE ----

const state = {
  currentInput:    "",
  operator:        null,
  previousInput:   "",
  justCalculated:  false
};

function resetState() {
  state.currentInput   = "";
  state.operator       = null;
  state.previousInput  = "";
  state.justCalculated = false;
}


// ---- SECTION 3: DISPLAY HELPERS ----

const resultEl     = document.getElementById("result");
const expressionEl = document.getElementById("expression");

function showResult(value) {
  resultEl.textContent = value;
  // Turn result red if it's an error message
  resultEl.classList.toggle("error", typeof value === "string" && value.startsWith("Error"));
}

function showExpression(text) {
  expressionEl.textContent = text;
}

function opSymbol(op) {
  return { "+": "+", "-": "−", "*": "×", "/": "÷" }[op] || op;
}


// ---- SECTION 4: INPUT HANDLERS ----

function handleNumber(num) {
  if (state.justCalculated) {
    state.currentInput   = "";
    state.justCalculated = false;
  }

  // Block multiple decimal points
  if (num === "." && state.currentInput.includes(".")) return;

  // Replace a lone "0" with the new digit (no "007" style)
  if (num !== "." && state.currentInput === "0") {
    state.currentInput = num;
  } else {
    state.currentInput += num;
  }

  showResult(state.currentInput || "0");
}

function handleOperator(op) {
  if (state.currentInput === "" && state.previousInput === "") return;

  // Chain operations: if there's already a pending calculation, resolve it first
  if (state.previousInput !== "" && state.currentInput !== "" && state.operator) {
    const chained = calculate(state.previousInput, state.operator, state.currentInput);
    if (typeof chained === "string") {
      showResult(chained);
      showExpression("");
      resetState();
      return;
    }
    state.previousInput = String(chained);
    showResult(state.previousInput);
  } else if (state.currentInput !== "") {
    state.previousInput = state.currentInput;
  }

  state.operator       = op;
  state.currentInput   = "";
  state.justCalculated = false;

  showExpression(state.previousInput + " " + opSymbol(op));
}

function handleEquals() {
  if (!state.previousInput || !state.currentInput || !state.operator) return;

  const expr   = state.previousInput + " " + opSymbol(state.operator) + " " + state.currentInput;
  const result = calculate(state.previousInput, state.operator, state.currentInput);

  showExpression(expr + " =");
  showResult(result);

  if (typeof result !== "string") {
    state.previousInput  = String(result);
    state.currentInput   = "";
    state.operator       = null;
    state.justCalculated = true;
  } else {
    resetState();
  }
}

function handleBackspace() {
  if (state.justCalculated) {
    resetState();
    showResult("0");
    showExpression("");
    return;
  }
  state.currentInput = state.currentInput.slice(0, -1);
  showResult(state.currentInput || "0");
}

function handleClear() {
  resetState();
  showResult("0");
  showExpression("");
}


// ---- SECTION 5: EVENT LISTENERS ----

document.addEventListener("DOMContentLoaded", () => {

  // Number & decimal buttons
  document.querySelectorAll(".btn-number").forEach(btn => {
    btn.addEventListener("click", () => handleNumber(btn.dataset.num));
  });

  // Operator buttons (includes backspace)
  document.querySelectorAll(".btn-operator").forEach(btn => {
    btn.addEventListener("click", () => {
      if (btn.dataset.op === "backspace") handleBackspace();
      else handleOperator(btn.dataset.op);
    });
  });

  // Equals & Clear
  document.getElementById("btn-equals").addEventListener("click", handleEquals);
  document.getElementById("btn-clear").addEventListener("click", handleClear);

  // Keyboard support
  document.addEventListener("keydown", (e) => {
    if (e.key >= "0" && e.key <= "9")               handleNumber(e.key);
    else if (e.key === ".")                           handleNumber(".");
    else if (e.key === "+")                           handleOperator("+");
    else if (e.key === "-")                           handleOperator("-");
    else if (e.key === "*")                           handleOperator("*");
    else if (e.key === "/") { e.preventDefault();    handleOperator("/"); }
    else if (e.key === "Enter" || e.key === "=")      handleEquals();
    else if (e.key === "Backspace")                   handleBackspace();
    else if (e.key === "Escape")                      handleClear();
  });

});
