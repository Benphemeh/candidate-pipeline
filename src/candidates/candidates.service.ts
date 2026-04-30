import {
  BadRequestException,
  ConflictException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';
import { PrismaService } from '../prisma/prisma.service';
import { StorageService } from '../storage/storage.service';
import { CreateCandidateDto } from './dto/create-candidate.dto';
import { CANDIDATE_QUEUE, CandidateJobPayload } from './processors/candidate.processor';
import { ApplicationStatus } from '@prisma/client';
import { v4 as uuidv4 } from 'uuid';


@Injectable()
export class CandidatesService {
  private readonly logger = new Logger(CandidatesService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly storageService: StorageService,
    @InjectQueue(CANDIDATE_QUEUE) private readonly candidateQueue: Queue,
  ) {}

  async apply(dto: CreateCandidateDto, file?: Express.Multer.File) {
    const existing = await this.prisma.candidate.findUnique({
      where: { email: dto.email },
    });
    if (existing) {
      throw new ConflictException('A candidate with this email has already applied');
    }

    let resumeUrl: string | undefined;
    if (file) {
      const uploaded = await this.storageService.upload(file, 'resumes');
      resumeUrl = uploaded.url;
    }

    const candidate = await this.prisma.candidate.create({
      data: {
        fullName: dto.fullName,
        email: dto.email,
        phone: dto.phone,
        position: dto.position,
        coverLetter: dto.coverLetter,
        jobId: dto.jobId,
        resumeUrl,
        status: ApplicationStatus.PENDING,
      },
    });

    const jobPayload: CandidateJobPayload = {
      candidateId: candidate.id,
      email: candidate.email,
      position: candidate.position,
      resumeUrl: candidate.resumeUrl ?? undefined,
    };

    await this.candidateQueue.add('process-candidate', jobPayload, {
      jobId: `job-${uuidv4()}`,
      attempts: 3,
      backoff: { type: 'exponential', delay: 2000 },
      removeOnComplete: { count: 100 },
      removeOnFail: { count: 50 },
    });

    this.logger.log(`Candidate ${candidate.id} created and job queued`);

    return {
      id: candidate.id,
      status: candidate.status,
      message: 'Application submitted successfully. Processing will begin shortly.',
    };
  }

  async findById(id: string) {
    const candidate = await this.prisma.candidate.findUnique({
      where: { id },
    });
    if (!candidate) throw new NotFoundException('Candidate not found');
    return candidate;
  }

  async findAll(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.prisma.candidate.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.candidate.count(),
    ]);

    return {
      data,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async getQueueStats() {
    const [waiting, active, completed, failed] = await Promise.all([
      this.candidateQueue.getWaitingCount(),
      this.candidateQueue.getActiveCount(),
      this.candidateQueue.getCompletedCount(),
      this.candidateQueue.getFailedCount(),
    ]);

    return { waiting, active, completed, failed };
  }
}
