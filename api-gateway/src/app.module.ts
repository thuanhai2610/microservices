import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { JwtModule } from '@nestjs/jwt';
import { AuthService } from './auth/auth.service';
import { AuthModule } from './auth/auth.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [ConfigModule.forRoot({isGlobal: true}),
    ClientsModule.register([
       {
      name: 'MESSAGE_SERVICE',
      transport: Transport.KAFKA,
      options: {
        client: {
          clientId: 'message',
          brokers: ['localhost:9092'],
        },
        consumer: {
          groupId: 'message-consumer',
        }
      }
    },
       {
      name: 'NOTIFICATION_SERVICE',
      transport: Transport.KAFKA,
      options: {
        client: {
          clientId: 'notification',
          brokers: ['localhost:9092'],
        },
        consumer: {
          groupId: 'notification-consumer',
        }
      }
    },
   
  ]),
      JwtModule.register({
      secret: `${process.env.JWT_SECRET}`,
      signOptions: {expiresIn: '1h'}
    }),
      AuthModule],
  controllers: [AppController],
  providers: [AppService],
  exports: [ClientsModule]
})
export class AppModule {}
