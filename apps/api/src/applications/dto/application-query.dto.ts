import {
  IsString,
  IsOptional,
  IsUUID,
  IsEnum,
  IsDateString,
} from "class-validator";
import { Transform } from "class-transformer";
import { ApplicationStatus } from "../../generated/prisma/enums.js";

export class ApplicationQueryDto {
  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsEnum(ApplicationStatus)
  status?: ApplicationStatus;

  @IsOptional()
  @IsUUID()
  companyId?: string;

  @IsOptional()
  @IsUUID()
  contactId?: string;

  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsOptional()
  @IsString()
  employmentType?: string;

  @IsOptional()
  @IsDateString()
  startDate?: string;

  @IsOptional()
  @IsDateString()
  endDate?: string;

  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsOptional()
  @IsString()
  sortBy?: string;

  @Transform(({ value }) => (typeof value === "string" ? value.trim() : value))
  @IsOptional()
  @IsString()
  sortOrder?: "asc" | "desc";

  @Transform(({ value }) => (typeof value === "string" ? parseInt(value, 10) : value))
  @IsOptional()
  page?: number;

  @Transform(({ value }) => (typeof value === "string" ? parseInt(value, 10) : value))
  @IsOptional()
  limit?: number;
}
