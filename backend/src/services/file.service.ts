// src/services/file.service.ts
import fs from 'fs';
import path from 'path';
import { PrismaClient } from '@prisma/client';

export class FileService {
  static async saveFileInfo(
    candidateId: number,
    file: Express.Multer.File,
    prisma: PrismaClient
  ) {
    const relativePath = `/uploads/candidates/${file.filename}`;
    
    return await prisma.document.create({
      data: {
        candidateId: candidateId,
        fileName: file.originalname,
        filePath: relativePath,
        fileType: file.mimetype,
        fileSize: file.size,
        documentType: 'CV'
      }
    });
  }

  static async deleteFile(filePath: string): Promise<void> {
    const absolutePath = path.join(__dirname, '../..', filePath);
    
    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
    }
  }

  static getAbsolutePath(relativePath: string): string {
    return path.join(__dirname, '../..', relativePath);
  }
}
