import { stringify } from "csv-stringify/sync";
import {
  Injectable,
  ForbiddenException,
  NotFoundException,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";

@Injectable()
export class ExportsService {
  constructor(private readonly prisma: PrismaService) {}

  async exportApplicationsCSV(userId: string, filters?: Record<string, unknown>) {
    const where: Record<string, unknown> = { userId, ...filters };

    const applications = await this.prisma.application.findMany({
      where,
      include: { company: true, contact: true },
      orderBy: { createdAt: "desc" },
    });

    const headers = [
      "id",
      "jobTitle",
      "company",
      "contact",
      "jobUrl",
      "status",
      "source",
      "salaryMin",
      "salaryMax",
      "currency",
      "location",
      "employmentType",
      "appliedAt",
      "followUpAt",
      "createdAt",
    ];

    const rows = applications.map((app) => [
      app.id,
      app.jobTitle,
      app.company?.name ?? "",
      app.contact ? `${app.contact.firstName} ${app.contact.lastName}` : "",
      app.jobUrl ?? "",
      app.status,
      app.source ?? "",
      app.salaryMin ?? "",
      app.salaryMax ?? "",
      app.currency ?? "",
      app.location ?? "",
      app.employmentType ?? "",
      app.appliedAt ?? "",
      app.followUpAt ?? "",
      app.createdAt,
    ]);

    return stringify([headers, ...rows], { header: false });
  }

  async exportCalendarICS(userId: string) {
    const applications = await this.prisma.application.findMany({
      where: { userId, followUpAt: { not: null } },
      include: { company: true },
      orderBy: { followUpAt: "asc" },
    });

    const tasks = await this.prisma.task.findMany({
      where: { userId, dueDate: { not: null } },
      orderBy: { dueDate: "asc" },
    });

    const lines: string[] = [];
    lines.push("BEGIN:VCALENDAR");
    lines.push("VERSION:2.0");
    lines.push("PRODID:-//Job Tracker Portal//Calendar Export//EN");
    lines.push("CALSCALE:GREGORIAN");
    lines.push("METHOD:PUBLISH");

    const now = new Date().toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    for (const app of applications) {
      if (!app.followUpAt) continue;
      const start = app.followUpAt.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
      const end = new Date(app.followUpAt.getTime() + 30 * 60000).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

      lines.push("BEGIN:VEVENT");
      lines.push(`UID:${app.id}@jobtracker`);
      lines.push(`DTSTAMP:${now}`);
      lines.push(`DTSTART:${start}`);
      lines.push(`DTEND:${end}`);
      lines.push(`SUMMARY:Follow up - ${app.jobTitle}`);
      lines.push(`DESCRIPTION:Follow up for application at ${app.company?.name ?? "Unknown Company"}`);
      lines.push("END:VEVENT");
    }

    for (const task of tasks) {
      if (!task.dueDate) continue;
      const start = task.dueDate.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
      const end = new Date(task.dueDate.getTime() + 60 * 60000).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

      lines.push("BEGIN:VEVENT");
      lines.push(`UID:${task.id}@jobtracker`);
      lines.push(`DTSTAMP:${now}`);
      lines.push(`DTSTART:${start}`);
      lines.push(`DTEND:${end}`);
      lines.push(`SUMMARY:Task - ${task.title}`);
      lines.push(`DESCRIPTION:${task.description ?? ""}`);
      lines.push("END:VEVENT");
    }

    lines.push("END:VCALENDAR");

    return lines.join("\r\n");
  }
}
