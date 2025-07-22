import { IsEmail, IsString, IsOptional, MinLength, MaxLength, Matches } from 'class-validator';

export class CreateUserDto {
  @IsEmail({}, { message: 'يرجى إدخال بريد إلكتروني صحيح' })
  email: string;

  @IsString({ message: 'الاسم يجب أن يكون نص' })
  @MinLength(2, { message: 'الاسم يجب أن يكون حرفين على الأقل' })
  @MaxLength(255, { message: 'الاسم لا يجب أن يتجاوز 255 حرف' })
  name: string;

  @IsOptional()
  @IsString({ message: 'كلمة المرور يجب أن تكون نص' })
  @MinLength(8, { message: 'كلمة المرور يجب أن تكون 8 أحرف على الأقل' })
  @MaxLength(128, { message: 'كلمة المرور لا يجب أن تتجاوز 128 حرف' })
  @Matches(
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
    {
      message: 'كلمة المرور يجب أن تحتوي على: حرف كبير، حرف صغير، رقم، ورمز خاص (@$!%*?&)'
    }
  )
  password?: string;

  @IsOptional()
  @IsString({ message: 'كود الإحالة يجب أن يكون نص' })
  @MinLength(8, { message: 'كود الإحالة يجب أن يكون 8 أحرف بالضبط' })
  @MaxLength(8, { message: 'كود الإحالة يجب أن يكون 8 أحرف بالضبط' })
  referralCode?: string;
}
