import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { CreateNoteDto } from "./dto/create-note.dto.js";
import { UpdateNoteDto } from "./dto/create-note.dto.js";
import { NoteQueryDto } from "./dto/create-note.dto.js";

@Injectable()
export class NotesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateNoteDto) {
    if (dto.applicationId) {
      const app = await this.prisma.application.findUnique({ where: { id: dto.applicationId } });
      if (!app || app.userId !== userId) {
        throw new ForbiddenException("Application not found or access denied");
      }
    }

    if (dto.contactId) {
      const contact = await this.prisma.contact.findUnique({ where: { id: dto.contactId } });
      if (!contact || contact.userId !== userId) {
        throw new ForbiddenException("Contact not found or access denied");
      }
    }

    return this.prisma.note.create({
      data: { userId, ...dto },
    });
  }

  async findAll(userId: string, query: NoteQueryDto) {
    const { applicationId, contactId, page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    const where: Record<string, unknown> = { userId };

    if (applicationId) where.applicationId = applicationId;
    if (contactId) where.contactId = contactId;

    const [notes, total] = await this.prisma.$transaction([
      this.prisma.note.findMany({
        where,
        orderBy: { updatedAt: "desc" },
        skip,
        take: limit,
      }),
      this.prisma.note.count({ where }),
    ]);

    return { notes, total, page, limit };
  }

  async findOne(userId: string, id: string) {
    const note = await this.prisma.note.findUnique({ where: { id } });

    if (!note) {
      throw new NotFoundException("Note not found");
    }

    if (note.userId !== userId) {
      throw new ForbiddenException("Access denied");
    }

    return note;
  }

  async update(userId: string, id: string, dto: UpdateNoteDto) {
    await this.findOne(userId, id);

    return this.prisma.note.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.content !== undefined && { content: dto.content }),
      },
    });
  }

  async delete(userId: string, id: string) {
    await this.findOne(userId, id);

    await this.prisma.note.delete({ where: { id } });

    return { message: "Note deleted successfully" };
  }
}
