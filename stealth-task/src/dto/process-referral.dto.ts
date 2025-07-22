import { IsString, MinLength, MaxLength } from 'class-validator';

export class ProcessReferralDto {
  @IsString({ message: 'Referral code must be a string' })
  @MinLength(8, { message: 'Referral code must be exactly 8 characters' })
  @MaxLength(8, { message: 'Referral code must be exactly 8 characters' })
  referralCode: string;

  @IsString({ message: 'User ID must be a string' })
  userId: string;
}
