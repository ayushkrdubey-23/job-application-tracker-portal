import {
  Injectable,
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service.js";

@Injectable()
export class AnalyticsService {
  constructor(private readonly prisma: PrismaService) {}

  async getOverview(userId: string) {
    const [total, byStatus, byMonth, tasks] = await this.prisma.$transaction([
      this.prisma.application.count({ where: { userId } }),
      this.prisma.application.groupBy({
        by: ["status"],
        where: { userId },
        _count: true,
      }),
      this.prisma.application.findMany({
        where: { userId },
        select: { appliedAt: true, status: true },
      }),
      this.prisma.task.count({ where: { userId, completed: true } }),
    ]);

    const totalTasks = await this.prisma.task.count({ where: { userId } });

    const statusMap: Record<string, number> = {};
    for (const item of byStatus) {
      statusMap[item.status] = item._count;
    }

    const applied = statusMap["APPLIED"] ?? 0;
    const interviews = (statusMap["OA"] ?? 0) + (statusMap["SCREEN"] ?? 0) + (statusMap["TECH"] ?? 0) + (statusMap["HM"] ?? 0);
    const offers = statusMap["OFFER"] ?? 0;
    const rejections = statusMap["REJECT"] ?? 0;
    const accepted = statusMap["ACCEPTED"] ?? 0;

    const successRate = total > 0 ? ((accepted / total) * 100).toFixed(2) : "0.00";

    const monthlyData: Record<string, number> = {};
    for (const app of byMonth) {
      if (app.appliedAt) {
        const key = app.appliedAt.toISOString().slice(0, 7);
        monthlyData[key] = (monthlyData[key] ?? 0) + 1;
      }
    }

    return {
      totalApplications: total,
      applied,
      interviews,
      offers,
      rejections,
      accepted,
      successRate: Number(successRate),
      pendingTasks: totalTasks > 0 ? totalTasks - tasks : 0,
      completedTasks: tasks,
      monthlyActivity: monthlyData,
      statusDistribution: statusMap,
    };
  }

  async getApplicationTrends(userId: string) {
    const applications = await this.prisma.application.findMany({
      where: { userId },
      select: { appliedAt: true, status: true },
      orderBy: { appliedAt: "asc" },
    });

    const monthly: Record<string, { total: number; byStatus: Record<string, number> }> = {};

    for (const app of applications) {
      if (!app.appliedAt) continue;
      const key = app.appliedAt.toISOString().slice(0, 7);

      if (!monthly[key]) {
        monthly[key] = { total: 0, byStatus: {} };
      }

      monthly[key].total += 1;
      monthly[key].byStatus[app.status] = (monthly[key].byStatus[app.status] ?? 0) + 1;
    }

    return monthly;
  }

  async getStatusDistribution(userId: string) {
    return this.prisma.application.groupBy({
      by: ["status"],
      where: { userId },
      _count: true,
    });
  }

  async getConversionMetrics(userId: string) {
    const [total, interviewed, offered, accepted] = await this.prisma.$transaction([
      this.prisma.application.count({ where: { userId } }),
      this.prisma.application.count({
        where: { userId, status: { in: ["OA", "SCREEN", "TECH", "HM", "OFFER", "ACCEPTED"] } },
      }),
      this.prisma.application.count({
        where: { userId, status: { in: ["OFFER", "ACCEPTED"] } },
      }),
      this.prisma.application.count({
        where: { userId, status: "ACCEPTED" },
      }),
    ]);

    return {
      total,
      interviewed,
      offered,
      accepted,
      applicationToInterview: total > 0 ? ((interviewed / total) * 100).toFixed(2) : "0.00",
      interviewToOffer: interviewed > 0 ? ((offered / interviewed) * 100).toFixed(2) : "0.00",
      offerToAcceptance: offered > 0 ? ((accepted / offered) * 100).toFixed(2) : "0.00",
    };
  }
}
