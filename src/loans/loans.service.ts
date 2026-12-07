import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, IsNull, Repository } from 'typeorm';
import { Loan } from './entities/loan.entity.js';
import { Book } from '../books/entities/book.entity.js';
import { Member, MemberStatus } from '../members/entities/member.entity.js';
import { CreateLoanDto } from './dto/create-loan.dto.js';
import { UpdateLoanDto } from './dto/update-loan.dto.js';

@Injectable()
export class LoansService {
  constructor(
    @InjectRepository(Loan)
    private loans: Repository<Loan>,
    @InjectRepository(Book)
    private books: Repository<Book>,
    @InjectRepository(Member)
    private members: Repository<Member>,
    private dataSource: DataSource,
  ) {}

  async create(dto: CreateLoanDto) {
    return this.dataSource.transaction(async (em) => {
      const member = await em.findOneBy(Member, { id: dto.memberId });
      if (!member) {
        throw new NotFoundException('Membre introuvable');
      }

      const book = await em.findOne(Book, {
        where: { id: dto.bookId },
        lock: { mode: 'pessimistic_write' },
      });
      if (!book) {
        throw new NotFoundException('Livre introuvable');
      }

      if (member.status === MemberStatus.SUSPENDED) {
        throw new ForbiddenException('Membre suspendu'); // RM2
      }

      if (book.availableCopies < 1) {
        throw new ConflictException('Aucun exemplaire disponible'); // RM1
      }

      const active = await em.count(Loan, {
        where: { member: { id: member.id }, returnedAt: IsNull() },
      });
      if (active >= 3) {
        throw new ConflictException('3 emprunts en cours maximum'); // RM3
      }

      const same = await em.exists(Loan, {
        where: {
          member: { id: member.id },
          book: { id: book.id },
          returnedAt: IsNull(),
        },
      });
      if (same) {
        throw new ConflictException('Livre déjà emprunté par ce membre'); // RM4
      }

      book.availableCopies -= 1;
      await em.save(Book, book);

      const borrowedAt = new Date();
      const dueDate = new Date(borrowedAt);
      dueDate.setDate(dueDate.getDate() + 14); // À adapter si RM5 précise un autre nombre de jours

      const loan = em.create(Loan, {
        book,
        member,
        borrowedAt,
        dueDate,
        returnedAt: null,
      });

      return em.save(Loan, loan);
    });
  }
  async returnLoan(id: number) {
  return this.dataSource.transaction(async (em) => {
    const loan = await em.findOne(Loan, { where: { id }, relations: {book: true, member: true }});
    if (!loan) throw new NotFoundException('Emprunt introuvable');           // 404
    if (loan.returnedAt) throw new ConflictException('Emprunt déjà rendu');  // RM7
    loan.returnedAt = new Date();
    const MS_DAY = 24 * 60 * 60 * 1000;
    const daysLate = Math.max(0, Math.floor((loan.returnedAt.getTime() - loan.dueDate.getTime()) / MS_DAY));
    loan.penalty = Math.min(daysLate * 0.5, 10);                 // RM8 : 0,50 €/jour, plafonné à 10 €
    if (daysLate > 7) {                                          // RM9
  loan.member.status = MemberStatus.SUSPENDED;
  await em.save(loan.member);
}
    loan.book.availableCopies += 1;
    await em.save(loan.book);
    return em.save(loan);
  });
}

  findAll() {
    return `This action returns all loans`;
  }

  findOne(id: number) {
    return `This action returns a #${id} loan`;
  }

  update(id: number, updateLoanDto: UpdateLoanDto) {
    return `This action updates a #${id} loan`;
  }

  remove(id: number) {
    return `This action removes a #${id} loan`;
  }
}