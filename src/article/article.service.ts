import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateArticleDto } from './dto/create-article.dto.js';
import { UpdateArticleDto } from './dto/update-article.dto.js';
import { Article } from './entities/article.entity.js';
import { UserRole } from '../shared/enums/user.enum.js';
import type { IPayload } from '../shared/interfaces/request.interface.js';

@Injectable()
export class ArticleService {
  constructor(@InjectRepository(Article) private articleRepo: Repository<Article>) {}

  async create(createArticleDto: CreateArticleDto, userId: number) {
    const { title, content } = createArticleDto

    const article = this.articleRepo.create({
      title,
      content,
      author: { id: userId }
    })

    await this.articleRepo.save(article)

    return {
      message: "Maqola qo'shildi",
      article
    }
  }

  async findAll() {
    return await this.articleRepo.find({
      relations: { author: true },
      select: { author: { id: true, username: true } },
      order: { id: "DESC" }
    })
  }

  async findOne(id: number) {
    const article = await this.articleRepo.findOne({
      where: { id },
      relations: { author: true },
      select: { author: { id: true, username: true } }
    })

    if(!article) throw new NotFoundException("Maqola topilmadi")

    return article
  }

  async update(id: number, updateArticleDto: UpdateArticleDto, user: IPayload) {
    const article = await this.findOne(id)

    if(article.author.id !== user.id && user.role === UserRole.USER) throw new ForbiddenException("Sizda ruxsat yo'q")

    await this.articleRepo.update(id, updateArticleDto)

    return { message: "Maqola yangilandi" }
  }

  async remove(id: number, user: IPayload) {
    const article = await this.findOne(id)

    if(article.author.id !== user.id && user.role === UserRole.USER) throw new ForbiddenException("Sizda ruxsat yo'q")

    await this.articleRepo.delete(id)

    return { message: "Maqola o'chirildi" }
  }
}
