import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { CreateApplicationDto } from "./dto/create-application.dto.js";
import { UpdateApplicationDto } from "./dto/update-application.dto.js";
import { UpdateStatusDto } from "./dto/update-status.dto.js";
import { ApplicationQueryDto } from "./dto/application-query.dto.js";
import { ApplicationStatus } from "../generated/prisma/enums.js";

@Injectable()
export class ApplicationsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateApplicationDto) {
    const application = await this.prisma.application.create({
      data: {
        userId,
        jobTitle: dto.jobTitle,
        companyId: dto.companyId,
        contactId: dto.contactId,
        jobUrl: dto.jobUrl,
        status: dto.status ?? ApplicationStatus.APPLIED,
        source: dto.source,
        salaryMin: dto.salaryMin,
        salaryMax: dto.salaryMax,
        currency: dto.currency,
        location: dto.location,
        employmentType: dto.employmentType,
        description: dto.description,
        appliedAt: dto.appliedAt ? new Date(dto.appliedAt) : null,
        followUpAt: dto.followUpAt ? new Date(dto.followUpAt) : null,
      },
      include: {
        company: true,
        contact: true,
      },
    });

    return application;
  }

  async findAll(userId: string, query: ApplicationQueryDto) {
    const {
      search,
      status,
      companyId,
      contactId,
      employmentType,
      startDate,
      endDate,
      sortBy = "createdAt",
      sortOrder = "desc",
      page = 1,
      limit = 10,
    } = query;

    const skip = (page - 1) * limit;

    const where: any = { userId };

    if (search) {
      where.OR = [
        { jobTitle: { contains: search, mode: "insensitive" } },
        { company: { name: { contains: search, mode: "insensitive" } } },
      ];
    }

    if (status) where.status = status;
    if (companyId) where.companyId = companyId;
    if (contactId) where.contactId = contactId;
    if (employmentType) where.employmentType = employmentType;

    if (startDate || endDate) {
      where.appliedAt = {};
      if (startDate) where.appliedAt.gte = new Date(startDate);
      if (endDate) where.appliedAt.lte = new Date(endDate);
    }

    const [applications, total] = await this.prisma.$transaction([
      this.prisma.application.findMany({
        where,
        include: { company: true, contact: true },
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
      }),
      this.prisma.application.count({ where }),
    ]);

    return { applications, total, page, limit };
  }

  async findOne(userId: string, id: string) {
    const application = await this.prisma.application.findUnique({
      where: { id },
      include: {
        company: true,
        contact: true,
        tasks: true,
        reminders: true,
        documents: true,
        notes: true,
        stageHistory: { orderBy: { changedAt: "desc" } },
      },
    });

    if (!application) {
      throw new NotFoundException("Application not found");
    }

    if (application.userId !== userId) {
      throw new ForbiddenException("Access denied");
    }

    return application;
  }

  async update(userId: string, id: string, dto: UpdateApplicationDto) {
    await this.findOne(userId, id);

    const application = await this.prisma.application.update({
      where: { id },
      data: {
        ...(dto.jobTitle !== undefined && { jobTitle: dto.jobTitle }),
        ...(dto.companyId !== undefined && { companyId: dto.companyId }),
        ...(dto.contactId !== undefined && { contactId: dto.contactId }),
        ...(dto.jobUrl !== undefined && { jobUrl: dto.jobUrl }),
        ...(dto.status !== undefined && { status: dto.status }),
        ...(dto.source !== undefined && { source: dto.source }),
        ...(dto.salaryMin !== undefined && { salaryMin: dto.salaryMin }),
        ...(dto.salaryMax !== undefined && { salaryMax: dto.salaryMax }),
        ...(dto.currency !== undefined && { currency: dto.currency }),
        ...(dto.location !== undefined && { location: dto.location }),
        ...(dto.employmentType !== undefined && { employmentType: dto.employmentType }),
        ...(dto.description !== undefined && { description: dto.description }),
        ...(dto.appliedAt !== undefined && { appliedAt: new Date(dto.appliedAt) }),
        ...(dto.followUpAt !== undefined && { followUpAt: new Date(dto.followUpAt) }),
      },
      include: { company: true, contact: true },
    });

    return application;
  }

  async updateStatus(userId: string, id: string, dto: UpdateStatusDto) {
    const application = await this.findOne(userId, id);

    const fromStatus = application.status;

    return this.prisma.$transaction(async (tx) => {
      const updated = await tx.application.update({
        where: { id },
        data: { status: dto.status },
        include: { company: true, contact: true },
      });

      await tx.applicationStageHistory.create({
        data: {
          userId,
          applicationId: id,
          fromStatus,
          toStatus: dto.status,
          comment: dto.comment,
        },
      });

      return updated;
    });
  }

  async delete(userId: string, id: string) {
    await this.findOne(userId, id);

    await this.prisma.application.delete({ where: { id } });

    return { message: "Application deleted successfully" };
  }
}
