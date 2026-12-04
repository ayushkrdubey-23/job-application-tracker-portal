import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { CreateDocumentDto } from "./dto/create-document.dto.js";
import { DocumentQueryDto } from "./dto/create-document.dto.js";
import * as fs from "fs/promises";
import * as path from "path";
import * as crypto from "crypto";
import { DocumentType } from "../generated/prisma/enums.js";

const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
];

const MAX_FILE_SIZE = 10 * 1024 * 1024;

@Injectable()
export class DocumentsService {
  private readonly uploadsDir = path.resolve(process.cwd(), "uploads");

  constructor(private readonly prisma: PrismaService) {}

  async ensureUploadsDir() {
    await fs.mkdir(this.uploadsDir, { recursive: true });
  }

  async create(
    userId: string,
    dto: CreateDocumentDto,
    file: { buffer: Buffer; mimetype: string; size: number; originalname: string },
  ) {
    await this.ensureUploadsDir();

    if (!ALLOWED_MIME_TYPES.includes(file.mimetype)) {
      throw new Error(`Invalid file type: ${file.mimetype}`);
    }

    if (file.size > MAX_FILE_SIZE) {
      throw new Error(`File size exceeds ${MAX_FILE_SIZE / (1024 * 1024)}MB limit`);
    }

    if (dto.applicationId) {
      const app = await this.prisma.application.findUnique({ where: { id: dto.applicationId } });
      if (!app || app.userId !== userId) {
        throw new ForbiddenException("Application not found or access denied");
      }
    }

    const storageFileName = `${crypto.randomUUID()}${path.extname(file.originalname)}`;
    const storagePath = path.join(this.uploadsDir, storageFileName);

    await fs.writeFile(storagePath, file.buffer);

    const document = await this.prisma.document.create({
      data: {
        userId,
        applicationId: dto.applicationId,
        fileName: dto.fileName,
        storagePath,
        mimeType: file.mimetype,
        size: file.size,
        documentType: dto.documentType ?? DocumentType.OTHER,
      },
    });

    return document;
  }

  async findAll(userId: string, query: DocumentQueryDto) {
    const { applicationId, documentType, page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = { userId };

    if (applicationId) where.applicationId = applicationId;
    if (documentType) where.documentType = documentType;

    const [documents, total] = await this.prisma.$transaction([
      this.prisma.document.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
      }),
      this.prisma.document.count({ where }),
    ]);

    return { documents, total, page, limit };
  }

  async findOne(userId: string, id: string) {
    const document = await this.prisma.document.findUnique({ where: { id } });

    if (!document) {
      throw new NotFoundException("Document not found");
    }

    if (document.userId !== userId) {
      throw new ForbiddenException("Access denied");
    }

    return document;
  }

  async getFilePath(userId: string, id: string) {
    const document = await this.findOne(userId, id);

    const exists = await fs
      .access(document.storagePath)
      .then(() => true)
      .catch(() => false);

    if (!exists) {
      throw new NotFoundException("File not found on disk");
    }

    return { document, filePath: document.storagePath };
  }

  async delete(userId: string, id: string) {
    const document = await this.findOne(userId, id);

    try {
      await fs.unlink(document.storagePath);
    } catch {
      // File may already be missing
    }

    await this.prisma.document.delete({ where: { id } });

    return { message: "Document deleted successfully" };
  }
}
