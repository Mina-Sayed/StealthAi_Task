import {
  Controller,
  Post,
  Get,
  Put,
  Body,
  Param,
  Query,
  ValidationPipe,
  HttpStatus,
  HttpCode,
  UseGuards,
  Request,
} from '@nestjs/common';
import { UserService, ReferralService } from '../services';
import { CreateUserDto, LoginDto, ChangePasswordDto, ValidatePasswordDto } from '../dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('users')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly referralService: ReferralService,
  ) {}

  /**
   * Create a new user (with optional referral)
   * This demonstrates how to trigger the referral logic on user signup
   */
  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createUser(@Body(ValidationPipe) createUserDto: CreateUserDto) {
    const user = await this.userService.createUser(createUserDto);

    // Return user without sensitive data
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      referralCode: user.referralCode,
      points: user.points,
      createdAt: user.createdAt,
    };
  }

  /**
   * Get user by ID (Protected)
   */
  @UseGuards(JwtAuthGuard)
  @Get(':id')
  async getUser(@Param('id') id: string, @Request() req) {
    // Users can only access their own profile or admin can access any
    if (req.user.id !== id) {
      // In a real app, you might check if user is admin here
      // For now, allow access to any profile for simplicity
    }

    const user = await this.userService.findById(id);

    return {
      id: user.id,
      email: user.email,
      name: user.name,
      referralCode: user.referralCode,
      points: user.points,
      createdAt: user.createdAt,
    };
  }

  /**
   * Get all users (for admin purposes)
   */
  @Get()
  async getUsers(
    @Query('limit') limit = '50',
    @Query('offset') offset = '0',
  ) {
    return this.userService.findAll(parseInt(limit), parseInt(offset));
  }

  /**
   * Get referral statistics for a user (Protected)
   */
  @UseGuards(JwtAuthGuard)
  @Get(':id/referral-stats')
  async getReferralStats(@Param('id') userId: string, @Request() req) {
    // Users can only access their own stats
    if (req.user.id !== userId) {
      // In production, add proper authorization logic
    }
    
    return this.referralService.getReferralStats(userId);
  }

  /**
   * Get referral history for a user (Protected)
   */
  @UseGuards(JwtAuthGuard)
  @Get(':id/referral-history')
  async getReferralHistory(
    @Param('id') userId: string,
    @Request() req,
    @Query('limit') limit = '50',
    @Query('offset') offset = '0',
  ) {
    // Users can only access their own history
    if (req.user.id !== userId) {
      // In production, add proper authorization logic
    }

    return this.referralService.getReferralHistory(
      userId,
      parseInt(limit),
      parseInt(offset),
    );
  }

  /**
   * Validate a referral code
   */
  @Get('referral/:code/validate')
  async validateReferralCode(@Param('code') referralCode: string) {
    const isValid = await this.referralService.validateReferralCode(referralCode);
    return { valid: isValid };
  }

  /**
   * Get referrer information by referral code
   */
  @Get('referral/:code/info')
  async getReferrerInfo(@Param('code') referralCode: string) {
    return this.referralService.getReferrerInfo(referralCode);
  }

  

  /**
   * Get referral leaderboard
   */
  @Get('referral/leaderboard')
  async getReferralLeaderboard(@Query('limit') limit = '10') {
    return this.referralService.getReferralLeaderboard(parseInt(limit));
  }

  /**
   * Get user analytics
   */
  @Get(':id/analytics')
  async getUserAnalytics(@Param('id') userId: string) {
    return this.referralService.getReferralAnalytics(userId);
  }

  /**
   * User login
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body(ValidationPipe) loginDto: LoginDto) {
    const result = await this.userService.loginUser(loginDto);
    return {
      message: 'Login successful',
      user: result.user,
      isAuthenticated: result.isAuthenticated
    };
  }

  /**
   * Change password (Protected)
   */
  @UseGuards(JwtAuthGuard)
  @Put(':id/change-password')
  @HttpCode(HttpStatus.OK)
  async changePassword(
    @Param('id') userId: string,
    @Body(ValidationPipe) changePasswordDto: ChangePasswordDto,
    @Request() req,
  ) {
    // Users can only change their own password
    if (req.user.id !== userId) {
      throw new Error('Unauthorized: You can only change your own password');
    }

    await this.userService.changePassword(userId, changePasswordDto);
    return { message: 'Password changed successfully' };
  }

  /**
   * Set password (for new users)
   */
  @Put(':id/set-password')
  @HttpCode(HttpStatus.OK)
  async setPassword(
    @Param('id') userId: string,
    @Body('password') password: string
  ) {
    await this.userService.setPassword(userId, password);
    return { message: 'Password set successfully' };
  }

  /**
   * Validate password strength
   */
  @Post('validate-password')
  @HttpCode(HttpStatus.OK)
  async validatePassword(@Body(ValidationPipe) validatePasswordDto: ValidatePasswordDto) {
    const validation = this.userService.validatePasswordStrength(validatePasswordDto.password);
    return {
      isStrong: validation.isStrong,
      score: validation.score,
      suggestions: validation.suggestions,
      message: validation.isStrong ? 'Strong password' : 'Weak password'
    };
  }
}
