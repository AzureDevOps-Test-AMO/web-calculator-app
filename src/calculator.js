/**
 * Web Calculator - uses ado-github-integration-lab for arithmetic operations.
 *
 * The arithmetic library is loaded in two ways:
 * 1. Browser: window.arithmetic is set by the bundled package (see build script)
 * 2. Node.js (build-time validation): require('ado-github-integration-lab')
 *
 * @see https://dev.azure.com/yec-addx/GitHubIntegrationLab - Azure DevOps Project
 * @see package: ado-github-integration-lab from integration-lab-feed
 */

// Resolve arithmetic module: bundled global (browser) or require (Node.js)
const arithmetic = (typeof window !== 'undefined' && window.arithmetic)
  ? window.arithmetic
  : (typeof require !== 'undefined' ? (() => {
      try { return require('ado-github-integration-lab'); } catch(e) { return null; }
    })() : null)
  || {
    add: (a, b) => a + b,
    subtract: (a, b) => a - b,
    multiply: (a, b) => a * b,
    divide: (a, b) => b === 0 ? 'Error' : a / b
  };

class Calculator {
  constructor() {
    this.currentValue = '0';
    this.previousValue = '';
    this.operator = null;
    this.shouldResetDisplay = false;

    this.expressionEl = document.getElementById('expression');
    this.resultEl = document.getElementById('result');

    this.init();
  }

  init() {
    const buttons = document.querySelectorAll('.btn');
    buttons.forEach(button => {
      button.addEventListener('click', () => this.handleButton(button));
    });

    document.addEventListener('keydown', (e) => this.handleKeyboard(e));
  }

  handleButton(button) {
    const action = button.dataset.action;
    const value = button.dataset.value;

    switch (action) {
      case 'number':
        this.inputNumber(value);
        break;
      case 'operator':
        this.inputOperator(value);
        break;
      case 'equals':
        this.calculate();
        break;
      case 'clear':
        this.clear();
        break;
      case 'decimal':
        this.inputDecimal();
        break;
      case 'sign':
        this.toggleSign();
        break;
      case 'percent':
        this.percent();
        break;
    }
  }

  handleKeyboard(e) {
    if (e.key >= '0' && e.key <= '9') this.inputNumber(e.key);
    else if (e.key === '+') this.inputOperator('+');
    else if (e.key === '-') this.inputOperator('-');
    else if (e.key === '*') this.inputOperator('*');
    else if (e.key === '/') { e.preventDefault(); this.inputOperator('/'); }
    else if (e.key === 'Enter' || e.key === '=') this.calculate();
    else if (e.key === 'Escape' || e.key === 'c' || e.key === 'C') this.clear();
    else if (e.key === '.') this.inputDecimal();
    else if (e.key === '%') this.percent();
  }

  inputNumber(num) {
    if (this.shouldResetDisplay) {
      this.currentValue = num;
      this.shouldResetDisplay = false;
    } else {
      this.currentValue = this.currentValue === '0' ? num : this.currentValue + num;
    }
    this.updateDisplay();
  }

  inputOperator(op) {
    if (this.operator && !this.shouldResetDisplay) {
      this.calculate();
    }
    this.previousValue = this.currentValue;
    this.operator = op;
    this.shouldResetDisplay = true;
    this.updateExpression();
  }

  inputDecimal() {
    if (this.shouldResetDisplay) {
      this.currentValue = '0.';
      this.shouldResetDisplay = false;
    } else if (!this.currentValue.includes('.')) {
      this.currentValue += '.';
    }
    this.updateDisplay();
  }

  toggleSign() {
    if (this.currentValue !== '0') {
      this.currentValue = this.currentValue.startsWith('-')
        ? this.currentValue.slice(1)
        : '-' + this.currentValue;
    }
    this.updateDisplay();
  }

  percent() {
    this.currentValue = String(parseFloat(this.currentValue) / 100);
    this.updateDisplay();
  }

  calculate() {
    if (!this.operator || !this.previousValue) return;

    const a = parseFloat(this.previousValue);
    const b = parseFloat(this.currentValue);
    let result;

    switch (this.operator) {
      case '+':
        result = arithmetic.add(a, b);
        break;
      case '-':
        result = arithmetic.subtract(a, b);
        break;
      case '*':
        result = arithmetic.multiply(a, b);
        break;
      case '/':
        result = arithmetic.divide(a, b);
        break;
      default:
        return;
    }

    this.expressionEl.textContent = `${this.previousValue} ${this.getOperatorSymbol(this.operator)} ${this.currentValue} =`;
    this.currentValue = result === 'Error' ? 'Error' : String(this.formatResult(result));
    this.operator = null;
    this.previousValue = '';
    this.shouldResetDisplay = true;
    this.updateDisplay();
  }

  clear() {
    this.currentValue = '0';
    this.previousValue = '';
    this.operator = null;
    this.shouldResetDisplay = false;
    this.expressionEl.textContent = '';
    this.updateDisplay();
  }

  formatResult(num) {
    if (Number.isInteger(num)) return num;
    return Math.round(num * 100000000) / 100000000;
  }

  getOperatorSymbol(op) {
    const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
    return symbols[op] || op;
  }

  updateDisplay() {
    this.resultEl.textContent = this.currentValue;
  }

  updateExpression() {
    this.expressionEl.textContent = `${this.previousValue} ${this.getOperatorSymbol(this.operator)}`;
  }
}

// Initialize calculator when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  new Calculator();
});
