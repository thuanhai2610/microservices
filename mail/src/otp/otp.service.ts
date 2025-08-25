import { BadRequestException, Injectable } from "@nestjs/common";
import { InjectRepository } from "@nestjs/typeorm";
import { OtpUser } from "src/entities/otp.entities";
import { Repository } from "typeorm";

@Injectable()
export class OtpService{
   constructor(
        @InjectRepository(OtpUser)
              private otpRepository: Repository<OtpUser>,
   ){}
   
  async checkOtp(data: {email: string, code: string}){
      const record = await this.otpRepository.findOne({ where: {
        email: data.email, code: data.code
      }})
      if(!record) return {success: false, message: 'OTP NOT FOUND!'}
      this.otpRepository.delete({
         email: data.email,
         code: data.code
      });
      return {message: 'OTP FOUND!', success: true};
   }
}