import { BadRequestException, Controller } from '@nestjs/common';
import { MailService } from './mail.service';
import { EventPattern, MessagePattern, Payload } from '@nestjs/microservices';
import { OtpService } from 'src/otp/otp.service';

@Controller('mail')
export class MailController {
  constructor(private readonly mailService: MailService,
    private readonly otpService: OtpService
  ) {}

  @EventPattern('user.verifyOtp')
  async verifyOtp(@Payload() data: { email: string }) {
    try {
      const result = await this.mailService.generateOTP(data.email);
      return { success: true, result };
    } catch (error) {
        console.error(error);
        throw new BadRequestException('Dont send otp mail ')
    }
  }

  @MessagePattern('checkOtp')
  async checkOtp(@Payload() data : {email: string, code: string}){
    const result = await this.otpService.checkOtp(data);
    return result;
  }
}
