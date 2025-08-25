import { Inject, Injectable } from '@nestjs/common';
import { ClientKafka } from '@nestjs/microservices';
import { firstValueFrom, lastValueFrom } from 'rxjs';

@Injectable()
export class AuthService {
  constructor(
    @Inject('AUTH_SERVICE') private readonly auth: ClientKafka,
    @Inject('MAIL_SERVICE') private readonly mailClient: ClientKafka,
  ) {}

  async onModuleInit() {
    this.auth.subscribeToResponseOf('auth.register');
    this.auth.subscribeToResponseOf('auth.login');
    this.auth.subscribeToResponseOf('auth.verifyOtp');
    this.auth.subscribeToResponseOf('auth.checkotp');
    this.auth.subscribeToResponseOf('auth.changepassword');
    this.mailClient.subscribeToResponseOf('user.verifyOtp');
    this.mailClient.connect();
    await this.auth.connect();
  }

  async register(data: any) {
    const user = await firstValueFrom(this.auth.send('auth.register', data));
    return user;
  }

  async verifyOtp(data: any) {
    const result = await firstValueFrom(this.auth.send('auth.verifyOtp', data));
    return result;
  }

  async login(data: { email: string; password: string }) {
    const user = await firstValueFrom(this.auth.send('auth.login', data));
    if (user.success === false) {
      return user.message;
    }
    return user;
  }

  async forgotPassword(email: string) {
    const result = await firstValueFrom(
      this.mailClient.emit('user.verifyOtp', email),
    );
    return result;
  }

  async updatePassword(data: {
    email: string;
    code: string;
    newPassword: string;
  }) {
    const result = await firstValueFrom(this.auth.send('auth.checkotp', data));
    if (result.success === true) {
      return result.message;
    }
    return result.message;
  }

  async changePassword(
    data: { oldPassword: string; newPassword: string },
    id: string,
  ) {
    const payload = { ...data, id };
    const result = await firstValueFrom(
      this.auth.send('auth.changepassword', payload),
    );
    if (result.success === true) {
      return result.message;
    }
    return result.message;
  }
}
