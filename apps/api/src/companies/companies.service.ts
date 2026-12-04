import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { CreateCompanyDto } from "./dto/create-company.dto.js";
import { UpdateCompanyDto } from "./dto/update-company.dto.js";
import { CompanyQueryDto } from "./dto/create-company.dto.js";

@Injectable()
export class CompaniesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateCompanyDto) {
    return this.prisma.company.create({
      data: { userId, ...dto },
    });
  }

  async findAll(userId: string, query: CompanyQueryDto) {
    const { search, page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    const where: any = { userId };

    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { industry: { contains: search, mode: "insensitive" } },
        { location: { contains: search, mode: "insensitive" } },
      ];
    }

    const [companies, total] = await this.prisma.$transaction([
      this.prisma.company.findMany({
        where,
        include: {
          _count: { select: { applications: true, contacts: true } },
        },
        orderBy: { updatedAt: "desc" },
        skip,
        take: limit,
      }),
      this.prisma.company.count({ where }),
    ]);

    return { companies, total, page, limit };
  }

  async findOne(userId: string, id: string) {
    const company = await this.prisma.company.findUnique({
      where: { id },
      include: {
        applications: {
          include: { contact: true },
          orderBy: { createdAt: "desc" },
        },
        contacts: true,
      },
    });

    if (!company) {
      throw new NotFoundException("Company not found");
    }

    if (company.userId !== userId) {
      throw new ForbiddenException("Access denied");
    }

    return company;
  }

  async update(userId: string, id: string, dto: UpdateCompanyDto) {
    await this.findOne(userId, id);

    return this.prisma.company.update({
      where: { id },
      data: { ...dto },
    });
  }

  async delete(userId: string, id: string) {
    await this.findOne(userId, id);

    await this.prisma.company.delete({ where: { id } });

    return { message: "Company deleted successfully" };
  }
}
