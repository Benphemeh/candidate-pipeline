import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bullmq';
import { CandidatesController } from './candidates.controller';
import { CandidatesService } from './candidates.service';
import { CandidateProcessor, CANDIDATE_QUEUE } from './processors/candidate.processor';
import { StorageModule } from '../storage/storage.module';

@Module({
  imports: [
    BullModule.registerQueue({ name: CANDIDATE_QUEUE }),
    StorageModule,
  ],
  controllers: [CandidatesController],
  providers: [CandidatesService, CandidateProcessor],
})
export class CandidatesModule {}
