import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { CreateTaskDto } from "./dto/create-task.dto.js";
import { UpdateTaskDto } from "./dto/create-task.dto.js";
import { TaskQueryDto } from "./dto/create-task.dto.js";
import { TaskPriority } from "../generated/prisma/enums.js";

@Injectable()
export class TasksService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateTaskDto) {
    if (dto.applicationId) {
      const app = await this.prisma.application.findUnique({
        where: { id: dto.applicationId },
      });
      if (!app || app.userId !== userId) {
        throw new ForbiddenException("Application not found or access denied");
      }
    }

    if (dto.contactId) {
      const contact = await this.prisma.contact.findUnique({
        where: { id: dto.contactId },
      });
      if (!contact || contact.userId !== userId) {
        throw new ForbiddenException("Contact not found or access denied");
      }
    }

    return this.prisma.task.create({
      data: {
        userId,
        title: dto.title,
        description: dto.description,
        dueDate: dto.dueDate ? new Date(dto.dueDate) : null,
        priority: dto.priority ?? TaskPriority.MEDIUM,
        applicationId: dto.applicationId,
        contactId: dto.contactId,
      },
    });
  }

  async findAll(userId: string, query: TaskQueryDto) {
    const { search, priority, completed, dueDateFrom, dueDateTo, page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    const where: any = { userId };

    if (search) {
      where.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    if (priority) where.priority = priority;
    if (completed !== undefined) where.completed = completed;

    if (dueDateFrom || dueDateTo) {
      where.dueDate = {};
      if (dueDateFrom) where.dueDate.gte = new Date(dueDateFrom);
      if (dueDateTo) where.dueDate.lte = new Date(dueDateTo);
    }

    const [tasks, total] = await this.prisma.$transaction([
      this.prisma.task.findMany({
        where,
        include: { application: true, contact: true },
        orderBy: { dueDate: "asc" },
        skip,
        take: limit,
      }),
      this.prisma.task.count({ where }),
    ]);

    return { tasks, total, page, limit };
  }

  async findOne(userId: string, id: string) {
    const task = await this.prisma.task.findUnique({ where: { id } });

    if (!task) {
      throw new NotFoundException("Task not found");
    }

    if (task.userId !== userId) {
      throw new ForbiddenException("Access denied");
    }

    return task;
  }

  async update(userId: string, id: string, dto: UpdateTaskDto) {
    await this.findOne(userId, id);

    return this.prisma.task.update({
      where: { id },
      data: {
        ...(dto.title !== undefined && { title: dto.title }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.dueDate !== undefined && { dueDate: new Date(dto.dueDate) }),
        ...(dto.priority !== undefined && { priority: dto.priority }),
        ...(dto.applicationId !== undefined && { applicationId: dto.applicationId }),
        ...(dto.contactId !== undefined && { contactId: dto.contactId }),
      },
    });
  }

  async complete(userId: string, id: string, completed: boolean) {
    const task = await this.findOne(userId, id);

    return this.prisma.task.update({
      where: { id },
      data: {
        completed,
        completedAt: completed ? new Date() : null,
      },
    });
  }

  async delete(userId: string, id: string) {
    await this.findOne(userId, id);

    await this.prisma.task.delete({ where: { id } });

    return { message: "Task deleted successfully" };
  }
}
