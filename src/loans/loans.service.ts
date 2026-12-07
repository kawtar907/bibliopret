import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { IsNull, Repository } from 'typeorm';
import { Loan } from './entities/loan.entity.js';
import { Book } from '../books/entities/book.entity.js';
import { Member, MemberStatus } from '../members/entities/member.entity.js';
import { CreateLoanDto } from './dto/create-loan.dto.js';

@Injectable()
export class LoansService {
  constructor(
    @InjectRepository(Loan) private loans: Repository<Loan>,
    @InjectRepository(Book) private books: Repository<Book>,
    @InjectRepository(Member) private members: Repository<Member>,
  ) {}

  async create(dto: CreateLoanDto) {
    const member = await this.members.findOneBy({ id: dto.memberId });
    if (!member) throw new NotFoundException('Membre introuvable');

    const book = await this.books.findOneBy({ id: dto.bookId });
    if (!book) throw new NotFoundException('Livre introuvable');

    if (member.status === MemberStatus.SUSPENDED) {
      throw new ForbiddenException('Membre suspendu'); // RM2
    }
    if (book.availableCopies < 1) {
      throw new ConflictException('Aucun exemplaire disponible'); // RM1
    }

    const active = await this.loans.count({
      where: { member: { id: member.id }, returnedAt: IsNull() },
    });
    if (active >= 3) {
      throw new ConflictException('3 emprunts en cours maximum'); // RM3
    }

    const same = await this.loans.exists({
      where: {
        member: { id: member.id },
        book: { id: book.id },
        returnedAt: IsNull(),
      },
    });
    if (same) {
      throw new ConflictException('Livre déjà emprunté par ce membre'); // RM4
    }

    const loan = this.loans.create({
      book,
      member,
      borrowedAt: new Date(),
      dueDate: new Date(), // calculée correctement à l'objectif 7
      returnedAt: null,
    });
    return this.loans.save(loan);
  }
}