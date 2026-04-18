import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ScheduleModule } from '@nestjs/schedule';
import { CleanupService } from './cleanup.service';
import { User } from '../users/entities/user.entity';
import { VerificationCode } from '../users/entities/verification-code.entity';

@Module({
  imports: [
    TypeOrmModule.forFeature([User, VerificationCode]),
    ScheduleModule.forRoot(),
  ],
  providers: [CleanupService],
  exports: [CleanupService],
})
export class CleanupModule {}
