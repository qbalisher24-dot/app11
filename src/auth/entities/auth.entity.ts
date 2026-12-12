import { Column, Entity, OneToMany } from "typeorm";
import { UserRole } from "../../shared/enums/user.enum.js";
import { BaseEntity } from "../../database/entity/base.entity.js";
import { Article } from "../../article/entities/article.entity.js";

@Entity({name: "auth"})
export class Auth extends BaseEntity {
  @Column()
  username!: string;

  @Column()
  email!: string;

  @Column()
  password!: string;

  @Column({type: "enum", enum: UserRole, default: UserRole.USER})
  role!: UserRole;

  @Column({nullable: true})
  otp?: string;

  @Column({nullable: true, type: "bigint"})
  otpTime?: number;

  @OneToMany(() => Article, (article) => article.author)
  articles!: Article[];
}
