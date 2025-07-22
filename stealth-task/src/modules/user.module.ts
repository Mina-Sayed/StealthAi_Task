import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User, Referral } from '../entities';
import { UserService, ReferralService, HashService } from '../services';
import { UserController } from './user.controller';

@Module({
  imports: [TypeOrmModule.forFeature([User, Referral])],
  controllers: [UserController],
  providers: [UserService, ReferralService, HashService],
  exports: [UserService, ReferralService, HashService],
})
export class UserModule {}
