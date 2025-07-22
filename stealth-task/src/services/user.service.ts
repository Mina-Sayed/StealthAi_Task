import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../entities';
import { CreateUserDto, ChangePasswordDto, LoginDto } from '../dto';
import { ReferralService } from './referral.service';
import { HashService } from './hash.service';

@Injectable()
export class UserService {
  private readonly logger = new Logger(UserService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    private readonly referralService: ReferralService,
    private readonly hashService: HashService,
  ) {}

  /**
   * Create a new user with optional referral processing
   */
  async createUser(createUserDto: CreateUserDto): Promise<User> {
    const { email, name, password, referralCode } = createUserDto;

    // Check if user already exists
    const existingUser = await this.userRepository.findOne({
      where: { email },
    });

    if (existingUser) {
      throw new ConflictException(`User with email ${email} already exists`);
    }

    // Validate referral code if provided
    if (referralCode) {
      const isValidReferralCode = await this.referralService.validateReferralCode(
        referralCode,
      );

      if (!isValidReferralCode) {
        throw new NotFoundException(`Invalid referral code: ${referralCode}`);
      }
    }

    // Hash password if provided
    let hashedPassword: string | undefined;
    if (password) {
      // Check password strength
      const passwordValidation = this.hashService.validatePasswordStrength(password);
      if (!passwordValidation.isStrong) {
        throw new BadRequestException({
          message: 'Weak password',
          suggestions: passwordValidation.suggestions,
          score: passwordValidation.score
        });
      }

      hashedPassword = await this.hashService.hashPassword(password);
    }

    // Create user
    const user = this.userRepository.create({
      email,
      name,
      password: hashedPassword,
    });

    const savedUser = await this.userRepository.save(user);
    this.logger.log(`New user created: ${savedUser.email} (${savedUser.id})`);

    // Process referral if code was provided
    if (referralCode) {
      try {
        const referralResult = await this.referralService.processReferral(
          referralCode,
          savedUser.id,
        );

        this.logger.log(
          `Referral processed for user ${savedUser.email}: ${referralResult.message}`,
        );
      } catch (error) {
        this.logger.error(
          `Failed to process referral for user ${savedUser.email}: ${error.message}`,
        );
        // Note: We don't throw here to avoid rolling back user creation
        // The user is created successfully, but referral processing failed
        // You might want to handle this differently based on business requirements
      }
    }

    return savedUser;
  }

  /**
   * Get user by ID
   */
  async findById(id: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { id, isActive: true },
    });

    if (!user) {
      throw new NotFoundException(`User not found: ${id}`);
    }

    return user;
  }

  /**
   * Get user by email (for JWT validation)
   */
  async findByEmail(email: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { email, isActive: true },
    });

    if (!user) {
      throw new NotFoundException(`User not found: ${email}`);
    }

    return user;
  }

  /**
   * Get user by email without throwing exception (for JWT strategy)
   */
  async findByEmailForJWT(email: string): Promise<User | null> {
    return await this.userRepository.findOne({
      where: { email, isActive: true },
    });
  }

  /**
   * Get user by referral code
   */
  async findByReferralCode(referralCode: string): Promise<User> {
    const user = await this.userRepository.findOne({
      where: { referralCode, isActive: true },
    });

    if (!user) {
      throw new NotFoundException(`User not found with referral code: ${referralCode}`);
    }

    return user;
  }

  /**
   * Update user points (internal method)
   */
  async updatePoints(userId: string, points: number): Promise<void> {
    await this.userRepository.update(
      { id: userId },
      { points: () => `points + ${points}` },
    );
  }

  /**
   * User login
   */
  async loginUser(loginDto: LoginDto): Promise<{ user: User; isAuthenticated: boolean }> {
    const { email, password } = loginDto;

    // Find user with password
    const user = await this.userRepository.findOne({
      where: { email, isActive: true },
      select: ['id', 'email', 'name', 'referralCode', 'points', 'password', 'createdAt']
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.password) {
      throw new BadRequestException('User has not set a password');
    }

    // Verify password
    const isPasswordValid = await this.hashService.comparePassword(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid password');
    }

    // Remove password from result
    delete user.password;

    return {
      user,
      isAuthenticated: true
    };
  }

  /**
   * Change password
   */
  async changePassword(userId: string, changePasswordDto: ChangePasswordDto): Promise<void> {
    const { currentPassword, newPassword } = changePasswordDto;

    // Find user with password
    const user = await this.userRepository.findOne({
      where: { id: userId, isActive: true },
      select: ['id', 'password']
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (!user.password) {
      throw new BadRequestException('User has not set a password yet');
    }

    // Verify current password
    const isCurrentPasswordValid = await this.hashService.comparePassword(
      currentPassword, 
      user.password
    );

    if (!isCurrentPasswordValid) {
      throw new UnauthorizedException('Current password is invalid');
    }

    // Validate new password strength
    const passwordValidation = this.hashService.validatePasswordStrength(newPassword);
    if (!passwordValidation.isStrong) {
      throw new BadRequestException({
        message: 'New password is weak',
        suggestions: passwordValidation.suggestions,
        score: passwordValidation.score
      });
    }

    // Hash new password
    const hashedNewPassword = await this.hashService.hashPassword(newPassword);

    // Update password
    await this.userRepository.update(
      { id: userId },
      { password: hashedNewPassword }
    );

    this.logger.log(`Password changed for user: ${userId}`);
  }

  /**
   * Set password for user (for users who haven't set a password)
   */
  async setPassword(userId: string, password: string): Promise<void> {
    const user = await this.userRepository.findOne({
      where: { id: userId, isActive: true },
      select: ['id', 'password']
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.password) {
      throw new BadRequestException('User already has a password, use change password instead');
    }

    // Validate password strength
    const passwordValidation = this.hashService.validatePasswordStrength(password);
    if (!passwordValidation.isStrong) {
      throw new BadRequestException({
        message: 'Weak password',
        suggestions: passwordValidation.suggestions,
        score: passwordValidation.score
      });
    }

    // Hash password
    const hashedPassword = await this.hashService.hashPassword(password);

    // Save password
    await this.userRepository.update(
      { id: userId },
      { password: hashedPassword }
    );

    this.logger.log(`Password set for user: ${userId}`);
  }

  /**
   * Validate password strength
   */
  validatePasswordStrength(password: string) {
    return this.hashService.validatePasswordStrength(password);
  }

  /**
   * Get all users (for admin purposes)
   */
  async findAll(limit = 50, offset = 0) {
    const [users, total] = await this.userRepository.findAndCount({
      where: { isActive: true },
      order: { createdAt: 'DESC' },
      take: limit,
      skip: offset,
      select: ['id', 'email', 'name', 'referralCode', 'points', 'createdAt'],
    });

    return {
      users,
      pagination: {
        total,
        limit,
        offset,
        hasNext: offset + limit < total,
      },
    };
  }
}
