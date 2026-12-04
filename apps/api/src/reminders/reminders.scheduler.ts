import {
  Injectable,
  Logger,
} from "@nestjs/common";
import { Cron } from "@nestjs/schedule";
import { RemindersService } from "./reminders.service.js";

@Injectable()
export class RemindersScheduler {
  private readonly logger = new Logger(RemindersScheduler.name);

  constructor(private readonly remindersService: RemindersService) {}

  @Cron("0 * * * *")
  async processDueReminders() {
    this.logger.log("Processing due reminders...");

    const dueReminders = await this.remindersService.getDueReminders();

    for (const reminder of dueReminders) {
      try {
        await this.remindersService.markProcessing(reminder.id);

        if (reminder.channel === "EMAIL") {
          this.logger.log(
            `Email reminder ${reminder.id} would be sent (email provider not configured).`,
          );
        }

        await this.remindersService.markSent(reminder.id);
        this.logger.log(`Reminder ${reminder.id} marked as sent`);
      } catch (error) {
        const retryCount = (reminder.retryCount ?? 0) + 1;
        await this.remindersService.markFailed(
          reminder.id,
          error instanceof Error ? error.message : String(error),
          retryCount,
        );
        this.logger.error(`Failed to process reminder ${reminder.id}: ${error}`);
      }
    }
  }
}
