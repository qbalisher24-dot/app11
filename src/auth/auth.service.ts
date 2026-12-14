import {
  BadRequestException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import {
  CreateAuthDto,
  CreateLoginDto,
  VerifyAuthDto,
} from './dto/create-auth.dto.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Auth } from './entities/auth.entity.js';
import { Repository } from 'typeorm';
import bcrypt from 'bcrypt';
import { EmailSender } from '../shared/utils/nodemailer.js';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Auth) private authRepo: Repository<Auth>,
    private jwtService: JwtService,
  ) {}
  async create(createAuthDto: CreateAuthDto) {
    const { username, email, password } = createAuthDto;

    const user = await this.authRepo.findOne({ where: { email } });

    const hash = await bcrypt.hash(password, 12);

    const otp = Array.from({ length: 6 }, () =>
      Math.floor(Math.random() * 10),
    ).join('');

    if (user) {
      await this.authRepo.update(user.id, {
        otp,
        otpTime: Date.now() + 120000,
      }); // One Time Password
      await EmailSender(otp, email);
      return 'Tasdiqlash kod emailingizga yuborildi';
    }

    const newUser = this.authRepo.create({
      username,
      email,
      password: hash,
      otp,
      otpTime: Date.now() + 120000,
    });

    await this.authRepo.save(newUser);
    await EmailSender(otp, email);

    return 'Tasdiqlash kod emailingizga yuborildi';
  }

  async verify(verifyAuthDto: VerifyAuthDto) {
    const { email, otp } = verifyAuthDto;

    const validation = /^\d{6}$/.test(otp);

    if (!validation)
      throw new BadRequestException("Parol 6 xonalik raqam bo'lishi kerak");

    const user = await this.authRepo.findOne({ where: { email } });

    if (!user) throw new UnauthorizedException('Foydalanuvchi topilmadi');

    if (!user.otp || user.otp !== otp)
      throw new BadRequestException('Tasdiqlash kodi topilmadi yoki xato');
    if (!user.otpTime || user.otpTime < Date.now())
      throw new BadRequestException('Tasdiqlash kodi eskirgan yoki topilmadi');

    const token = await this.jwtService.signAsync({
      email: user.email,
      id: user.id,
      role: user.role,
    });

    await this.authRepo.update(user.id, {
      otp: '',
      otpTime: 0,
      isVerified: true,
    });

    return {
      message: 'Foydalanuvchi tasdiqlandi',
      token,
    };
  }

  async login(createLoginDto: CreateLoginDto) {
    const { email, password } = createLoginDto;

    const user = await this.authRepo.findOne({ where: { email } });

    if (!user) throw new NotFoundException('Foydalanuvchi topilmadi');

    const compare = await bcrypt.compare(password, user.password);

    if (!user.isVerified) throw new UnauthorizedException('Emailingiz tasdiqlanmagan');

    if (compare) {
      const token = await this.jwtService.signAsync({
        email: user.email,
        id: user.id,
        role: user.role,
      });

      return {
        message: 'Muvoffaqiyatli',
        token,
      };
    } else {
      throw new UnauthorizedException('Parol xato');
    }
  }
}
