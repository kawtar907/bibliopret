import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export enum MemberStatus { ACTIVE = 'ACTIVE', SUSPENDED = 'SUSPENDED' }

@Entity()
export class Member {
  @PrimaryGeneratedColumn() id: number;
  @Column() firstName: string;
  @Column() lastName: string;
  @Column({ unique: true }) email: string;
  @Column({ type: 'enum', enum: MemberStatus, default: MemberStatus.ACTIVE })
  status: MemberStatus;
}
