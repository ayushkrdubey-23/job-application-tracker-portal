import { describe, it, expect, jest, beforeEach } from "@jest/globals";
import { Test, TestingModule } from "@nestjs/testing";
import { NotFoundException, ForbiddenException } from "@nestjs/common";
import { ApplicationsService } from "./applications.service.ts";
import { PrismaService } from "../prisma/prisma.service.ts";
import { CreateApplicationDto } from "./dto/create-application.dto.ts";
import { UpdateStatusDto } from "./dto/update-status.dto.ts";
import { ApplicationQueryDto } from "./dto/application-query.dto.ts";
import { ApplicationStatus } from "../generated/prisma/enums.ts";

describe("ApplicationsService", () => {
  let service: ApplicationsService;
  let mockPrismaService: any;

  beforeEach(async () => {
    mockPrismaService = {
      application: {
        create: jest.fn(),
        findMany: jest.fn(),
        count: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
      $transaction: jest.fn(async (arg: any) => {
        if (Array.isArray(arg)) {
          return Promise.all(arg.map((p: any) => p));
        }
        const tx = {
          application: {
            update: jest.fn().mockResolvedValue({ id: "app-1", status: "SCREEN" }),
          },
          applicationStageHistory: {
            create: jest.fn().mockResolvedValue({ id: "hist-1" }),
          },
        };
        return arg(tx);
      }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ApplicationsService,
        { provide: PrismaService, useValue: mockPrismaService },
      ],
    }).compile();

    service = module.get<ApplicationsService>(ApplicationsService);
    jest.clearAllMocks();
  });

  describe("create", () => {
    it("should create a new application", async () => {
      const userId = "user-1";
      const dto: CreateApplicationDto = {
        jobTitle: "Senior Developer",
        companyId: "company-1",
        status: ApplicationStatus.APPLIED,
        source: "LinkedIn",
      };

      mockPrismaService.application.create.mockResolvedValue({
        id: "app-1",
        userId,
        ...dto,
      });

      const result = await service.create(userId, dto);

      expect(mockPrismaService.application.create).toHaveBeenCalledWith({
        data: {
          userId,
          jobTitle: dto.jobTitle,
          companyId: dto.companyId,
          contactId: undefined,
          jobUrl: undefined,
          status: dto.status,
          source: dto.source,
          salaryMin: undefined,
          salaryMax: undefined,
          currency: undefined,
          location: undefined,
          employmentType: undefined,
          description: undefined,
          appliedAt: null,
          followUpAt: null,
        },
        include: {
          company: true,
          contact: true,
        },
      });
      expect(result).toEqual({
        id: "app-1",
        userId,
        ...dto,
      });
    });
  });

  describe("findAll", () => {
    it("should return paginated applications for user", async () => {
      const userId = "user-1";
      const query: ApplicationQueryDto = { page: 1, limit: 10 };

      mockPrismaService.application.findMany.mockResolvedValue([
        { id: "app-1", userId, jobTitle: "Developer" },
      ]);
      mockPrismaService.application.count.mockResolvedValue(1);

      const result = await service.findAll(userId, query);

      expect(result.applications).toHaveLength(1);
      expect(result.total).toBe(1);
      expect(result.page).toBe(1);
      expect(result.limit).toBe(10);
    });
  });

  describe("findOne", () => {
    it("should return application if owned by user", async () => {
      const userId = "user-1";
      const appId = "app-1";

      mockPrismaService.application.findUnique.mockResolvedValue({
        id: appId,
        userId,
        jobTitle: "Developer",
      });

      const result = await service.findOne(userId, appId);

      expect(result).toEqual({
        id: appId,
        userId,
        jobTitle: "Developer",
      });
    });

    it("should throw NotFoundException if application does not exist", async () => {
      mockPrismaService.application.findUnique.mockResolvedValue(null);

      await expect(
        service.findOne("user-1", "app-1"),
      ).rejects.toThrow(NotFoundException);
    });

    it("should throw ForbiddenException if application belongs to another user", async () => {
      mockPrismaService.application.findUnique.mockResolvedValue({
        id: "app-1",
        userId: "other-user",
      });

      await expect(
        service.findOne("user-1", "app-1"),
      ).rejects.toThrow(ForbiddenException);
    });
  });

  describe("updateStatus", () => {
    it("should update status and create stage history in transaction", async () => {
      const userId = "user-1";
      const appId = "app-1";
      const dto: UpdateStatusDto = {
        status: ApplicationStatus.SCREEN,
        comment: "Moved to screening",
      };

      const existingApp = {
        id: appId,
        userId,
        status: ApplicationStatus.APPLIED,
      };

      mockPrismaService.application.findUnique.mockResolvedValue(existingApp);

      const result = await service.updateStatus(userId, appId, dto);

      expect(result.status).toBe(dto.status);
      expect(mockPrismaService.$transaction).toHaveBeenCalled();
    });
  });
});
