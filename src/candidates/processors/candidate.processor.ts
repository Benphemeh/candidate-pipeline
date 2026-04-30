import { Processor, WorkerHost } from '@nestjs/bullmq';
import { Logger } from '@nestjs/common';
import { Job } from 'bullmq';
import { PrismaService } from '../../prisma/prisma.service';
import { ApplicationStatus } from '@prisma/client';

export const CANDIDATE_QUEUE = 'candidate-processing';

export interface CandidateJobPayload {
  candidateId: string;
  email: string;
  position: string;
  resumeUrl?: string;
}

@Processor(CANDIDATE_QUEUE)
export class CandidateProcessor extends WorkerHost {
  private readonly logger = new Logger(CandidateProcessor.name);

  constructor(private readonly prisma: PrismaService) {
    super();
  }

  async process(job: Job<CandidateJobPayload>): Promise<void> {
    const { candidateId, email, position } = job.data;

    this.logger.log(`Processing candidate job ${job.id} for ${email} — position: ${position}`);

    await this.prisma.candidate.update({
      where: { id: candidateId },
      data: { status: ApplicationStatus.PROCESSING },
    });

    await this.simulateProcessing();

    await this.prisma.candidate.update({
      where: { id: candidateId },
      data: {
        status: ApplicationStatus.PROCESSED,
        metadata: {
          processedAt: new Date().toISOString(),
          jobId: job.id,
          attempts: job.attemptsMade + 1,
        },
      },
    });

    this.logger.log(`Candidate ${candidateId} processed successfully`);
  }

  private simulateProcessing(): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, 1000));
  }
}
