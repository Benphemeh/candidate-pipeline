import { Injectable, Logger } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import { ConfigService } from '@nestjs/config';

export interface UploadResult {
  key: string;
  url: string;
  size: number;
  mimetype: string;
}

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);
  private readonly uploadDir: string;

  constructor(private readonly configService: ConfigService) {
    this.uploadDir = this.configService.get<string>('UPLOAD_DIR', './uploads');
    if (!fs.existsSync(this.uploadDir)) {
      fs.mkdirSync(this.uploadDir, { recursive: true });
    }
  }

  async upload(file: Express.Multer.File, folder = 'resumes'): Promise<UploadResult> {
    const timestamp = Date.now();
    const ext = path.extname(file.originalname);
    const key = `${folder}/${timestamp}-${Math.random().toString(36).slice(2)}${ext}`;
    const dest = path.join(this.uploadDir, key);

    fs.mkdirSync(path.dirname(dest), { recursive: true });
    fs.writeFileSync(dest, file.buffer);

    this.logger.log(`File uploaded: ${key} (${file.size} bytes)`);

    return {
      key,
      url: `/uploads/${key}`,
      size: file.size,
      mimetype: file.mimetype,
    };
  }

  async delete(key: string): Promise<void> {
    const filePath = path.join(this.uploadDir, key);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
      this.logger.log(`File deleted: ${key}`);
    }
  }
}
