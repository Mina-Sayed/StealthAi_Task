import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';

@Injectable()
export class HashService {
  private readonly saltRounds = 12;

  /**
   * Hash password
   * @param password Plain text password
   * @returns Hashed password
   */
  async hashPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, this.saltRounds);
  }

  /**
   * Compare password with hash
   * @param password Plain text password
   * @param hashedPassword Hashed password
   * @returns true if password matches
   */
  async comparePassword(password: string, hashedPassword: string): Promise<boolean> {
    return await bcrypt.compare(password, hashedPassword);
  }

  /**
   * Generate secure random password
   * @param length Password length (default: 12)
   * @returns Random password
   */
  generateRandomPassword(length = 12): string {
    const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*';
    let password = '';
    
    for (let i = 0; i < length; i++) {
      password += charset.charAt(Math.floor(Math.random() * charset.length));
    }
    
    return password;
  }

  /**
   * Validate password strength
   * @param password Password to validate
   * @returns Validation result with suggestions
   */
  validatePasswordStrength(password: string): {
    isStrong: boolean;
    score: number;
    suggestions: string[];
  } {
    const suggestions: string[] = [];
    let score = 0;

    // Password length
    if (password.length >= 8) score += 1;
    else suggestions.push('Password must be at least 8 characters long');

    if (password.length >= 12) score += 1;

    // Lowercase letters
    if (/[a-z]/.test(password)) score += 1;
    else suggestions.push('Add lowercase letters (a-z)');

    // Uppercase letters
    if (/[A-Z]/.test(password)) score += 1;
    else suggestions.push('Add uppercase letters (A-Z)');

    // Numbers
    if (/[0-9]/.test(password)) score += 1;
    else suggestions.push('Add numbers (0-9)');

    // Special characters
    if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score += 1;
    else suggestions.push('Add special characters (!@#$%^&*)');

    // No repeated characters
    if (!/(.)\1{2,}/.test(password)) score += 1;
    else suggestions.push('Avoid repeating the same character more than twice');

    return {
      isStrong: score >= 5,
      score,
      suggestions
    };
  }
}
