import { Column, Entity, ManyToOne } from "typeorm";
import { BaseEntity } from "../../database/entity/base.entity.js";
import { Auth } from "../../auth/entities/auth.entity.js";

@Entity({name: "article"})
export class Article extends BaseEntity {
  @Column()
  title!: string;

  @Column({type: "text"})
  content!: string;

  @ManyToOne(() => Auth, (auth) => auth.articles, {onDelete: "CASCADE"})
  author!: Auth;
}
