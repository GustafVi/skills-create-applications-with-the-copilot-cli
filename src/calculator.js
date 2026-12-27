// Supported operations: addition (+), subtraction (-), multiplication (*), division (/), modulo (%), and exponentiation (**).
function modulo(a, b) {
  if (!Number.isFinite(a) || !Number.isFinite(b)) {
    throw new TypeError("Both operands must be finite numbers.");
  }
  if (b === 0) {
    throw new RangeError("Cannot calculate modulo by zero.");
  }
  return a % b;
}

function power(base, exponent) {
  if (!Number.isFinite(base) || !Number.isFinite(exponent)) {
    throw new TypeError("Both operands must be finite numbers.");
  }
  const result = base ** exponent;
  if (!Number.isFinite(result)) {
    throw new RangeError("Exponentiation result must be a finite number.");
  }
  return result;
}

function calculate(left, operator, right) {
  if (!Number.isFinite(left) || !Number.isFinite(right)) {
    throw new TypeError("Both operands must be finite numbers.");
  }

  switch (operator) {
    case "+":
      return left + right;
    case "-":
      return left - right;
    case "*":
      return left * right;
    case "/":
      if (right === 0) {
        throw new RangeError("Cannot divide by zero.");
      }
      return left / right;
    case "%":
      return modulo(left, right);
    case "**":
      return power(left, right);
    default:
      throw new TypeError("Operator must be one of +, -, *, /, %, or **.");
  }
}

function squareRoot(value) {
  if (!Number.isFinite(value)) {
    throw new TypeError("The operand must be a finite number.");
  }
  if (value < 0) {
    throw new RangeError("Cannot take the square root of a negative number.");
  }
  return Math.sqrt(value);
}

function main(args) {
  if (args.length === 2 && args[0] === "sqrt") {
    const valueInput = args[1];
    const value = Number(valueInput);
    if (!valueInput.trim() || !Number.isFinite(value)) {
      console.error("Error: the operand must be a finite number.");
      return 1;
    }
    if (value < 0) {
      console.error("Error: cannot take the square root of a negative number.");
      return 1;
    }

    console.log(squareRoot(value));
    return 0;
  }

  if (args.length !== 3) {
    console.error("Usage: node src/calculator.js <number> <+, -, *, /, %, **> <number> | sqrt <number>");
    return 1;
  }

  const [leftInput, operator, rightInput] = args;
  const left = Number(leftInput);
  const right = Number(rightInput);

  if (!leftInput.trim() || !Number.isFinite(left) || !rightInput.trim() || !Number.isFinite(right)) {
    console.error("Error: both operands must be finite numbers.");
    return 1;
  }

  if (!["+", "-", "*", "/", "%", "**"].includes(operator)) {
    console.error("Error: operator must be one of +, -, *, /, %, or **.");
    return 1;
  }

  if ((operator === "/" || operator === "%") && right === 0) {
    console.error(operator === "/" ? "Error: cannot divide by zero." : "Error: cannot calculate modulo by zero.");
    return 1;
  }

  try {
    console.log(calculate(left, operator, right));
  } catch (error) {
    if (!(error instanceof RangeError)) {
      throw error;
    }
    console.error(`Error: ${error.message}`);
    return 1;
  }
  return 0;
}

if (require.main === module) {
  process.exitCode = main(process.argv.slice(2));
}

module.exports = { calculate, modulo, power, squareRoot };
