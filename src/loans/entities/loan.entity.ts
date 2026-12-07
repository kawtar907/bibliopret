import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Book } from '../../books/entities/book.entity.js';
import { Member } from '../../members/entities/member.entity.js';

@Entity()
export class Loan {
  @PrimaryGeneratedColumn() id: number;
  @ManyToOne(() => Book, { nullable: false }) book: Book;
  @ManyToOne(() => Member, { nullable: false }) member: Member;
  @Column({ type: 'datetime' }) borrowedAt: Date;
  @Column({ type: 'datetime' }) dueDate: Date;
  @Column({ type: 'datetime', nullable: true }) returnedAt: Date | null;
  @Column({
    type: 'decimal', precision: 5, scale: 2, default: 0,
    transformer: { to: (v: number) => v, from: (v: string) => parseFloat(v) },
  })
  penalty: number;
}
