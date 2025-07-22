import { IsString, MinLength, MaxLength, Matches } from 'class-validator';

export class ChangePasswordDto {
  @IsString({ message: 'كلمة المرور الحالية مطلوبة' })
  currentPassword: string;

  @IsString({ message: 'كلمة المرور الجديدة يجب أن تكون نص' })
  @MinLength(8, { message: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل' })
  @MaxLength(128, { message: 'كلمة المرور لا يجب أن تتجاوز 128 حرف' })
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
    {
      message: 'كلمة المرور يجب أن تحتوي على: حرف كبير، حرف صغير، رقم، ورمز خاص (@$!%*?&)'
    }
  )
  newPassword: string;
}

export class LoginDto {
  @IsString({ message: 'البريد الإلكتروني مطلوب' })
  email: string;

  @IsString({ message: 'كلمة المرور مطلوبة' })
  password: string;
}

export class ValidatePasswordDto {
  @IsString({ message: 'كلمة المرور مطلوبة للتحقق' })
  password: string;
}
