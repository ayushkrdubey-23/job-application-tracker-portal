import { describe, it, expect, jest, beforeEach } from "@jest/globals";
import { Test, TestingModule } from "@nestjs/testing";
import { UnauthorizedException, ConflictException } from "@nestjs/common";
import { JwtService } from "@nestjs/jwt";
import * as bcrypt from "bcrypt";
import { AuthService } from "./auth.service.ts";
import { PrismaService } from "../prisma/prisma.service.ts";

describe("AuthService", () => {
  let service: AuthService;
  let mockPrismaService: any;
  let mockJwtService: any;

  beforeEach(async () => {
    mockPrismaService = {
      user: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      refreshToken: {
        findUnique: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
      },
      $transaction: (callback: any) => callback(mockPrismaService),
    };

    mockJwtService = {
      signAsync: jest.fn(),
      verifyAsync: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: PrismaService, useValue: mockPrismaService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    jest.clearAllMocks();
  });

  describe("register", () => {
    it("should create a new user and hash password", async () => {
      const dto = {
        email: "test@example.com",
        firstName: "Test",
        lastName: "User",
        password: "Password123!",
      };

      mockPrismaService.user.findUnique.mockResolvedValue(null);
      mockPrismaService.user.create.mockResolvedValue({
        id: "user-1",
        email: dto.email,
        firstName: dto.firstName,
        lastName: dto.lastName,
        createdAt: new Date(),
      });

      const result = await service.register(dto);

      // Verify passwordHash is not the plain password (proves hashing occurred)
      const createCall = mockPrismaService.user.create.mock.calls[0];
      expect(createCall[0].data.passwordHash).not.toBe(dto.password);
      expect(createCall[0].data.passwordHash).toBeDefined();
      expect(typeof createCall[0].data.passwordHash).toBe("string");
      expect(createCall[0].data.passwordHash.length).toBeGreaterThan(0);

      expect(result).toEqual({
        id: "user-1",
        email: dto.email,
        firstName: dto.firstName,
        lastName: dto.lastName,
        createdAt: expect.any(Date),
      });
    });

    it("should throw ConflictException for duplicate email", async () => {
      const dto = {
        email: "existing@example.com",
        firstName: "Test",
        lastName: "User",
        password: "Password123!",
      };

      mockPrismaService.user.findUnique.mockResolvedValue({
        id: "user-1",
        email: dto.email,
      });

      await expect(service.register(dto as any)).rejects.toThrow(
        ConflictException,
      );
    });
  });

  describe("login", () => {
    it("should authenticate user and return tokens", async () => {
      const dto = {
        email: "test@example.com",
        password: "Password123!",
      };

      const realHash = await bcrypt.hash("Password123!", 12);
      const user = {
        id: "user-1",
        email: dto.email,
        passwordHash: realHash,
        firstName: "Test",
        lastName: "User",
      };

      mockPrismaService.user.findUnique.mockResolvedValue(user);
      mockJwtService.signAsync.mockResolvedValue("access-token");

      const result = await service.login(dto as any);

      expect(result.user).toEqual({
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      });
      expect(result.accessToken).toBeDefined();
      expect(result.refreshToken).toBeDefined();
    });

    it("should throw UnauthorizedException for invalid password", async () => {
      const dto = {
        email: "test@example.com",
        password: "Password123!",
      };

      // Hash a DIFFERENT password so comparison will fail
      const wrongHash = await bcrypt.hash("different-password", 12);
      const user = {
        id: "user-1",
        email: dto.email,
        passwordHash: wrongHash,
      };

      mockPrismaService.user.findUnique.mockResolvedValue(user);

      await expect(service.login(dto as any)).rejects.toThrow(
        UnauthorizedException,
      );
    });
  });
});
