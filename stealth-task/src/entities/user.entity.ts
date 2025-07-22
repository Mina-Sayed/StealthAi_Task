import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  Index,
  BeforeInsert,
} from 'typeorm';
import { Referral } from './referral.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', length: 255, unique: true })
  email: string;

  @Column({ type: 'varchar', length: 255 })
  name: string;

  @Column({ type: 'varchar', length: 255, nullable: true, select: false })
  password?: string;

  @Index('idx_referral_code')
  @Column({ type: 'varchar', length: 20, unique: true })
  referralCode: string;

  @Column({ type: 'int', default: 0 })
  points: number;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  // Referrals made by this user (users they invited)
  @OneToMany(() => Referral, (referral) => referral.referrer)
  referralsMade: Referral[];

  // Referral received by this user (who invited them)
  @OneToMany(() => Referral, (referral) => referral.referred)
  referralReceived: Referral[];

  @BeforeInsert()
  generateReferralCode() {
    if (!this.referralCode) {
      this.referralCode = this.generateUniqueCode();
    }
  }

  private generateUniqueCode(): string {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let result = '';
    for (let i = 0; i < 8; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
  }
}
