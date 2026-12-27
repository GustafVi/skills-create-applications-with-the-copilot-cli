const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const { describe, it } = require("node:test");
const { calculate, modulo, power, squareRoot } = require("../calculator.js");

describe("calculate", () => {
  const examples = [
    { left: 2, operator: "+", right: 3, expected: 5 },
    { left: 10, operator: "-", right: 4, expected: 6 },
    { left: 45, operator: "*", right: 2, expected: 90 },
    { left: 20, operator: "/", right: 5, expected: 4 },
    { left: 17, operator: "%", right: 5, expected: 2 },
    { left: 2, operator: "**", right: 3, expected: 8 },
  ];

  for (const { left, operator, right, expected } of examples) {
    it(`calculates ${left} ${operator} ${right}`, () => {
      assert.equal(calculate(left, operator, right), expected);
    });
  }

  it("supports decimal and negative operands", () => {
    assert.equal(calculate(-1.5, "+", 2.25), 0.75);
    assert.equal(calculate(-3, "*", 2), -6);
    assert.equal(calculate(7, "/", -2), -3.5);
    assert.equal(calculate(-7, "%", 3), -1);
  });

  it("allows division by a negative number", () => {
    assert.equal(calculate(20, "/", -5), -4);
  });

  it("rejects division by zero", () => {
    assert.throws(() => calculate(20, "/", 0), {
      name: "RangeError",
      message: "Cannot divide by zero.",
    });
  });

  it("rejects modulo by zero", () => {
    assert.throws(() => calculate(5, "%", 0), {
      name: "RangeError",
      message: "Cannot calculate modulo by zero.",
    });
  });

  it("exposes modulo and power as standalone functions", () => {
    assert.equal(modulo(5, 2), 1);
    assert.equal(power(2, 3), 8);
    assert.throws(() => modulo(5, 0), {
      name: "RangeError",
      message: "Cannot calculate modulo by zero.",
    });
    assert.throws(() => power(0, -1), {
      name: "RangeError",
      message: "Exponentiation result must be a finite number.",
    });
  });

  it("rejects exponentiation results that are not finite", () => {
    assert.throws(() => calculate(0, "**", -1), {
      name: "RangeError",
      message: "Exponentiation result must be a finite number.",
    });
    assert.throws(() => calculate(-1, "**", 0.5), {
      name: "RangeError",
      message: "Exponentiation result must be a finite number.",
    });
  });

  it("calculates square roots and rejects invalid inputs", () => {
    assert.equal(squareRoot(16), 4);
    assert.equal(squareRoot(9), 3);
    assert.equal(squareRoot(0), 0);
    assert.throws(() => squareRoot(-1), {
      name: "RangeError",
      message: "Cannot take the square root of a negative number.",
    });
    assert.throws(() => squareRoot(Number.POSITIVE_INFINITY), {
      name: "TypeError",
      message: "The operand must be a finite number.",
    });
  });

  it("rejects unsupported operators", () => {
    assert.throws(() => calculate(2, "?", 3), {
      name: "TypeError",
      message: "Operator must be one of +, -, *, /, %, or **.",
    });
  });

  it("rejects non-finite operands", () => {
    assert.throws(() => calculate(Number.NaN, "+", 1), {
      name: "TypeError",
      message: "Both operands must be finite numbers.",
    });
    assert.throws(() => calculate(1, "*", Number.POSITIVE_INFINITY), {
      name: "TypeError",
      message: "Both operands must be finite numbers.",
    });
  });
});

describe("calculator CLI", () => {
  const calculatorPath = path.join(__dirname, "..", "calculator.js");

  it("prints the result for a valid operation", () => {
    const result = spawnSync(process.execPath, [calculatorPath, "2", "+", "3"], {
      encoding: "utf8",
    });

    assert.equal(result.status, 0);
    assert.equal(result.stdout, "5\n");
    assert.equal(result.stderr, "");
  });

  it("reports division by zero as an error", () => {
    const result = spawnSync(process.execPath, [calculatorPath, "20", "/", "0"], {
      encoding: "utf8",
    });

    assert.equal(result.status, 1);
    assert.equal(result.stdout, "");
    assert.equal(result.stderr, "Error: cannot divide by zero.\n");
  });

  it("prints results for modulo, exponentiation, and square root", () => {
    const examples = [
      { args: ["5", "%", "2"], expected: "1\n" },
      { args: ["2", "**", "3"], expected: "8\n" },
      { args: ["sqrt", "16"], expected: "4\n" },
    ];

    for (const { args, expected } of examples) {
      const result = spawnSync(process.execPath, [calculatorPath, ...args], {
        encoding: "utf8",
      });

      assert.equal(result.status, 0);
      assert.equal(result.stdout, expected);
      assert.equal(result.stderr, "");
    }
  });

  it("reports modulo by zero as an error", () => {
    const result = spawnSync(process.execPath, [calculatorPath, "5", "%", "0"], {
      encoding: "utf8",
    });

    assert.equal(result.status, 1);
    assert.equal(result.stdout, "");
    assert.equal(result.stderr, "Error: cannot calculate modulo by zero.\n");
  });

  it("reports square root of a negative number as an error", () => {
    const result = spawnSync(process.execPath, [calculatorPath, "sqrt", "-1"], {
      encoding: "utf8",
    });

    assert.equal(result.status, 1);
    assert.equal(result.stdout, "");
    assert.equal(result.stderr, "Error: cannot take the square root of a negative number.\n");
  });

  it("reports non-finite exponentiation as an error", () => {
    const result = spawnSync(process.execPath, [calculatorPath, "0", "**", "-1"], {
      encoding: "utf8",
    });

    assert.equal(result.status, 1);
    assert.equal(result.stdout, "");
    assert.equal(result.stderr, "Error: Exponentiation result must be a finite number.\n");
  });

  it("shows usage when the operands or operator are missing", () => {
    const result = spawnSync(process.execPath, [calculatorPath], {
      encoding: "utf8",
    });

    assert.equal(result.status, 1);
    assert.match(result.stderr, /^Usage:/);
  });
});
