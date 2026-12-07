import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Book } from './entities/book.entity.js';
import { CreateBookDto } from './dto/create-book.dto.js';
import { UpdateBookDto } from './dto/update-book.dto.js';

@Injectable()
export class BooksService {
  constructor(@InjectRepository(Book) private repo: Repository<Book>) {}

  async create(dto: CreateBookDto) {
    const exists = await this.repo.findOneBy({ isbn: dto.isbn });
    if (exists) throw new ConflictException('ISBN déjà utilisé');

    const book = this.repo.create({
      ...dto,
      availableCopies: dto.totalCopies,
    });
    return this.repo.save(book);
  }

  findAll() {
    return this.repo.find();
  }

  async findOne(id: number) {
    const book = await this.repo.findOneBy({ id });
    if (!book) throw new NotFoundException('Livre introuvable');
    return book;
  }

  async update(id: number, dto: UpdateBookDto) {
    const book = await this.findOne(id);

    if (dto.isbn && dto.isbn !== book.isbn) {
      const exists = await this.repo.findOneBy({ isbn: dto.isbn });
      if (exists) throw new ConflictException('ISBN déjà utilisé');
    }

    if (dto.totalCopies !== undefined) {
      const newAvailable =
        book.availableCopies + (dto.totalCopies - book.totalCopies);
      if (newAvailable < 0) {
        throw new ConflictException(
          'Impossible de réduire le stock : trop d’exemplaires empruntés',
        );
      }
      book.availableCopies = newAvailable;
    }

    Object.assign(book, dto);
    return this.repo.save(book);
  }

  async remove(id: number) {
    const book = await this.findOne(id);
    await this.repo.remove(book);
    return { deleted: true };
  }
}