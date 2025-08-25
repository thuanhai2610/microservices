import {
  BadRequestException,
  ConflictException,
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ClientKafka } from '@nestjs/microservices';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/users/user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { firstValueFrom, lastValueFrom } from 'rxjs';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
    // @Inject('NOTIFICATION_SERVICE') private notificationClient: ClientKafka,
    @Inject('MAIL_SERVICE') private mailClient: ClientKafka,
  ) {}

  async onModuleInit() {
    this.mailClient.subscribeToResponseOf('user.verifyOtp');
    this.mailClient.subscribeToResponseOf('checkOtp');
    await this.mailClient.connect();
    console.log('[MailService] Subscribed to: user.verifyOtp');
  }

  async register(data: { username: string; email: string; password: string }) {
    try {
      const existingUser = await this.userRepository
        .createQueryBuilder('user')
        .where('user.email = :email OR user.username = :username', {
          email: data.email,
          username: data.username,
        })
        .getOne();
      if (existingUser) {
        if (existingUser.email === data.email) {
          throw new ConflictException('Email already exist');
        }
        if (existingUser.username === data.username) {
          throw new ConflictException('Username already exist');
        }
      }
      const hashedPassword = await bcrypt.hash(data.password, 10);
      const save = this.userRepository.create({
        ...data,
        password: hashedPassword,
        isActive: false,
      });
      const savedUser = await this.userRepository.save(save);

      this.mailClient.emit('user.verifyOtp', { email: savedUser.email });

      const { password, ...result } = savedUser;

      return {
        user: result,
      };
    } catch (error) {
      throw error;
    }
  }

  async verifyOTP(data: { email: string; code: string }) {
    const record = await firstValueFrom(this.mailClient.send('checkOtp', data));
    if (record.success === false) throw new BadRequestException('OTP Invalid!');
    const user = await this.userRepository.findOne({
      where: {
        email: data.email,
        isActive: false,
      },
    });
    if (!user) throw new BadRequestException('User not found or activated! ');
    user.isActive = true;
    await this.userRepository.save(user);
    return { success: true, message: 'Account is active!' };
  }

  async login(data: { email: string; password: string }) {
    try {
      const userExist = await this.userRepository.findOne({
        where: { email: data.email, isActive: true },
      });
      if (!userExist)
        throw new BadRequestException('User not found. Please check again.');
      const match = await bcrypt.compare(data.password, userExist.password);
      if (!match) throw new UnauthorizedException('Password not match!');
      const payload = {
        id: userExist.id,
        email: userExist.email,
        username: userExist.username,
        role: userExist.role,
      };
      const access_token = this.jwtService.sign(payload);
      const refresh_token = this.jwtService.sign(payload, { expiresIn: '7d' });
      return {
        message: 'Login successfully!',
        access_token: access_token,
        refresh_token: refresh_token,
      };
    } catch (error) {
      console.error(error);
      throw new InternalServerErrorException('Failed to login.');
    }
  }

  async checkOtp(data: { email: string; code: string; newPassword: string }) {
    try {
      const { email, code, newPassword } = data;
      const result = await firstValueFrom(
        this.mailClient.send('checkOtp', { email, code }),
      );
      if (result.success === false)
        throw new BadRequestException('OTP Invalid!');
      const user = await this.userRepository.findOne({
        where: {
          email: email,
        },
      });
      if (!user) throw new BadRequestException('User not found!');
      const hashed = await bcrypt.hash(newPassword, 10);
      await this.userRepository.update({ email }, { password: hashed });
      return { success: true, message: 'Updated password!' };
    } catch (error) {
      return {
        success: false,
        message: error.message,
      };
    }
  }

  async changePassword(payload: {
    oldPassword: string;
    newPassword: string;
    id: string;
  }) {
    try {
      const checkId = await this.userRepository.findOneBy({ id: payload.id });
      if (!checkId) throw new UnauthorizedException('Not found user!');
      const match = await bcrypt.compare(payload.oldPassword, checkId.password);
      if (!match) throw new BadRequestException('Password not match!');
      const hashed = await bcrypt.hash(payload.newPassword, 10);
      checkId.password = hashed;
      await this.userRepository.save(checkId);

      return {
        success: true,
        message: 'Change password successfully',
      };
    } catch (error) {
      if (
        error instanceof UnauthorizedException ||
        error instanceof BadRequestException
      ) {
        throw error;
      }
      throw new InternalServerErrorException(
        error.message || 'Something went wrong!',
      );
    }
  }
}
