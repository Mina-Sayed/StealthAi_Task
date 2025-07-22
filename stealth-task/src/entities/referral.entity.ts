import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
  Unique,
} from 'typeorm';
import { User } from './user.entity';

export enum ReferralStatus {
  PENDING = 'pending',
  COMPLETED = 'completed',
  CANCELLED = 'cancelled',
}

export enum ReferralType {
  DIRECT = 'direct', // First-time referral (10 points)
  INDIRECT = 'indirect', // Already referred user (5 points)
}

@Entity('referrals')
@Unique(['referrerId', 'referredId']) // Prevent duplicate referrals
@Index(['referralCode'])
@Index(['status'])
@Index(['type'])
export class Referral {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'uuid' })
  referrerId: string;

  @Column({ type: 'uuid' })
  referredId: string;

  @Column({ type: 'varchar', length: 20 })
  referralCode: string;

  @Column({
    type: 'enum',
    enum: ReferralStatus,
    default: ReferralStatus.PENDING,
  })
  status: ReferralStatus;

  @Column({
    type: 'enum',
    enum: ReferralType,
    default: ReferralType.DIRECT,
  })
  type: ReferralType;

  @Column({ type: 'int', default: 0 })
  pointsAwarded: number;

  @Column({ type: 'timestamp', nullable: true })
  completedAt?: Date;

  @CreateDateColumn()
  createdAt: Date;

  // Relations
  @ManyToOne(() => User, (user) => user.referralsMade, { eager: true })
  @JoinColumn({ name: 'referrerId' })
  referrer: User;

  @ManyToOne(() => User, (user) => user.referralReceived, { eager: true })
  @JoinColumn({ name: 'referredId' })
  referred: User;
}
