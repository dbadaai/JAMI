import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { JamiAuthGuard } from './guards/jami-auth.guard';

@Module({
  controllers: [AuthController],
  providers: [JamiAuthGuard],
  exports: [JamiAuthGuard]
})
export class AuthModule {}
