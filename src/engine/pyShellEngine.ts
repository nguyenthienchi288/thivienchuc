import { PYTHON_KEYWORDS } from './identifierValidator';

export interface PyBuiltin {
  t: 'builtin';
  name: string;
  fn: (args: PyValue[], outLines: string[]) => PyValue;
}

export type PyValue =
  | { t: 'int'; v: number }
  | { t: 'float'; v: number }
  | { t: 'str'; v: string }
  | { t: 'bool'; v: boolean }
  | { t: 'NoneType'; v: null }
  | { t: 'type'; v: string }
  | { t: 'tuple'; v: PyValue[] }
  | { t: 'list'; v: PyValue[] }
  | PyBuiltin;

export interface PySession {
  env: Record<string, PyValue>;
}

export interface PyRunResult {
  outputs: string[];
  error: string | null;
  env: Record<string, PyValue>;
}

type Token =
  | { type: 'INT'; value: number }
  | { type: 'FLOAT'; value: number }
  | { type: 'STR'; value: string }
  | { type: 'IDENT'; value: string }
  | { type: 'OP'; value: string };

class PyError extends Error {
  public readonly pyType: string;
  constructor(type: string, message: string) {
    super(message);
    this.pyType = type;
    this.name = type;
  }
}

function makeInt(n: number): PyValue { return { t: 'int', v: Math.trunc(n) }; }
function makeFloat(n: number): PyValue { return { t: 'float', v: Number(n) }; }
function makeStr(s: string): PyValue { return { t: 'str', v: String(s) }; }
function makeBool(b: boolean): PyValue { return { t: 'bool', v: Boolean(b) }; }
function makeNone(): PyValue { return { t: 'NoneType', v: null }; }
function makeType(typeName: string): PyValue { return { t: 'type', v: typeName }; }
function makeTuple(items: PyValue[]): PyValue { return { t: 'tuple', v: items }; }
function makeList(items: PyValue[]): PyValue { return { t: 'list', v: items }; }

function isNumber(val: PyValue): boolean {
  return val.t === 'int' || val.t === 'float' || val.t === 'bool';
}

function numVal(val: PyValue): number {
  if (val.t === 'bool') return val.v ? 1 : 0;
  if (val.t === 'int' || val.t === 'float') return val.v;
  return 0;
}

function isFloat(val: PyValue): boolean {
  return val.t === 'float';
}

function pyTruthy(val: PyValue): boolean {
  if (val.t === 'bool') return val.v;
  if (val.t === 'NoneType') return false;
  if (val.t === 'int' || val.t === 'float') return val.v !== 0;
  if (val.t === 'str') return val.v.length > 0;
  if (val.t === 'tuple' || val.t === 'list') return val.v.length > 0;
  return true;
}

export function pyRepr(val: PyValue | null | undefined): string {
  if (!val) return 'None';
  switch (val.t) {
    case 'int':
      return String(val.v);
    case 'float': {
      if (!Number.isFinite(val.v)) return val.v > 0 ? 'inf' : (val.v < 0 ? '-inf' : 'nan');
      let s = String(val.v);
      if (s.indexOf('.') === -1 && s.indexOf('e') === -1 && s.indexOf('E') === -1) s += '.0';
      return s;
    }
    case 'str':
      if (val.v.indexOf("'") === -1) return `'${val.v}'`;
      return `"${val.v.replace(/"/g, '\\"')}"`;
    case 'bool':
      return val.v ? 'True' : 'False';
    case 'NoneType':
      return 'None';
    case 'type':
      return `<class '${val.v}'>`;
    case 'tuple':
      if (val.v.length === 1) return `(${pyRepr(val.v[0])},)`;
      return `(${val.v.map(pyRepr).join(', ')})`;
    case 'list':
      return `[${val.v.map(pyRepr).join(', ')}]`;
    case 'builtin':
      return `<built-in function ${val.name}>`;
  }
}

export function pyStr(val: PyValue | null | undefined): string {
  if (val && val.t === 'str') return val.v;
  return pyRepr(val);
}

function applyPow(a: PyValue, b: PyValue): PyValue {
  if (!isNumber(a) || !isNumber(b)) {
    throw new PyError('TypeError', `unsupported operand type(s) for ** or pow(): '${a.t}' and '${b.t}'`);
  }
  const av = numVal(a);
  const bv = numVal(b);
  const res = Math.pow(av, bv);
  if (isFloat(a) || isFloat(b) || bv < 0) return makeFloat(res);
  return makeInt(res);
}

const BUILTINS: Record<string, PyBuiltin> = {
  print: {
    t: 'builtin',
    name: 'print',
    fn: (args, outLines) => {
      outLines.push(args.map(pyStr).join(' '));
      return makeNone();
    }
  },
  type: {
    t: 'builtin',
    name: 'type',
    fn: (args) => {
      if (args.length !== 1) throw new PyError('TypeError', 'type() takes 1 positional argument');
      return makeType(args[0].t);
    }
  },
  int: {
    t: 'builtin',
    name: 'int',
    fn: (args) => {
      if (args.length === 0) return makeInt(0);
      const x = args[0];
      if (isNumber(x)) return makeInt(Math.trunc(numVal(x)));
      if (x.t === 'str') {
        const parsed = Number(x.v.trim());
        if (!x.v.trim() || !Number.isInteger(parsed)) {
          throw new PyError('ValueError', `invalid literal for int() with base 10: ${pyRepr(x)}`);
        }
        return makeInt(parsed);
      }
      throw new PyError('TypeError', `int() argument must be a string or a number, not '${x.t}'`);
    }
  },
  float: {
    t: 'builtin',
    name: 'float',
    fn: (args) => {
      if (args.length === 0) return makeFloat(0.0);
      const x = args[0];
      if (isNumber(x)) return makeFloat(numVal(x));
      if (x.t === 'str') {
        const parsed = Number(x.v.trim());
        if (!x.v.trim() || Number.isNaN(parsed)) {
          throw new PyError('ValueError', `could not convert string to float: ${pyRepr(x)}`);
        }
        return makeFloat(parsed);
      }
      throw new PyError('TypeError', `float() argument must be a string or a number, not '${x.t}'`);
    }
  },
  str: {
    t: 'builtin',
    name: 'str',
    fn: (args) => (args.length === 0 ? makeStr('') : makeStr(pyStr(args[0])))
  },
  bool: {
    t: 'builtin',
    name: 'bool',
    fn: (args) => (args.length === 0 ? makeBool(false) : makeBool(pyTruthy(args[0])))
  },
  abs: {
    t: 'builtin',
    name: 'abs',
    fn: (args) => {
      if (args.length !== 1) throw new PyError('TypeError', 'abs() takes exactly one argument');
      const x = args[0];
      if (!isNumber(x)) throw new PyError('TypeError', `bad operand type for abs(): '${x.t}'`);
      return isFloat(x) ? makeFloat(Math.abs(numVal(x))) : makeInt(Math.abs(numVal(x)));
    }
  },
  round: {
    t: 'builtin',
    name: 'round',
    fn: (args) => {
      if (args.length < 1 || args.length > 2) throw new PyError('TypeError', 'round() takes 1 or 2 arguments');
      const x = args[0];
      if (!isNumber(x)) throw new PyError('TypeError', `type ${x.t} doesn't define __round__ method`);
      if (args.length === 1) return makeInt(Math.round(numVal(x)));
      const d = numVal(args[1]);
      const p = Math.pow(10, d);
      return makeFloat(Math.round(numVal(x) * p) / p);
    }
  },
  len: {
    t: 'builtin',
    name: 'len',
    fn: (args) => {
      if (args.length !== 1) throw new PyError('TypeError', 'len() takes exactly one argument');
      const x = args[0];
      if (x.t === 'str' || x.t === 'tuple' || x.t === 'list') return makeInt(x.v.length);
      throw new PyError('TypeError', `object of type '${x.t}' has no len()`);
    }
  },
  pow: {
    t: 'builtin',
    name: 'pow',
    fn: (args) => {
      if (args.length !== 2) throw new PyError('TypeError', 'pow() requires 2 arguments');
      return applyPow(args[0], args[1]);
    }
  },
  min: {
    t: 'builtin',
    name: 'min',
    fn: (args) => {
      if (args.length === 0) throw new PyError('TypeError', 'min expected at least 1 argument');
      let best = args[0];
      for (let i = 1; i < args.length; i++) {
        if (numVal(args[i]) < numVal(best)) best = args[i];
      }
      return best;
    }
  },
  max: {
    t: 'builtin',
    name: 'max',
    fn: (args) => {
      if (args.length === 0) throw new PyError('TypeError', 'max expected at least 1 argument');
      let best = args[0];
      for (let i = 1; i < args.length; i++) {
        if (numVal(args[i]) > numVal(best)) best = args[i];
      }
      return best;
    }
  }
};

function stripComment(line: string): string {
  let inQuote: string | null = null;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (inQuote) {
      if (ch === '\\') { i++; continue; }
      if (ch === inQuote) inQuote = null;
    } else {
      if (ch === "'" || ch === '"') inQuote = ch;
      else if (ch === '#') return line.slice(0, i);
    }
  }
  return line;
}

function splitStatements(code: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuote: string | null = null;
  let depth = 0;
  for (let i = 0; i < code.length; i++) {
    const ch = code[i];
    if (inQuote) {
      cur += ch;
      if (ch === '\\' && i + 1 < code.length) { cur += code[++i]; continue; }
      if (ch === inQuote) inQuote = null;
    } else {
      if (ch === "'" || ch === '"') { inQuote = ch; cur += ch; }
      else if (ch === '(' || ch === '[') { depth++; cur += ch; }
      else if (ch === ')' || ch === ']') { depth = Math.max(0, depth - 1); cur += ch; }
      else if (ch === ';' && depth === 0) {
        if (cur.trim()) out.push(cur.trim());
        cur = '';
      } else {
        cur += ch;
      }
    }
  }
  if (inQuote) throw new PyError('SyntaxError', 'unterminated string literal');
  if (cur.trim()) out.push(cur.trim());
  return out;
}

function tokenize(src: string): Token[] {
  const tokens: Token[] = [];
  let i = 0;
  const len = src.length;
  while (i < len) {
    const ch = src[i];
    if (/\s/.test(ch)) { i++; continue; }

    if (ch === '"' || ch === "'") {
      const quote = ch;
      i++;
      let str = '';
      let closed = false;
      while (i < len) {
        const c = src[i];
        if (c === '\\' && i + 1 < len) {
          const nxt = src[++i];
          if (nxt === 'n') str += '\n';
          else if (nxt === 't') str += '\t';
          else str += nxt;
          i++;
        } else if (c === quote) {
          closed = true;
          i++;
          break;
        } else {
          str += c;
          i++;
        }
      }
      if (!closed) throw new PyError('SyntaxError', 'unterminated string literal');
      tokens.push({ type: 'STR', value: str });
      continue;
    }

    if (/[0-9]/.test(ch) || (ch === '.' && i + 1 < len && /[0-9]/.test(src[i + 1]))) {
      const start = i;
      let isFlt = false;
      while (i < len && /[0-9]/.test(src[i])) i++;
      if (i < len && src[i] === '.') {
        isFlt = true;
        i++;
        while (i < len && /[0-9]/.test(src[i])) i++;
      }
      if (i < len && (src[i] === 'e' || src[i] === 'E')) {
        isFlt = true;
        i++;
        if (i < len && (src[i] === '+' || src[i] === '-')) i++;
        if (i >= len || !/[0-9]/.test(src[i])) throw new PyError('SyntaxError', 'invalid decimal literal');
        while (i < len && /[0-9]/.test(src[i])) i++;
      }
      if (i < len && /[A-Za-z_]/.test(src[i])) {
        throw new PyError('SyntaxError', 'invalid decimal literal');
      }
      const rawNum = src.slice(start, i);
      tokens.push({ type: isFlt ? 'FLOAT' : 'INT', value: Number(rawNum) });
      continue;
    }

    if (/[A-Za-z_]/.test(ch)) {
      const start = i;
      while (i < len && /[A-Za-z0-9_]/.test(src[i])) i++;
      tokens.push({ type: 'IDENT', value: src.slice(start, i) });
      continue;
    }

    const three = src.slice(i, i + 3);
    if (three === '**=' || three === '//=') {
      tokens.push({ type: 'OP', value: three });
      i += 3;
      continue;
    }

    const two = src.slice(i, i + 2);
    if (['**', '//', '==', '!=', '<=', '>=', '+=', '-=', '*=', '/=', '%='].includes(two)) {
      tokens.push({ type: 'OP', value: two });
      i += 2;
      continue;
    }

    if ('+-*/%=<>()[],'.includes(ch)) {
      tokens.push({ type: 'OP', value: ch });
      i++;
      continue;
    }

    throw new PyError('SyntaxError', `invalid syntax near '${ch}'`);
  }
  return tokens;
}

function applyBinOp(op: string, a: PyValue, b: PyValue): PyValue {
  if (op === '+') {
    if (a.t === 'str' && b.t === 'str') return makeStr(a.v + b.v);
    if (a.t === 'str' || b.t === 'str') {
      throw new PyError(
        'TypeError',
        a.t === 'str'
          ? `can only concatenate str (not "${b.t}") to str`
          : `unsupported operand type(s) for +: '${a.t}' and '${b.t}'`
      );
    }
    if (!isNumber(a) || !isNumber(b)) {
      throw new PyError('TypeError', `unsupported operand type(s) for +: '${a.t}' and '${b.t}'`);
    }
    const r = numVal(a) + numVal(b);
    return (isFloat(a) || isFloat(b)) ? makeFloat(r) : makeInt(r);
  }
  if (op === '-') {
    if (!isNumber(a) || !isNumber(b)) {
      throw new PyError('TypeError', `unsupported operand type(s) for -: '${a.t}' and '${b.t}'`);
    }
    const r = numVal(a) - numVal(b);
    return (isFloat(a) || isFloat(b)) ? makeFloat(r) : makeInt(r);
  }
  if (op === '*') {
    if (a.t === 'str' && (b.t === 'int' || b.t === 'bool')) {
      const n = numVal(b);
      if (n <= 0) return makeStr('');
      if (a.v.length * n > 50000) throw new PyError('OverflowError', 'repeated string too long');
      return makeStr(a.v.repeat(n));
    }
    if ((a.t === 'int' || a.t === 'bool') && b.t === 'str') {
      const n = numVal(a);
      if (n <= 0) return makeStr('');
      if (b.v.length * n > 50000) throw new PyError('OverflowError', 'repeated string too long');
      return makeStr(b.v.repeat(n));
    }
    if (!isNumber(a) || !isNumber(b)) {
      throw new PyError('TypeError', `can't multiply sequence by non-int of type '${a.t === 'str' ? b.t : a.t}'`);
    }
    const r = numVal(a) * numVal(b);
    return (isFloat(a) || isFloat(b)) ? makeFloat(r) : makeInt(r);
  }
  if (op === '/') {
    if (!isNumber(a) || !isNumber(b)) {
      throw new PyError('TypeError', `unsupported operand type(s) for /: '${a.t}' and '${b.t}'`);
    }
    const bv = numVal(b);
    if (bv === 0) throw new PyError('ZeroDivisionError', 'division by zero');
    return makeFloat(numVal(a) / bv);
  }
  if (op === '//') {
    if (!isNumber(a) || !isNumber(b)) {
      throw new PyError('TypeError', `unsupported operand type(s) for //: '${a.t}' and '${b.t}'`);
    }
    const bv = numVal(b);
    if (bv === 0) throw new PyError('ZeroDivisionError', 'integer division or modulo by zero');
    const r = Math.floor(numVal(a) / bv);
    return (isFloat(a) || isFloat(b)) ? makeFloat(r) : makeInt(r);
  }
  if (op === '%') {
    if (!isNumber(a) || !isNumber(b)) {
      throw new PyError('TypeError', `unsupported operand type(s) for %: '${a.t}' and '${b.t}'`);
    }
    const av = numVal(a);
    const bv = numVal(b);
    if (bv === 0) throw new PyError('ZeroDivisionError', 'integer division or modulo by zero');
    const r = av - Math.floor(av / bv) * bv;
    return (isFloat(a) || isFloat(b)) ? makeFloat(r) : makeInt(r);
  }
  if (op === '**') return applyPow(a, b);
  throw new PyError('SyntaxError', `unknown operator ${op}`);
}

function parseExpression(tokens: Token[], env: Record<string, PyValue>, outLines: string[]): PyValue {
  let pos = 0;

  function peek(offset = 0): Token | null {
    return tokens[pos + offset] ?? null;
  }
  function matchOp(op: string): boolean {
    const tk = peek();
    if (tk && tk.type === 'OP' && tk.value === op) { pos++; return true; }
    return false;
  }
  function matchIdent(kw: string): boolean {
    const tk = peek();
    if (tk && tk.type === 'IDENT' && tk.value === kw) { pos++; return true; }
    return false;
  }

  function parseTupleExpr(): PyValue {
    const first = parseOr();
    if (!matchOp(',')) return first;
    const items: PyValue[] = [first];
    while (peek() && !(peek()!.type === 'OP' && (peek()!.value === ')' || peek()!.value === ']'))) {
      items.push(parseOr());
      if (!matchOp(',')) break;
    }
    return makeTuple(items);
  }

  function parseOr(): PyValue {
    let left = parseAnd();
    while (matchIdent('or')) {
      const right = parseAnd();
      left = pyTruthy(left) ? left : right;
    }
    return left;
  }

  function parseAnd(): PyValue {
    let left = parseNot();
    while (matchIdent('and')) {
      const right = parseNot();
      left = !pyTruthy(left) ? left : right;
    }
    return left;
  }

  function parseNot(): PyValue {
    if (matchIdent('not')) return makeBool(!pyTruthy(parseNot()));
    return parseCompare();
  }

  function pyEquals(a: PyValue, b: PyValue): boolean {
    if (isNumber(a) && isNumber(b)) return numVal(a) === numVal(b);
    if (a.t !== b.t) return false;
    if (a.t === 'builtin' && b.t === 'builtin') return a.name === b.name;
    if (a.t === 'NoneType' && b.t === 'NoneType') return true;
    if (a.t === 'str' && b.t === 'str') return a.v === b.v;
    return a === b;
  }

  function parseCompare(): PyValue {
    let left = parseAdd();
    const cmpOps = ['==', '!=', '<', '<=', '>', '>='];
    while (peek() && peek()!.type === 'OP' && cmpOps.includes(String(peek()!.value))) {
      const op = String(peek()!.value);
      pos++;
      const right = parseAdd();
      let res = false;
      if (op === '==') {
        res = pyEquals(left, right);
      } else if (op === '!=') {
        res = !pyEquals(left, right);
      } else {
        if (!isNumber(left) || !isNumber(right)) {
          throw new PyError('TypeError', `'${op}' not supported between instances of '${left.t}' and '${right.t}'`);
        }
        const a = numVal(left);
        const b = numVal(right);
        if (op === '<') res = a < b;
        else if (op === '<=') res = a <= b;
        else if (op === '>') res = a > b;
        else if (op === '>=') res = a >= b;
      }
      left = makeBool(res);
    }
    return left;
  }

  function parseAdd(): PyValue {
    let left = parseMul();
    while (peek() && peek()!.type === 'OP' && (peek()!.value === '+' || peek()!.value === '-')) {
      const op = String(peek()!.value);
      pos++;
      const right = parseMul();
      left = applyBinOp(op, left, right);
    }
    return left;
  }

  function parseMul(): PyValue {
    let left = parseUnary();
    while (peek() && peek()!.type === 'OP' && ['*', '/', '//', '%'].includes(String(peek()!.value))) {
      const op = String(peek()!.value);
      pos++;
      const right = parseUnary();
      left = applyBinOp(op, left, right);
    }
    return left;
  }

  function parseUnary(): PyValue {
    if (matchOp('+')) {
      const v = parseUnary();
      if (!isNumber(v)) throw new PyError('TypeError', `bad operand type for unary +: '${v.t}'`);
      return v;
    }
    if (matchOp('-')) {
      const v = parseUnary();
      if (!isNumber(v)) throw new PyError('TypeError', `bad operand type for unary -: '${v.t}'`);
      return isFloat(v) ? makeFloat(-numVal(v)) : makeInt(-numVal(v));
    }
    return parsePower();
  }

  function parsePower(): PyValue {
    const base = parsePostfix();
    if (matchOp('**')) {
      const exp = parseUnary();
      return applyPow(base, exp);
    }
    return base;
  }

  function parsePostfix(): PyValue {
    let val = parsePrimary();
    while (matchOp('(')) {
      const args: PyValue[] = [];
      if (!matchOp(')')) {
        while (true) {
          args.push(parseOr());
          if (matchOp(',')) {
            if (matchOp(')')) break;
            continue;
          }
          if (!matchOp(')')) throw new PyError('SyntaxError', "expected ')'");
          break;
        }
      }
      if (val.t === 'builtin') {
        val = val.fn(args, outLines);
      } else {
        throw new PyError('TypeError', `'${val.t}' object is not callable`);
      }
    }
    return val;
  }

  function parsePrimary(): PyValue {
    const tk = peek();
    if (!tk) throw new PyError('SyntaxError', 'unexpected EOF while parsing');
    if (tk.type === 'INT') { pos++; return makeInt(tk.value); }
    if (tk.type === 'FLOAT') { pos++; return makeFloat(tk.value); }
    if (tk.type === 'STR') { pos++; return makeStr(tk.value); }
    if (tk.type === 'IDENT') {
      pos++;
      const name = tk.value;
      if (name === 'True') return makeBool(true);
      if (name === 'False') return makeBool(false);
      if (name === 'None') return makeNone();
      if (Object.prototype.hasOwnProperty.call(env, name)) return env[name];
      if (Object.prototype.hasOwnProperty.call(BUILTINS, name)) return BUILTINS[name];
      throw new PyError('NameError', `name '${name}' is not defined`);
    }
    if (matchOp('(')) {
      if (matchOp(')')) return makeTuple([]);
      const inner = parseTupleExpr();
      if (!matchOp(')')) throw new PyError('SyntaxError', "'(' was never closed");
      return inner;
    }
    if (matchOp('[')) {
      const items: PyValue[] = [];
      if (!matchOp(']')) {
        while (true) {
          items.push(parseOr());
          if (matchOp(',')) {
            if (matchOp(']')) break;
            continue;
          }
          if (!matchOp(']')) throw new PyError('SyntaxError', "'[' was never closed");
          break;
        }
      }
      return makeList(items);
    }
    throw new PyError('SyntaxError', `invalid syntax near '${tk.value}'`);
  }

  const result = parseTupleExpr();
  if (pos < tokens.length) {
    throw new PyError('SyntaxError', `invalid syntax near '${tokens[pos].value}'`);
  }
  return result;
}

function findTopLevelAssignments(tokens: Token[]): number[] {
  const eqIndices: number[] = [];
  let depth = 0;
  for (let i = 0; i < tokens.length; i++) {
    const tk = tokens[i];
    if (tk.type === 'OP' && (tk.value === '(' || tk.value === '[')) depth++;
    else if (tk.type === 'OP' && (tk.value === ')' || tk.value === ']')) depth = Math.max(0, depth - 1);
    else if (depth === 0 && tk.type === 'OP' && tk.value === '=') eqIndices.push(i);
  }
  return eqIndices;
}

function findTopLevelAugAssign(tokens: Token[]): number {
  const augOps = ['+=', '-=', '*=', '/=', '//=', '%=', '**='];
  let depth = 0;
  for (let i = 0; i < tokens.length; i++) {
    const tk = tokens[i];
    if (tk.type === 'OP' && (tk.value === '(' || tk.value === '[')) depth++;
    else if (tk.type === 'OP' && (tk.value === ')' || tk.value === ']')) depth = Math.max(0, depth - 1);
    else if (depth === 0 && tk.type === 'OP' && augOps.includes(tk.value)) return i;
  }
  return -1;
}

function parseLhsTargets(targetTokens: Token[]): string[] {
  if (!targetTokens.length) throw new PyError('SyntaxError', 'invalid assignment target');
  const names: string[] = [];
  let expectIdent = true;
  for (let i = 0; i < targetTokens.length; i++) {
    const tk = targetTokens[i];
    if (expectIdent) {
      if (tk.type !== 'IDENT') throw new PyError('SyntaxError', 'cannot assign to literal');
      if (PYTHON_KEYWORDS.has(tk.value)) {
        throw new PyError('SyntaxError', `invalid syntax: cannot assign to keyword '${tk.value}'`);
      }
      names.push(tk.value);
      expectIdent = false;
    } else {
      if (tk.type === 'OP' && tk.value === ',') {
        expectIdent = true;
      } else {
        throw new PyError('SyntaxError', 'invalid assignment target');
      }
    }
  }
  if (!names.length) throw new PyError('SyntaxError', 'invalid assignment target');
  return names;
}

function execStatement(stmt: string, env: Record<string, PyValue>, outLines: string[]): string | null {
  const tokens = tokenize(stmt);
  if (!tokens.length) return null;

  const augIdx = findTopLevelAugAssign(tokens);
  if (augIdx !== -1) {
    const augTok = tokens[augIdx];
    const op = String(augTok.value).slice(0, -1);
    const lhsNames = parseLhsTargets(tokens.slice(0, augIdx));
    if (lhsNames.length !== 1) throw new PyError('SyntaxError', 'illegal expression for augmented assignment');
    const target = lhsNames[0];
    if (!Object.prototype.hasOwnProperty.call(env, target)) {
      throw new PyError('NameError', `name '${target}' is not defined`);
    }
    const rhsVal = parseExpression(tokens.slice(augIdx + 1), env, outLines);
    env[target] = applyBinOp(op, env[target], rhsVal);
    return null;
  }

  const eqIndices = findTopLevelAssignments(tokens);
  if (eqIndices.length > 0) {
    const rhsStart = eqIndices[eqIndices.length - 1] + 1;
    const rhsTokens = tokens.slice(rhsStart);
    if (!rhsTokens.length) throw new PyError('SyntaxError', 'invalid syntax');

    const targetGroups: string[][] = [];
    let prev = 0;
    for (let k = 0; k < eqIndices.length; k++) {
      targetGroups.push(parseLhsTargets(tokens.slice(prev, eqIndices[k])));
      prev = eqIndices[k] + 1;
    }

    const rhsVal = parseExpression(rhsTokens, env, outLines);

    for (let g = 0; g < targetGroups.length; g++) {
      const targets = targetGroups[g];
      if (targets.length === 1) {
        env[targets[0]] = rhsVal;
      } else {
        let seq: PyValue[];
        if (rhsVal.t === 'tuple' || rhsVal.t === 'list') seq = rhsVal.v;
        else if (rhsVal.t === 'str') seq = rhsVal.v.split('').map(makeStr);
        else throw new PyError('TypeError', `cannot unpack non-iterable '${rhsVal.t}' object`);

        if (seq.length < targets.length) {
          throw new PyError('ValueError', `not enough values to unpack (expected ${targets.length}, got ${seq.length})`);
        }
        if (seq.length > targets.length) {
          throw new PyError('ValueError', `too many values to unpack (expected ${targets.length})`);
        }
        for (let j = 0; j < targets.length; j++) {
          env[targets[j]] = seq[j];
        }
      }
    }
    return null;
  }

  const val = parseExpression(tokens, env, outLines);
  if (val.t === 'NoneType') return null;
  return pyRepr(val);
}

export function createSession(): PySession {
  return { env: Object.create(null) as Record<string, PyValue> };
}

export function runCode(session: PySession, rawCode: string): PyRunResult {
  const outputs: string[] = [];
  let error: string | null = null;
  try {
    const lines = String(rawCode || '').split(/\r?\n/);
    for (let l = 0; l < lines.length; l++) {
      const cleanLine = stripComment(lines[l]).trim();
      if (!cleanLine) continue;
      const stmts = splitStatements(cleanLine);
      for (let s = 0; s < stmts.length; s++) {
        const printBuf: string[] = [];
        const exprEcho = execStatement(stmts[s], session.env, printBuf);
        for (let p = 0; p < printBuf.length; p++) outputs.push(printBuf[p]);
        if (exprEcho !== null) outputs.push(exprEcho);
      }
    }
  } catch (e) {
    if (e instanceof PyError) {
      error = `${e.pyType}: ${e.message}`;
    } else {
      error = `RuntimeError: ${String(e)}`;
    }
  }
  return { outputs, error, env: session.env };
}

export const PyShellEngine = {
  createSession,
  runCode,
  pyRepr,
  pyStr
};
