import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { CreateReminderDto } from "./dto/create-reminder.dto.js";
import { UpdateReminderDto } from "./dto/create-reminder.dto.js";
import { ReminderQueryDto } from "./dto/create-reminder.dto.js";
import { ReminderStatus } from "../generated/prisma/enums.js";

@Injectable()
export class RemindersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateReminderDto) {
    if (dto.taskId) {
      const task = await this.prisma.task.findUnique({ where: { id: dto.taskId } });
      if (!task || task.userId !== userId) {
        throw new ForbiddenException("Task not found or access denied");
      }
    }

    if (dto.applicationId) {
      const app = await this.prisma.application.findUnique({ where: { id: dto.applicationId } });
      if (!app || app.userId !== userId) {
        throw new ForbiddenException("Application not found or access denied");
      }
    }

    return this.prisma.reminder.create({
      data: {
        userId,
        title: dto.title,
        message: dto.message,
        dueAt: new Date(dto.dueAt),
        channel: dto.channel ?? "IN_APP",
        taskId: dto.taskId,
        applicationId: dto.applicationId,
      },
    });
  }

  async findAll(userId: string, query: ReminderQueryDto) {
    const { search, status, channel, dueFrom, dueTo, page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    const where: any = { userId };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { message: { contains: search, mode: "insensitive" } },
      ];
    }

    if (status) where.status = status;
    if (channel) where.channel = channel;

    if (dueFrom || dueTo) {
      where.dueAt = {};
      if (dueFrom) where.dueAt.gte = new Date(dueFrom);
      if (dueTo) where.dueAt.lte = new Date(dueTo);
    }

    const [reminders, total] = await this.prisma.$transaction([
      this.prisma.reminder.findMany({
        where,
        include: { task: true, application: true },
        orderBy: { dueAt: "asc" },
        skip,
        take: limit,
      }),
      this.prisma.reminder.count({ where }),
    ]);

    return { reminders, total, page, limit };
  }

  async findOne(userId: string, id: string) {
    const reminder = await this.prisma.reminder.findUnique({ where: { id } });

    if (!reminder) {
      throw new NotFoundException("Reminder not found");
    }

    if (reminder.userId !== userId) {
      throw new ForbiddenException("Access denied");
    }

    return reminder;
  }

  async update(userId: string, id: string, dto: UpdateReminderDto) {
    await this.findOne(userId, id);

    return this.prisma.reminder.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.message !== undefined && { message: dto.message }),
        ...(dto.dueAt !== undefined && { dueAt: new Date(dto.dueAt) }),
        ...(dto.status !== undefined && { status: dto.status }),
        ...(dto.channel !== undefined && { channel: dto.channel }),
      },
    });
  }

  async dismiss(userId: string, id: string) {
    await this.findOne(userId, id);

    return this.prisma.reminder.update({
      where: { id },
      data: { status: ReminderStatus.CANCELLED },
    });
  }

  async delete(userId: string, id: string) {
    await this.findOne(userId, id);

    await this.prisma.reminder.delete({ where: { id } });

    return { message: "Reminder deleted successfully" };
  }

  async getDueReminders() {
    const now = new Date();
    return this.prisma.reminder.findMany({
      where: {
        status: "PENDING",
        dueAt: { lte: now },
      },
      include: { user: true },
    });
  }

  async markProcessing(id: string) {
    return this.prisma.reminder.update({
      where: { id },
      data: { status: "PROCESSING" },
    });
  }

  async markSent(id: string) {
    return this.prisma.reminder.update({
      where: { id },
      data: { status: "SENT", sentAt: new Date() },
    });
  }

  async markFailed(id: string, error: string, retryCount: number) {
    return this.prisma.reminder.update({
      where: { id },
      data: {
        status: "FAILED",
        retryCount,
        lastError: error,
      },
    });
  }
}
