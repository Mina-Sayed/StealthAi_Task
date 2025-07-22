import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserService } from '../../services/user.service';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(private readonly userService: UserService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'stealth_ai_affiliate_system_jwt_secret_key_2024', // In production, use env variable
    });
  }

  async validate(payload: any) {
    const user = await this.userService.findByEmailForJWT(payload.email);
    if (!user) {
      throw new UnauthorizedException();
    }
    return user;
  }
}
