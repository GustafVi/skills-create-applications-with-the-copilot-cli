// Supported operations: addition (+), subtraction (-), multiplication (*), and division (/).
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
    default:
      throw new TypeError("Operator must be one of +, -, *, or /.");
  }
}

function main(args) {
  if (args.length !== 3) {
    console.error("Usage: node src/calculator.js <number> <+, -, *, /> <number>");
    return 1;
  }

  const [leftInput, operator, rightInput] = args;
  const left = Number(leftInput);
  const right = Number(rightInput);

  if (!leftInput.trim() || !Number.isFinite(left) || !rightInput.trim() || !Number.isFinite(right)) {
    console.error("Error: both operands must be finite numbers.");
    return 1;
  }

  if (!["+", "-", "*", "/"].includes(operator)) {
    console.error("Error: operator must be one of +, -, *, or /.");
    return 1;
  }

  if (operator === "/" && right === 0) {
    console.error("Error: cannot divide by zero.");
    return 1;
  }

  console.log(calculate(left, operator, right));
  return 0;
}

if (require.main === module) {
  process.exitCode = main(process.argv.slice(2));
}

module.exports = { calculate };
