import { Body, Controller, Inject, Post, Res, UseGuards } from '@nestjs/common';

import { AuthService } from './auth.service';
import { AuthGuard } from 'src/guards/auth.guard';
import { JwtAuthGuard } from 'src/middlewares/jwt-auth.guard';

@Controller('auth')
export class AuthGatewayController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() data: any) {
    const result = await this.authService.register(data);
    return result;
  }

  @Post('verify_otp')
  async verifyOtp(@Body() data: any) {
    const result = await this.authService.verifyOtp(data);
    return result;
  }

   @Post('login')
  async login(@Body() data: any){
     const result = await this.authService.login(data);
     return result;
  }

  @Post('forgot_password')
  async forgotPassword(@Body() data: any){
    const result = await this.authService.forgotPassword(data);
    return result;
  }

  @Post('update_password')
  async updatePassword(@Body() data:any){
    const result = await this.authService.updatePassword(data);
    return result;
  }
  
  @UseGuards(JwtAuthGuard,AuthGuard)
  @Post('change_password')
  async change_password(@Body() data: any, @Res() req: any){
     const result = await this.authService.changePassword(data, req.user['userId']);
     return result;
  }
}
