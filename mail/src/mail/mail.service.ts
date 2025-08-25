import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { OtpUser } from 'src/entities/otp.entities';
import { Repository } from 'typeorm';
import * as nodemailer from 'nodemailer';
import { MailerService } from '@nestjs-modules/mailer';
@Injectable()
export class MailService {
    constructor(
        @InjectRepository(OtpUser)
        private otpRepository: Repository<OtpUser>,
        private mailService: MailerService
    ){}

    async generateOTP(email: string){
        const code = Math.floor(100000 + Math.random() * 900000).toString();
        await this.otpRepository.delete({email});
       const saveOtp = this.otpRepository.create({
            email,
            code,
            expiresAt: new Date(Date.now() + 10 * 60 *1000)
        });
        await this.otpRepository.save(saveOtp)
        await  this.sendMail(email, code)
        return code;
    }

    async sendMail(email: string, code: string){
       try {
         await this.mailService.sendMail({
             to: email,
             subject: 'Information code',
             template: './send-otp',
             context: {code},
         })
       } catch (error) {
        console.error('Send mail error:', error);
         throw new BadRequestException('Dont send OTP')
       }
    }
}
