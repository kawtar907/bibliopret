import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Book {
  @PrimaryGeneratedColumn() id: number;
  @Column({ length: 150 }) title: string;
  @Column({ length: 100 }) author: string;
  @Column({ length: 13, unique: true }) isbn: string;
  @Column() totalCopies: number;
  @Column() availableCopies: number;
}
