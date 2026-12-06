export const PYTHON_KEYWORDS: ReadonlySet<string> = new Set([
  'False', 'None', 'True', 'and', 'as', 'assert', 'async', 'await',
  'break', 'class', 'continue', 'def', 'del', 'elif', 'else', 'except',
  'finally', 'for', 'from', 'global', 'if', 'import', 'in', 'is',
  'lambda', 'nonlocal', 'not', 'or', 'pass', 'raise', 'return',
  'try', 'while', 'with', 'yield'
]);

export const HOT_KEYWORDS: ReadonlySet<string> = new Set([
  'if', 'else', 'elif', 'while', 'for', 'return', 'global',
  'True', 'False', 'None', 'def', 'nonlocal', 'and', 'or', 'not',
  'in', 'import', 'class', 'break', 'continue'
]);

export type IdentifierRule = 'empty' | 'keyword' | 'digit-start' | 'invalid-char' | 'ok';

export interface IdentifierValidationResult {
  valid: boolean;
  name: string;
  rule: IdentifierRule;
  reason: string;
}

export function validateIdentifier(rawName: string | null | undefined): IdentifierValidationResult {
  const name = String(rawName == null ? '' : rawName).trim();
  if (!name) {
    return { valid: false, name: '', rule: 'empty', reason: 'Chưa nhập tên biến.' };
  }
  if (PYTHON_KEYWORDS.has(name)) {
    return {
      valid: false,
      name,
      rule: 'keyword',
      reason: `"${name}" là TỪ KHÓA (Keyword) đặc biệt của Python nên không được dùng làm tên biến.`
    };
  }
  if (/^[0-9]/.test(name)) {
    return {
      valid: false,
      name,
      rule: 'digit-start',
      reason: `Vi phạm Quy tắc 2: Tên biến KHÔNG được bắt đầu bằng chữ số (${name[0]}).`
    };
  }
  if (!/^[A-Za-z0-9_]+$/.test(name)) {
    const hasSpace = /\s/.test(name);
    return {
      valid: false,
      name,
      rule: 'invalid-char',
      reason: hasSpace
        ? 'Vi phạm Quy tắc 1: Tên biến KHÔNG được chứa khoảng trắng (dấu cách).'
        : 'Vi phạm Quy tắc 1: Chỉ được dùng chữ cái tiếng Anh (A-Z, a-z), chữ số (0-9) và dấu gạch dưới "_".'
    };
  }

  let caseNote = '';
  for (const kw of PYTHON_KEYWORDS) {
    if (kw.toLowerCase() === name.toLowerCase() && kw !== name) {
      caseNote = ` (Quy tắc 3: Phân biệt HOA/thường nên "${name}" khác từ khóa "${kw}")`;
      break;
    }
  }
  return {
    valid: true,
    name,
    rule: 'ok',
    reason: `"${name}" hợp lệ! Thỏa mãn cả 3 quy tắc đặt tên và không trùng từ khóa.${caseNote}`
  };
}
