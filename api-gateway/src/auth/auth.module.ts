import { Module } from '@nestjs/common';
import { AuthGatewayController } from './auth.controller';
import { AuthService } from './auth.service';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { AppModule } from 'src/app.module';

@Module({
  imports: [
    ClientsModule.register([
    {name: 'AUTH_SERVICE',
       transport: Transport.KAFKA,
       options: {
        client: {
          clientId: 'auth-client',
          brokers: ['localhost:9092'],
        },
        consumer: {
          groupId: 'auth-gateway-consumer',
          allowAutoTopicCreation: true,
        }
       }
    },
    {
      name: 'MAIL_SERVICE',
      transport: Transport.KAFKA,
      options: {
        client: {
          clientId: 'mail',
          brokers: ['localhost:9092'],
        },
        consumer: {
          groupId: 'mail-gateway-consumer',
        }
      }
    },
  ]), 
],
  controllers: [AuthGatewayController ],
  providers: [AuthService],
  exports: [AuthService]
})
export class AuthModule {}
