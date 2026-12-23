import { PasswordRule } from '@/stores/siteConfig';

export interface PasswordValidationResult {
  valid: boolean;
  score: number;
  message: string;
}

const RULE_PATTERNS: Record<string, { regex: RegExp; message: string }> = {
  [PasswordRule.LetterNumber]: {
    regex: /^(?=.*[A-Za-z])(?=.*\d).{6,20}$/,
    message: '密码需为 6~20 位，且同时包含字母和数字',
  },
  [PasswordRule.LetterNumberSymbol]: {
    regex: /^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,20}$/,
    message: '密码需为 8~20 位，且同时包含字母、数字和特殊符号',
  },
  [PasswordRule.UpperLowerNumberSymbol]: {
    regex: /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,20}$/,
    message: '密码需为 8~20 位，且同时包含大小写字母、数字和特殊符号',
  },
};

export function evaluatePasswordStrength(password: string): number {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 6) score += 1;
  if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score += 1;
  if (/\d/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password) && password.length >= 8) score += 1;
  return Math.min(4, score);
}

export function validatePasswordByRule(
  password: string,
  rule: string = PasswordRule.LetterNumber
): PasswordValidationResult {
  const entry = RULE_PATTERNS[rule] ?? RULE_PATTERNS[PasswordRule.LetterNumber];
  const valid = entry.regex.test(password);
  return {
    valid,
    score: evaluatePasswordStrength(password),
    message: valid ? '' : entry.message,
  };
}
