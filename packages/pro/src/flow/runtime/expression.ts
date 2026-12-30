import type { FlowRuntimeIssue } from "./types";

/** 表达式语法错误。 */
export class FlowExpressionError extends Error {
  readonly position: number;

  constructor(message: string, position: number) {
    super(`${message}（位置 ${position}）`);
    this.name = "FlowExpressionError";
    this.position = position;
  }
}

type TokenType = "number" | "string" | "ident" | "op" | "eof";

interface Token {
  type: TokenType;
  value: string;
  pos: number;
}

const OPERATORS = [
  "!==",
  "===",
  "!=",
  "==",
  ">=",
  "<=",
  "&&",
  "||",
  ">",
  "<",
  "!",
  "(",
  ")",
  "-",
] as const;

const KEYWORDS = new Set(["true", "false", "null", "undefined"]);

function isDigit(char: string): boolean {
  return char >= "0" && char <= "9";
}

function isIdentStart(char: string): boolean {
  return /[A-Za-z_$]/.test(char);
}

function isIdentPart(char: string): boolean {
  return /[A-Za-z0-9_$]/.test(char);
}

function tokenize(input: string): Token[] {
  const tokens: Token[] = [];
  let index = 0;
  while (index < input.length) {
    const char = input[index]!;
    if (/\s/.test(char)) {
      index += 1;
      continue;
    }
    if (isDigit(char)) {
      const start = index;
      while (index < input.length && /[0-9.]/.test(input[index]!)) index += 1;
      tokens.push({ type: "number", value: input.slice(start, index), pos: start });
      continue;
    }
    if (char === '"' || char === "'") {
      const quote = char;
      const start = index;
      index += 1;
      let value = "";
      let closed = false;
      while (index < input.length) {
        const current = input[index]!;
        if (current === "\\") {
          const escaped = input[index + 1];
          if (escaped === undefined) break;
          value +=
            escaped === "n" ? "\n" : escaped === "t" ? "\t" : escaped === "r" ? "\r" : escaped;
          index += 2;
          continue;
        }
        if (current === quote) {
          closed = true;
          index += 1;
          break;
        }
        value += current;
        index += 1;
      }
      if (!closed) throw new FlowExpressionError("字符串未闭合", start);
      tokens.push({ type: "string", value, pos: start });
      continue;
    }
    if (isIdentStart(char)) {
      const start = index;
      while (index < input.length && isIdentPart(input[index]!)) index += 1;
      while (
        input[index] === "." &&
        input[index + 1] !== undefined &&
        isIdentStart(input[index + 1]!)
      ) {
        index += 1;
        while (index < input.length && isIdentPart(input[index]!)) index += 1;
      }
      tokens.push({ type: "ident", value: input.slice(start, index), pos: start });
      continue;
    }
    const operator = OPERATORS.find((op) => input.startsWith(op, index));
    if (operator) {
      tokens.push({ type: "op", value: operator, pos: index });
      index += operator.length;
      continue;
    }
    throw new FlowExpressionError(`无法识别的字符 "${char}"`, index);
  }
  tokens.push({ type: "eof", value: "", pos: input.length });
  return tokens;
}

function primitiveString(value: unknown): string | null {
  if (typeof value === "string") return value;
  if (typeof value === "number" || typeof value === "boolean" || typeof value === "bigint") {
    return String(value);
  }
  return null;
}

function looseEqual(left: unknown, right: unknown): boolean {
  if (left === right) return true;
  if (left === null || left === undefined || right === null || right === undefined) return false;
  if (typeof left === "object" || typeof right === "object") {
    try {
      return JSON.stringify(left) === JSON.stringify(right);
    } catch {
      return false;
    }
  }
  const leftText = primitiveString(left);
  const rightText = primitiveString(right);
  return leftText !== null && rightText !== null && leftText === rightText;
}

function toNumber(value: unknown): number {
  if (typeof value === "number") return value;
  if (typeof value === "boolean") return value ? 1 : 0;
  if (typeof value === "string" && value.trim() !== "") return Number(value);
  return Number.NaN;
}

function compare(left: unknown, right: unknown, op: string): boolean {
  if (op === "==") return looseEqual(left, right);
  if (op === "!=") return !looseEqual(left, right);
  if (typeof left === "string" && typeof right === "string") {
    const leftNumber = toNumber(left);
    const rightNumber = toNumber(right);
    if (Number.isNaN(leftNumber) || Number.isNaN(rightNumber)) {
      return op === "<"
        ? left < right
        : op === "<="
          ? left <= right
          : op === ">"
            ? left > right
            : left >= right;
    }
  }
  const a = toNumber(left);
  const b = toNumber(right);
  if (Number.isNaN(a) || Number.isNaN(b)) return false;
  switch (op) {
    case "<":
      return a < b;
    case "<=":
      return a <= b;
    case ">":
      return a > b;
    case ">=":
      return a >= b;
    default:
      return false;
  }
}

function readPath(path: string, variables: Record<string, unknown>): unknown {
  if (KEYWORDS.has(path)) {
    if (path === "true") return true;
    if (path === "false") return false;
    if (path === "null") return null;
    return undefined;
  }
  let current: unknown = variables;
  for (const segment of path.split(".")) {
    if (current === null || current === undefined || typeof current !== "object") return undefined;
    current = (current as Record<string, unknown>)[segment];
  }
  return current;
}

class Parser {
  private readonly tokens: Token[];
  private readonly variables: Record<string, unknown>;
  private index = 0;

  constructor(tokens: Token[], variables: Record<string, unknown>) {
    this.tokens = tokens;
    this.variables = variables;
  }

  parse(): unknown {
    const value = this.parseOr();
    if (this.peek().type !== "eof") {
      throw new FlowExpressionError(`多余的符号 "${this.peek().value}"`, this.peek().pos);
    }
    return value;
  }

  private peek(): Token {
    return this.tokens[this.index]!;
  }

  private next(): Token {
    return this.tokens[this.index++]!;
  }

  private matchOp(...values: string[]): boolean {
    const token = this.peek();
    if (token.type === "op" && values.includes(token.value)) {
      this.index += 1;
      return true;
    }
    return false;
  }

  private parseOr(): unknown {
    let value = this.parseAnd();
    while (this.matchOp("||")) {
      const right = this.parseAnd();
      value = Boolean(value) || Boolean(right);
    }
    return value;
  }

  private parseAnd(): unknown {
    let value = this.parseEquality();
    while (this.matchOp("&&")) {
      const right = this.parseEquality();
      value = Boolean(value) && Boolean(right);
    }
    return value;
  }

  private parseEquality(): unknown {
    let value = this.parseRelational();
    while (this.peek().type === "op" && ["==", "!=", "===", "!=="].includes(this.peek().value)) {
      const op = this.next().value;
      const right = this.parseRelational();
      value =
        op === "===" ? value === right : op === "!==" ? value !== right : compare(value, right, op);
    }
    return value;
  }

  private parseRelational(): unknown {
    let value = this.parseUnary();
    while (this.peek().type === "op" && ["<", "<=", ">", ">="].includes(this.peek().value)) {
      const op = this.next().value;
      const right = this.parseUnary();
      value = compare(value, right, op);
    }
    return value;
  }

  private parseUnary(): unknown {
    if (this.matchOp("!")) return !this.parseUnary();
    if (this.matchOp("-")) return -toNumber(this.parseUnary());
    return this.parsePrimary();
  }

  private parsePrimary(): unknown {
    const token = this.next();
    if (token.type === "number") return Number(token.value);
    if (token.type === "string") return token.value;
    if (token.type === "ident") return readPath(token.value, this.variables);
    if (token.type === "op" && token.value === "(") {
      const value = this.parseOr();
      if (!this.matchOp(")")) throw new FlowExpressionError("缺少右括号", token.pos);
      return value;
    }
    throw new FlowExpressionError(
      token.type === "eof" ? "表达式意外结束" : `意外的符号 "${token.value}"`,
      token.pos,
    );
  }
}

/** 求值表达式并返回原始值（用于处理人表达式等非布尔场景）；空表达式返回 true。 */
export function evaluateFlowExpressionValue(
  expression: string,
  variables: Record<string, unknown> = {},
): unknown {
  const trimmed = expression.trim();
  if (trimmed === "") return true;
  return new Parser(tokenize(trimmed), variables).parse();
}

/** 安全求值原始值：语法错误时返回问题描述。 */
export function tryEvaluateFlowExpressionValue(
  expression: string,
  variables: Record<string, unknown> = {},
): { ok: true; value: unknown } | { ok: false; issue: FlowRuntimeIssue } {
  try {
    return { ok: true, value: evaluateFlowExpressionValue(expression, variables) };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      ok: false,
      issue: { code: "expression-error", message: `条件表达式无法解析：${message}` },
    };
  }
}

/** 求值布尔表达式；空表达式视为 true。语法错误时抛出 FlowExpressionError。 */
export function evaluateFlowExpression(
  expression: string,
  variables: Record<string, unknown> = {},
): boolean {
  const trimmed = expression.trim();
  if (trimmed === "") return true;
  return Boolean(new Parser(tokenize(trimmed), variables).parse());
}

/** 安全求值：语法错误时返回 false 并附带问题描述。 */
export function tryEvaluateFlowExpression(
  expression: string,
  variables: Record<string, unknown> = {},
): { ok: true; value: boolean } | { ok: false; issue: FlowRuntimeIssue } {
  try {
    return { ok: true, value: evaluateFlowExpression(expression, variables) };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      ok: false,
      issue: { code: "expression-error", message: `条件表达式无法解析：${message}` },
    };
  }
}
