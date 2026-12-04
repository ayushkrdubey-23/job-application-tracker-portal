import {
  Controller,
  Get,
  Query,
  UseGuards,
} from "@nestjs/common";
import { AnalyticsService } from "./analytics.service.js";
import { AccessTokenGuard } from "../auth/access-token.guard.js";
import { CurrentUser } from "../common/decorators/current-user.decorator.js";
import { AuthenticatedUser } from "../common/interfaces/authenticated-user.interface.js";

@Controller("analytics")
@UseGuards(AccessTokenGuard)
export class AnalyticsController {
  constructor(private readonly analyticsService: AnalyticsService) {}

  @Get("overview")
  overview(@CurrentUser() user: AuthenticatedUser) {
    return this.analyticsService.getOverview(user.id);
  }

  @Get("trends")
  trends(@CurrentUser() user: AuthenticatedUser) {
    return this.analyticsService.getApplicationTrends(user.id);
  }

  @Get("status-distribution")
  statusDistribution(@CurrentUser() user: AuthenticatedUser) {
    return this.analyticsService.getStatusDistribution(user.id);
  }

  @Get("conversion")
  conversion(@CurrentUser() user: AuthenticatedUser) {
    return this.analyticsService.getConversionMetrics(user.id);
  }
}
