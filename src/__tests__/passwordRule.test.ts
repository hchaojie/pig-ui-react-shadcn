import { describe, expect, it } from 'vitest';
import { PasswordRule } from '@/stores/siteConfig';
import { evaluatePasswordStrength, validatePasswordByRule } from '@/utils/passwordRule';

describe('Password rules and strength scoring', () => {
  it('validates letterNumber, letterNumberSymbol and upperLowerNumberSymbol rules', () => {
    expect(validatePasswordByRule('abc123', PasswordRule.LetterNumber).valid).toBe(true);
    expect(validatePasswordByRule('123456', PasswordRule.LetterNumber).valid).toBe(false);

    expect(validatePasswordByRule('abc12345!', PasswordRule.LetterNumberSymbol).valid).toBe(true);
    expect(validatePasswordByRule('abc12345', PasswordRule.LetterNumberSymbol).valid).toBe(false);

    expect(validatePasswordByRule('Abc12345!', PasswordRule.UpperLowerNumberSymbol).valid).toBe(true);
    expect(validatePasswordByRule('abc12345!', PasswordRule.UpperLowerNumberSymbol).valid).toBe(false);
  });

  it('scores password strength from 0 to 4', () => {
    expect(evaluatePasswordStrength('')).toBe(0);
    expect(evaluatePasswordStrength('abcdef')).toBe(1);
    expect(evaluatePasswordStrength('Abcdef12!')).toBe(4);
  });
});
