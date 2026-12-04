import { parse } from "csv-parse/sync";
import { stringify } from "csv-stringify/sync";
import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";
import { ApplicationsService } from "../applications/applications.service.js";

export interface ImportPreview {
  valid: Array<{ row: number; data: Record<string, unknown> }>;
  invalid: Array<{ row: number; errors: string[]; data: Record<string, unknown> }>;
  totalRows: number;
}

@Injectable()
export class ImportsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly applicationsService: ApplicationsService,
  ) {}

  async previewCSV(userId: string, fileBuffer: Buffer): Promise<ImportPreview> {
    const content = fileBuffer.toString("utf8");
    const records: Array<Record<string, unknown>> = parse(content, {
      columns: true,
      skip_empty_lines: true,
      trim: true,
    });

    const valid: ImportPreview["valid"] = [];
    const invalid: ImportPreview["invalid"] = [];

    records.forEach((record, index) => {
      const row = index + 2;
      const errors: string[] = [];
      const data = record as Record<string, unknown>;

      if (!data.jobTitle || String(data.jobTitle).trim() === "") {
        errors.push("jobTitle is required");
      }

      if (data.salaryMin && isNaN(Number(data.salaryMin))) {
        errors.push("salaryMin must be a number");
      }

      if (data.salaryMax && isNaN(Number(data.salaryMax))) {
        errors.push("salaryMax must be a number");
      }

      if (data.status && !["SAVED", "APPLIED", "OA", "SCREEN", "TECH", "HM", "OFFER", "REJECT", "ACCEPTED"].includes(String(data.status))) {
        errors.push("Invalid status");
      }

      if (errors.length > 0) {
        invalid.push({ row, errors, data });
      } else {
        valid.push({ row, data });
      }
    });

    return { valid, invalid, totalRows: records.length };
  }

  async importCSV(userId: string, fileBuffer: Buffer) {
    const preview = await this.previewCSV(userId, fileBuffer);

    if (preview.invalid.length > 0) {
      throw new BadRequestException({
        message: "Some rows failed validation",
        invalid: preview.invalid,
      });
    }

    const results = [];

    for (const item of preview.valid) {
      const data = item.data as Record<string, string>;
      const application = await this.applicationsService.create(userId, {
        jobTitle: data.jobTitle || "",
        companyId: data.companyId || undefined,
        contactId: data.contactId || undefined,
        jobUrl: data.jobUrl || undefined,
        status: (data.status as any) || "APPLIED",
        source: data.source || undefined,
        salaryMin: data.salaryMin ? parseInt(data.salaryMin, 10) : undefined,
        salaryMax: data.salaryMax ? parseInt(data.salaryMax, 10) : undefined,
        currency: data.currency || "INR",
        location: data.location || undefined,
        employmentType: data.employmentType || undefined,
        description: data.description || undefined,
        appliedAt: data.appliedAt || undefined,
        followUpAt: data.followUpAt || undefined,
      });
      results.push(application);
    }

    return { imported: results.length, applications: results };
  }
}
