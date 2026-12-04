import { Module } from "@nestjs/common";
import { RemindersService } from "./reminders.service.js";
import { RemindersController } from "./reminders.controller.js";
import { RemindersScheduler } from "./reminders.scheduler.js";
import { AuthModule } from "../auth/auth.module.js";

@Module({
  imports: [AuthModule],
  providers: [RemindersService, RemindersScheduler],
  controllers: [RemindersController],
  exports: [RemindersService],
})
export class RemindersModule {}
