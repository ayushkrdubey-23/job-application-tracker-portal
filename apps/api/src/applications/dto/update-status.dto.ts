import { IsEnum, IsOptional, IsString, MaxLength } from "class-validator";
import { ApplicationStatus } from "../../generated/prisma/enums.js";

export class UpdateStatusDto {
  @IsEnum(ApplicationStatus)
  status!: ApplicationStatus;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  comment?: string;
}
