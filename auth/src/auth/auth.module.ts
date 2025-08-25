import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { ConfigModule } from '@nestjs/config';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';

@Module({
       imports: [ConfigModule.forRoot({isGlobal: true})],
    
})
export class AuthModule {
  controllers: [AuthController]
     providers: [AuthService, JwtService]
}
