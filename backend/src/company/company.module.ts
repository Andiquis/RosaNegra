import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CompanyController } from './company.controller';
import { CompanyService } from './company.service';
import { Company } from './entities/company.entity';
import { Asistencia } from './entities/asistencia.entity';
import { CompanyJwtStrategy } from './guards/company-jwt.strategy';

@Module({
  imports: [
    TypeOrmModule.forFeature([Company, Asistencia]),
    PassportModule,
    ConfigModule,
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: configService.get('JWT_ACCESS_EXPIRATION') || '2d',
        },
      }),
    }),
  ],
  controllers: [CompanyController],
  providers: [CompanyService, CompanyJwtStrategy],
  exports: [CompanyService],
})
export class CompanyModule {}
