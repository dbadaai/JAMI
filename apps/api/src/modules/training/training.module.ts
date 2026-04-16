import { Module } from '@nestjs/common';
import { TrainingService } from './training.service';
import { TrainingProgramController, TrainingEnrollmentController } from './training.controller';

@Module({
  controllers: [TrainingProgramController, TrainingEnrollmentController],
  providers: [TrainingService],
  exports: [TrainingService],
})
export class TrainingModule {}
