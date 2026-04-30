import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class CreateCandidateDto {
  @ApiProperty({ example: 'John Doe' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  fullName: string;

  @ApiProperty({ example: 'john@example.com' })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiPropertyOptional({ example: '+2347012345678' })
  @IsString()
  @IsOptional()
  phone?: string;

  @ApiProperty({ example: 'Backend Engineer' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  position: string;

  @ApiPropertyOptional({ example: 'I am passionate about...' })
  @IsString()
  @IsOptional()
  @MaxLength(2000)
  coverLetter?: string;

  @ApiPropertyOptional({ example: 'job-abc-123' })
  @IsString()
  @IsOptional()
  jobId?: string;
}
