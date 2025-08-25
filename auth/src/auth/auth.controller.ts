import { ConflictException, Controller } from '@nestjs/common';
import { AuthService } from './auth.service';
import { EventPattern, MessagePattern, Payload } from '@nestjs/microservices';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @MessagePattern('auth.register')
  async register(@Payload() data: any) {
    try {
      const user = await this.authService.register(data);

      return { success: true, user };
    } catch (error) {
      return {
        success: false,
        status: 'error',
        message:
          error instanceof ConflictException
            ? error.message
            : 'Internal server error',
      };
    }
  }
   
  @MessagePattern('auth.verifyOtp')
  async verifyOTP(@Payload() data: {email: string, code: string}){
    try {
      const result = await this.authService.verifyOTP(data);
      return result;
    } catch (error) {
      return {
        success: false,
        message: error
      }
    }
  }

  @MessagePattern('auth.login')
  async login(@Payload() data : {email: string, password: string}){
    try {
      const result = await this.authService.login(data);
      return {success: true,data: result};
    } catch (error) {
      return {success: false, message: error.message}
    }
  }

  @MessagePattern('auth.checkotp')
  async checkotp(@Payload() data: {email: string, code: string , newPassword: string}){
  try {
    const result = await this.authService.checkOtp(data);
    if (!result.success) {
      return {
        success: false,
        message: result.message
      };
    }

    return {
      success: true,
      message: result.message
    };

  } catch (error) {
    return {
      success: false,
      message: error.message
    };
  }
  }

  @MessagePattern('auth.changepassword')
  async changePassword(payload: {oldPassword: string, newPassword: string, id: string}){
    try {
     const result = await this.authService.changePassword(payload);
     if(!result.success) return {sucess: false, message: result.message}
     return {success: true, message: result.message}
    } catch (error) {
       return {success: false, message: error.message}
    }
  }
}
