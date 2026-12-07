import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Member } from './entities/member.entity.js';
import { CreateMemberDto } from './dto/create-member.dto.js';
import { UpdateMemberDto } from './dto/update-member.dto.js';

@Injectable()
export class MembersService {
  constructor(@InjectRepository(Member) private repo: Repository<Member>) {}

  async create(dto: CreateMemberDto) {
    if (await this.repo.findOneBy({ email: dto.email }))
      throw new ConflictException('E-mail déjà utilisé');
    return this.repo.save(this.repo.create(dto)); // status = ACTIVE par défaut
  }

  findAll() {
    return this.repo.find();
  }

  async findOne(id: number) {
    const member = await this.repo.findOneBy({ id });
    if (!member) throw new NotFoundException('Membre introuvable');
    return member;
  }

  async update(id: number, dto: UpdateMemberDto) {
    const member = await this.findOne(id);

    if (dto.email && dto.email !== member.email) {
      const exists = await this.repo.findOneBy({ email: dto.email });
      if (exists) throw new ConflictException('E-mail déjà utilisé');
    }

    Object.assign(member, dto);
    return this.repo.save(member);
  }

  async remove(id: number) {
    const member = await this.findOne(id);
    await this.repo.remove(member);
    return { deleted: true };
  }
}