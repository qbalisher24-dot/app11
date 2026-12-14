import { Column, Entity } from "typeorm";
import { BaseEntity } from "../../database/entity/base.entity.js";

@Entity({name: "article"})
export class Article extends BaseEntity {
  @Column()
  title!: string;

  @Column()
  content!: string;
}
