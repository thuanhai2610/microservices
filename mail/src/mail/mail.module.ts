import { Module } from '@nestjs/common';
import { MailController } from './mail.controller';
import { MailerModule } from '@nestjs-modules/mailer';
import { join } from 'path';
import { HandlebarsAdapter } from '@nestjs-modules/mailer/dist/adapters/handlebars.adapter';
import { MailService } from './mail.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { OtpUser } from 'src/entities/otp.entities';
import { ConfigModule } from '@nestjs/config';
import { OtpService } from 'src/otp/otp.service';

@Module({
  imports: [ConfigModule.forRoot({isGlobal: true}),MailerModule.forRoot({
    transport: {
      host : 'smtp.gmail.com',
      port : 587,
      auth : {
        user: process.env.MAIL_USER,
        pass: process.env.MAIL_PASS
      },
    },
    defaults: {
      from : '"No Reply" <no-reply@gmail.com>',
    },
    template: {
      dir:join(process.cwd(), 'src', 'templates'),
      adapter: new HandlebarsAdapter(),
      options: {
        strict: false,
        allowProtoPropertiesByDefault: true,
          allowProtoMethodsByDefault: true,
      }
    }
  }), 

    TypeOrmModule.forFeature([OtpUser])],
  controllers: [MailController],
  providers: [MailService, OtpService]
})
export class MailModule {}
