import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  Logger,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, DataSource } from 'typeorm';
import { User, Referral, ReferralStatus, ReferralType } from '../entities';

export interface ReferralResult {
  success: boolean;
  pointsAwarded: number;
  referralType: ReferralType;
  message: string;
  referral?: Referral;
}

@Injectable()
export class ReferralService {
  private readonly logger = new Logger(ReferralService.name);

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
    @InjectRepository(Referral)
    private readonly referralRepository: Repository<Referral>,
    private readonly dataSource: DataSource,
  ) {}

  /**
   * Process a referral when a user signs up with a referral code
   */
  async processReferral(
    referralCode: string,
    newUserId: string,
  ): Promise<ReferralResult> {
    // Use transaction to ensure data consistency
    return await this.dataSource.transaction(async (manager) => {
      const userRepo = manager.getRepository(User);
      const referralRepo = manager.getRepository(Referral);

      // Find the referrer by referral code
      const referrer = await userRepo.findOne({
        where: { referralCode, isActive: true },
      });

      if (!referrer) {
        throw new NotFoundException(
          `Invalid referral code: ${referralCode}`,
        );
      }

      // Find the new user
      const newUser = await userRepo.findOne({
        where: { id: newUserId, isActive: true },
      });

      if (!newUser) {
        throw new NotFoundException(`User not found: ${newUserId}`);
      }

      // Prevent self-referral
      if (referrer.id === newUser.id) {
        throw new BadRequestException('Users cannot refer themselves');
      }

      // Check if this user has already been referred by this referrer
      const existingReferral = await referralRepo.findOne({
        where: {
          referrerId: referrer.id,
          referredId: newUser.id,
        },
      });

      if (existingReferral) {
        throw new ConflictException(
          'This user has already been referred by this referrer',
        );
      }

      // Check if the new user has been referred by anyone before
      const previousReferral = await referralRepo.findOne({
        where: {
          referredId: newUser.id,
          status: ReferralStatus.COMPLETED,
        },
      });

      // Determine referral type and points
      const isFirstTimeReferral = !previousReferral;
      const referralType = isFirstTimeReferral
        ? ReferralType.DIRECT
        : ReferralType.INDIRECT;
      const pointsToAward = isFirstTimeReferral ? 10 : 5;

      // Create the referral record
      const referral = referralRepo.create({
        referrerId: referrer.id,
        referredId: newUser.id,
        referralCode,
        type: referralType,
        status: ReferralStatus.COMPLETED,
        pointsAwarded: pointsToAward,
        completedAt: new Date(),
      });

      await referralRepo.save(referral);

      // Award points to the referrer
      await userRepo.update(
        { id: referrer.id },
        { points: () => `points + ${pointsToAward}` },
      );

      this.logger.log(
        `Referral processed: ${referrer.email} referred ${newUser.email}, awarded ${pointsToAward} points (${referralType})`,
      );

      return {
        success: true,
        pointsAwarded: pointsToAward,
        referralType,
        message: `Successfully processed ${referralType} referral. ${pointsToAward} points awarded.`,
        referral,
      };
    });
  }

  /**
   * Get referral statistics for a user
   */
  async getReferralStats(userId: string) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException(`User not found: ${userId}`);
    }

    const [totalReferrals, directReferrals, indirectReferrals, totalPoints] =
      await Promise.all([
        this.referralRepository.count({
          where: {
            referrerId: userId,
            status: ReferralStatus.COMPLETED,
          },
        }),
        this.referralRepository.count({
          where: {
            referrerId: userId,
            status: ReferralStatus.COMPLETED,
            type: ReferralType.DIRECT,
          },
        }),
        this.referralRepository.count({
          where: {
            referrerId: userId,
            status: ReferralStatus.COMPLETED,
            type: ReferralType.INDIRECT,
          },
        }),
        this.referralRepository
          .createQueryBuilder('referral')
          .select('SUM(referral.pointsAwarded)', 'total')
          .where('referral.referrerId = :userId', { userId })
          .andWhere('referral.status = :status', {
            status: ReferralStatus.COMPLETED,
          })
          .getRawOne(),
      ]);

    return {
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        referralCode: user.referralCode,
        totalPoints: user.points,
      },
      referralStats: {
        totalReferrals,
        directReferrals,
        indirectReferrals,
        pointsFromReferrals: parseInt(totalPoints?.total || '0'),
      },
    };
  }

  /**
   * Get detailed referral history for a user
   */
  async getReferralHistory(userId: string, limit = 50, offset = 0) {
    const user = await this.userRepository.findOne({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException(`User not found: ${userId}`);
    }

    const [referrals, total] = await this.referralRepository.findAndCount({
      where: { referrerId: userId },
      relations: ['referred'],
      order: { createdAt: 'DESC' },
      take: limit,
      skip: offset,
    });

    return {
      referrals: referrals.map((referral) => ({
        id: referral.id,
        referredUser: {
          id: referral.referred.id,
          email: referral.referred.email,
          name: referral.referred.name,
        },
        type: referral.type,
        status: referral.status,
        pointsAwarded: referral.pointsAwarded,
        createdAt: referral.createdAt,
        completedAt: referral.completedAt,
      })),
      pagination: {
        total,
        limit,
        offset,
        hasNext: offset + limit < total,
      },
    };
  }

  /**
   * Validate if a referral code exists and is valid
   */
  async validateReferralCode(referralCode: string): Promise<boolean> {
    const referrer = await this.userRepository.findOne({
      where: { referralCode, isActive: true },
    });

    return !!referrer;
  }

  /**
   * Get referrer information by referral code (without sensitive data)
   */
  async getReferrerInfo(referralCode: string) {
    const referrer = await this.userRepository.findOne({
      where: { referralCode, isActive: true },
      select: ['id', 'name', 'referralCode', 'createdAt'],
    });

    if (!referrer) {
      throw new NotFoundException(`Invalid referral code: ${referralCode}`);
    }

    const referralCount = await this.referralRepository.count({
      where: {
        referrerId: referrer.id,
        status: ReferralStatus.COMPLETED,
      },
    });

    return {
      referrer: {
        id: referrer.id,
        name: referrer.name,
        referralCode: referrer.referralCode,
        memberSince: referrer.createdAt,
      },
      totalReferrals: referralCount,
    };
  }

  /**
   * Get referral leaderboard using TypeORM
   */
  async getReferralLeaderboard(limit = 10) {
    try {
      const leaderboard = await this.userRepository
        .createQueryBuilder('user')
        .leftJoin('user.referralsMade', 'referral')
        .addSelect('COUNT(referral.id)', 'totalReferrals')
        .addSelect('SUM(referral.pointsAwarded)', 'totalPointsFromReferrals')
        .where('referral.status = :status', { status: ReferralStatus.COMPLETED })
        .groupBy('user.id')
        .orderBy('totalReferrals', 'DESC')
        .addOrderBy('totalPointsFromReferrals', 'DESC')
        .limit(limit)
        .getRawAndEntities();

      return leaderboard.entities.map((user, index) => {
        const raw = leaderboard.raw[index];
        return {
          rank: index + 1,
          user: {
            id: user.id,
            name: user.name,
            referralCode: user.referralCode,
            totalPoints: user.points,
          },
          stats: {
            totalReferrals: parseInt(raw.totalReferrals || '0'),
            pointsFromReferrals: parseInt(raw.totalPointsFromReferrals || '0'),
          },
        };
      });
    } catch (error) {
      this.logger.error('Failed to get referral leaderboard:', error);
      
      // Fallback to simple query
      const users = await this.userRepository.find({
        where: { isActive: true },
        order: { points: 'DESC' },
        take: limit,
      });

      return users.map((user, index) => ({
        rank: index + 1,
        user: {
          id: user.id,
          name: user.name,
          referralCode: user.referralCode,
          totalPoints: user.points,
        },
        stats: {
          totalReferrals: 0, // Would need separate query for exact count
          pointsFromReferrals: 0,
        },
      }));
    }
  }

  /**
   * Get referral analytics for a user
   */
  async getReferralAnalytics(userId: string) {
    const stats = await this.getReferralStats(userId);
    
    // Get referrals created over time (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const referralsTrend = await this.referralRepository
      .createQueryBuilder('referral')
      .select('DATE(referral.createdAt)', 'date')
      .addSelect('COUNT(*)', 'count')
      .where('referral.referrerId = :userId', { userId })
      .andWhere('referral.createdAt >= :date', { date: thirtyDaysAgo })
      .andWhere('referral.status = :status', { status: ReferralStatus.COMPLETED })
      .groupBy('DATE(referral.createdAt)')
      .orderBy('date', 'ASC')
      .getRawMany();

    return {
      ...stats,
      analytics: {
        referralsTrend,
        conversionRate: stats.referralStats.totalReferrals > 0 
          ? ((stats.referralStats.directReferrals / stats.referralStats.totalReferrals) * 100).toFixed(2)
          : '0.00',
        averagePointsPerReferral: stats.referralStats.totalReferrals > 0
          ? (stats.referralStats.pointsFromReferrals / stats.referralStats.totalReferrals).toFixed(2)
          : '0.00',
      },
    };
  }
}
