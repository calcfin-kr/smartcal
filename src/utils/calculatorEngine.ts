/**
 * Safe, robust mathematical expression evaluator and tokenizer.
 * Supports basic arithmetic, operator precedence, parentheses,
 * percentages, scientific functions, constants (π, e), factorials,
 * and DEG/RAD modes.
 */

export type AngleMode = 'DEG' | 'RAD';

export interface HistoryItem {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
  note?: string;
}

// Factorial calculation with safety guard
export function factorial(n: number): number {
  if (n < 0 || !Number.isInteger(n)) return NaN;
  if (n > 170) return Infinity; // JS Number overflow
  if (n === 0 || n === 1) return 1;
  let res = 1;
  for (let i = 2; i <= n; i++) {
    res *= i;
  }
  return res;
}

// Clean floating point precision issues
export function cleanPrecision(num: number): number {
  if (Number.isNaN(num) || !Number.isFinite(num)) return num;
  // If very close to 0
  if (Math.abs(num) < 1e-13) return 0;
  // Smart precision trimming
  return Number(parseFloat(num.toPrecision(12)).toFixed(10));
}

// Format number with commas (1,234.567)
export function formatNumberWithCommas(val: number | string): string {
  const str = String(val);
  if (!str || str === 'Error' || str === 'NaN' || str === 'Infinity' || str === '-Infinity') {
    return str;
  }
  const parts = str.split('.');
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return parts.join('.');
}

// Format an expression string for clean visual presentation
export function formatDisplayExpression(raw: string): string {
  if (!raw) return '';
  return raw
    .replace(/\*/g, ' × ')
    .replace(/\//g, ' ÷ ')
    .replace(/\+/g, ' + ')
    .replace(/-/g, ' − ')
    .replace(/\^/g, ' ^ ')
    .replace(/sqrt/g, '√')
    .replace(/cbrt/g, '∛')
    .replace(/pi/g, 'π')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Tokenize and evaluate arithmetic expressions with scientific functions.
 */
export function evaluateExpression(
  expr: string,
  angleMode: AngleMode = 'DEG'
): { success: boolean; result: number; error?: string } {
  try {
    if (!expr || expr.trim() === '') {
      return { success: false, result: 0, error: '수식을 입력해주세요' };
    }

    // 1. Preprocess expression
    let clean = expr
      .replace(/,/g, '')
      .replace(/×/g, '*')
      .replace(/÷/g, '/')
      .replace(/−/g, '-')
      .replace(/√/g, 'sqrt')
      .replace(/∛/g, 'cbrt')
      .replace(/π/g, `(${Math.PI})`)
      .replace(/\be\b/g, `(${Math.E})`);

    // Handle percentage: e.g. "50%" -> "(50/100)"
    clean = clean.replace(/(\d+(\.\d+)?)%/g, '($1/100)');

    // Insert implicit multiplication: e.g. "2(3)" -> "2*(3)", ")(" -> ")*("
    clean = clean.replace(/(\d)\s*\(/g, '$1*(');
    clean = clean.replace(/\)\s*(\d)/g, ')*$1');
    clean = clean.replace(/\)\s*\(/g, ')*(');

    // Tokens
    const tokens = tokenize(clean);
    if (!tokens || tokens.length === 0) {
      return { success: false, result: 0, error: '유효하지 않은 수식입니다' };
    }

    // Parse with Shunting Yard -> Reverse Polish Notation (RPN)
    const rpn = shuntingYard(tokens);
    const result = evaluateRPN(rpn, angleMode);

    if (Number.isNaN(result)) {
      return { success: false, result: 0, error: '계산 불가 (NaN)' };
    }
    if (!Number.isFinite(result)) {
      return { success: false, result: 0, error: '0으로 나눌 수 없습니다' };
    }

    return { success: true, result: cleanPrecision(result) };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : '수식 오류';
    return { success: false, result: 0, error: message };
  }
}

type TokenType = 'NUMBER' | 'OP' | 'LPAREN' | 'RPAREN' | 'FUNC' | 'POSTFIX';

interface Token {
  type: TokenType;
  value: string;
}

const FUNCTIONS = new Set([
  'sin', 'cos', 'tan',
  'asin', 'acos', 'atan',
  'sqrt', 'cbrt',
  'ln', 'log', 'abs'
]);

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;

  while (i < input.length) {
    const char = input[i];

    if (/\s/.test(char)) {
      i++;
      continue;
    }

    // Numbers & decimals
    if (/\d/.test(char) || char === '.') {
      let numStr = '';
      while (i < input.length && (/[\d.]/.test(input[i]) || (input[i].toLowerCase() === 'e' && /[\d+-]/.test(input[i + 1] || '')))) {
        numStr += input[i];
        if (input[i].toLowerCase() === 'e' && /[\d+-]/.test(input[i + 1] || '')) {
          i++;
          numStr += input[i];
        }
        i++;
      }
      tokens.push({ type: 'NUMBER', value: numStr });
      continue;
    }

    // Identifiers (functions)
    if (/[a-zA-Z]/.test(char)) {
      let idStr = '';
      while (i < input.length && /[a-zA-Z0-9]/.test(input[i])) {
        idStr += input[i];
        i++;
      }
      const lower = idStr.toLowerCase();
      if (FUNCTIONS.has(lower)) {
        tokens.push({ type: 'FUNC', value: lower });
      } else {
        throw new Error(`알 수 없는 함수: ${idStr}`);
      }
      continue;
    }

    // Parentheses
    if (char === '(') {
      tokens.push({ type: 'LPAREN', value: '(' });
      i++;
      continue;
    }
    if (char === ')') {
      tokens.push({ type: 'RPAREN', value: ')' });
      i++;
      continue;
    }

    // Factorial
    if (char === '!') {
      tokens.push({ type: 'POSTFIX', value: '!' });
      i++;
      continue;
    }

    // Operators
    if (['+', '-', '*', '/', '^', '%'].includes(char)) {
      // Check if minus is unary negation
      if (char === '-') {
        const prev = tokens[tokens.length - 1];
        if (!prev || prev.type === 'OP' || prev.type === 'LPAREN') {
          // Unary minus: represented as '~'
          tokens.push({ type: 'OP', value: '~' });
          i++;
          continue;
        }
      }
      tokens.push({ type: 'OP', value: char });
      i++;
      continue;
    }

    throw new Error(`지원하지 않는 문자: ${char}`);
  }

  return tokens;
}

const PRECEDENCE: Record<string, { prec: number; rightAssoc?: boolean }> = {
  '+': { prec: 1 },
  '-': { prec: 1 },
  '*': { prec: 2 },
  '/': { prec: 2 },
  '%': { prec: 2 },
  '~': { prec: 3, rightAssoc: true }, // Unary negation
  '^': { prec: 4, rightAssoc: true }  // Power
};

function shuntingYard(tokens: Token[]): Token[] {
  const output: Token[] = [];
  const operatorStack: Token[] = [];

  for (const token of tokens) {
    if (token.type === 'NUMBER') {
      output.push(token);
    } else if (token.type === 'FUNC') {
      operatorStack.push(token);
    } else if (token.type === 'POSTFIX') {
      output.push(token);
    } else if (token.type === 'OP') {
      const o1 = token.value;
      const o1Info = PRECEDENCE[o1];
      while (operatorStack.length > 0) {
        const top = operatorStack[operatorStack.length - 1];
        if (top.type === 'FUNC') {
          output.push(operatorStack.pop()!);
          continue;
        }
        if (top.type === 'OP') {
          const o2 = top.value;
          const o2Info = PRECEDENCE[o2];
          if (
            (!o1Info.rightAssoc && o1Info.prec <= o2Info.prec) ||
            (o1Info.rightAssoc && o1Info.prec < o2Info.prec)
          ) {
            output.push(operatorStack.pop()!);
            continue;
          }
        }
        break;
      }
      operatorStack.push(token);
    } else if (token.type === 'LPAREN') {
      operatorStack.push(token);
    } else if (token.type === 'RPAREN') {
      let foundLparen = false;
      while (operatorStack.length > 0) {
        const top = operatorStack.pop()!;
        if (top.type === 'LPAREN') {
          foundLparen = true;
          break;
        }
        output.push(top);
      }
      if (!foundLparen) {
        throw new Error('괄호가 닫히지 않았거나 잘못되었습니다');
      }
      if (operatorStack.length > 0 && operatorStack[operatorStack.length - 1].type === 'FUNC') {
        output.push(operatorStack.pop()!);
      }
    }
  }

  while (operatorStack.length > 0) {
    const top = operatorStack.pop()!;
    if (top.type === 'LPAREN' || top.type === 'RPAREN') {
      throw new Error('괄호가 맞지 않습니다');
    }
    output.push(top);
  }

  return output;
}

function evaluateRPN(tokens: Token[], angleMode: AngleMode): number {
  const stack: number[] = [];

  for (const token of tokens) {
    if (token.type === 'NUMBER') {
      const n = Number(token.value);
      if (Number.isNaN(n)) throw new Error(`잘못된 숫자: ${token.value}`);
      stack.push(n);
    } else if (token.type === 'POSTFIX') {
      if (token.value === '!') {
        if (stack.length < 1) throw new Error('수식 누락: 팩토리얼');
        const val = stack.pop()!;
        stack.push(factorial(val));
      }
    } else if (token.type === 'OP') {
      if (token.value === '~') {
        if (stack.length < 1) throw new Error('수식 오류: 부호');
        const val = stack.pop()!;
        stack.push(-val);
        continue;
      }

      if (stack.length < 2) throw new Error('연산자에 필요한 숫자가 부족합니다');
      const b = stack.pop()!;
      const a = stack.pop()!;

      switch (token.value) {
        case '+':
          stack.push(a + b);
          break;
        case '-':
          stack.push(a - b);
          break;
        case '*':
          stack.push(a * b);
          break;
        case '/':
          if (b === 0) throw new Error('0으로 나눌 수 없습니다');
          stack.push(a / b);
          break;
        case '%':
          stack.push(a % b);
          break;
        case '^':
          stack.push(Math.pow(a, b));
          break;
        default:
          throw new Error(`알 수 없는 연산자: ${token.value}`);
      }
    } else if (token.type === 'FUNC') {
      if (stack.length < 1) throw new Error(`함수 인자 누락: ${token.value}`);
      const val = stack.pop()!;

      const toRad = (deg: number) => (deg * Math.PI) / 180;
      const toDeg = (rad: number) => (rad * 180) / Math.PI;

      switch (token.value) {
        case 'sin': {
          const arg = angleMode === 'DEG' ? toRad(val) : val;
          stack.push(Math.sin(arg));
          break;
        }
        case 'cos': {
          const arg = angleMode === 'DEG' ? toRad(val) : val;
          stack.push(Math.cos(arg));
          break;
        }
        case 'tan': {
          const arg = angleMode === 'DEG' ? toRad(val) : val;
          stack.push(Math.tan(arg));
          break;
        }
        case 'asin': {
          const res = Math.asin(val);
          stack.push(angleMode === 'DEG' ? toDeg(res) : res);
          break;
        }
        case 'acos': {
          const res = Math.acos(val);
          stack.push(angleMode === 'DEG' ? toDeg(res) : res);
          break;
        }
        case 'atan': {
          const res = Math.atan(val);
          stack.push(angleMode === 'DEG' ? toDeg(res) : res);
          break;
        }
        case 'sqrt': {
          if (val < 0) throw new Error('음수의 제곱근은 계산할 수 없습니다');
          stack.push(Math.sqrt(val));
          break;
        }
        case 'cbrt': {
          stack.push(Math.cbrt(val));
          break;
        }
        case 'ln': {
          if (val <= 0) throw new Error('자연로그(ln)의 인수는 0보다 커야 합니다');
          stack.push(Math.log(val));
          break;
        }
        case 'log': {
          if (val <= 0) throw new Error('상용로그(log)의 인수는 0보다 커야 합니다');
          stack.push(Math.log10(val));
          break;
        }
        case 'abs': {
          stack.push(Math.abs(val));
          break;
        }
        default:
          throw new Error(`알 수 없는 함수: ${token.value}`);
      }
    }
  }

  if (stack.length !== 1) {
    throw new Error('수식이 올바르지 않습니다');
  }

  return stack[0];
}
