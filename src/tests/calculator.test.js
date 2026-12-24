const assert = require("node:assert/strict");
const { spawnSync } = require("node:child_process");
const path = require("node:path");
const { describe, it } = require("node:test");
const { calculate } = require("../calculator.js");

describe("calculate", () => {
  const examples = [
    { left: 2, operator: "+", right: 3, expected: 5 },
    { left: 10, operator: "-", right: 4, expected: 6 },
    { left: 45, operator: "*", right: 2, expected: 90 },
    { left: 20, operator: "/", right: 5, expected: 4 },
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

  it("rejects unsupported operators", () => {
    assert.throws(() => calculate(2, "%", 3), {
      name: "TypeError",
      message: "Operator must be one of +, -, *, or /.",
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

  it("shows usage when the operands or operator are missing", () => {
    const result = spawnSync(process.execPath, [calculatorPath], {
      encoding: "utf8",
    });

    assert.equal(result.status, 1);
    assert.match(result.stderr, /^Usage:/);
  });
});
