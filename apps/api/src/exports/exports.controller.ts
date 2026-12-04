import {
  Controller,
  Get,
  Query,
  UseGuards,
  Res,
} from "@nestjs/common";
import { ExportsService } from "./exports.service.js";
import { AccessTokenGuard } from "../auth/access-token.guard.js";
import { CurrentUser } from "../common/decorators/current-user.decorator.js";
import { AuthenticatedUser } from "../common/interfaces/authenticated-user.interface.js";
import { Response } from "express";

@Controller("exports")
@UseGuards(AccessTokenGuard)
export class ExportsController {
  constructor(private readonly exportsService: ExportsService) {}

  @Get("applications/csv")
  async exportApplicationsCSV(
    @CurrentUser() user: AuthenticatedUser,
    @Query("status") status?: string,
    @Res() res?: Response,
  ) {
    if (!res) {
      throw new Error("Response object is required");
    }

    const filters: Record<string, unknown> = {};
    if (status) filters.status = status;

    const csv = await this.exportsService.exportApplicationsCSV(user.id, filters);

    res.setHeader("Content-Type", "text/csv");
    res.setHeader("Content-Disposition", "attachment; filename=applications.csv");
    res.send(csv);
  }

  @Get("calendar/ics")
  async exportCalendarICS(
    @CurrentUser() user: AuthenticatedUser,
    @Res() res: Response,
  ) {
    const ics = await this.exportsService.exportCalendarICS(user.id);

    res.setHeader("Content-Type", "text/calendar");
    res.setHeader("Content-Disposition", "attachment; filename=jobtracker.ics");
    res.send(ics);
  }
}
