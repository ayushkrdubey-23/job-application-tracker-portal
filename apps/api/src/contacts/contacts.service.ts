import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { CreateContactDto } from "./dto/create-contact.dto.js";
import { UpdateContactDto } from "./dto/update-contact.dto.js";
import { ContactQueryDto } from "./dto/create-contact.dto.js";

@Injectable()
export class ContactsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateContactDto) {
    if (dto.companyId) {
      const company = await this.prisma.company.findUnique({
        where: { id: dto.companyId },
      });

      if (!company || company.userId !== userId) {
        throw new ForbiddenException("Company not found or access denied");
      }
    }

    return this.prisma.contact.create({
      data: { userId, ...dto },
      include: { company: true },
    });
  }

  async findAll(userId: string, query: ContactQueryDto) {
    const { search, companyId, page = 1, limit = 10 } = query;
    const skip = (page - 1) * limit;

    const where: any = { userId };

    if (search) {
      where.OR = [
        { firstName: { contains: search, mode: "insensitive" } },
        { lastName: { contains: search, mode: "insensitive" } },
        { email: { contains: search, mode: "insensitive" } },
        { role: { contains: search, mode: "insensitive" } },
      ];
    }

    if (companyId) where.companyId = companyId;

    const [contacts, total] = await this.prisma.$transaction([
      this.prisma.contact.findMany({
        where,
        include: { company: true },
        orderBy: { updatedAt: "desc" },
        skip,
        take: limit,
      }),
      this.prisma.contact.count({ where }),
    ]);

    return { contacts, total, page, limit };
  }

  async findOne(userId: string, id: string) {
    const contact = await this.prisma.contact.findUnique({
      where: { id },
      include: { company: true, applications: true, tasks: true, notes: true },
    });

    if (!contact) {
      throw new NotFoundException("Contact not found");
    }

    if (contact.userId !== userId) {
      throw new ForbiddenException("Access denied");
    }

    return contact;
  }

  async update(userId: string, id: string, dto: UpdateContactDto) {
    const contact = await this.findOne(userId, id);

    if (dto.companyId && dto.companyId !== contact.companyId) {
      const company = await this.prisma.company.findUnique({
        where: { id: dto.companyId },
      });

      if (!company || company.userId !== userId) {
        throw new ForbiddenException("Company not found or access denied");
      }
    }

    return this.prisma.contact.update({
      where: { id },
      data: { ...dto },
      include: { company: true },
    });
  }

  async delete(userId: string, id: string) {
    await this.findOne(userId, id);

    await this.prisma.contact.delete({ where: { id } });

    return { message: "Contact deleted successfully" };
  }
}
