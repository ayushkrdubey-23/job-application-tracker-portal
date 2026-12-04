import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from "@nestjs/common";
import { RemindersService } from "./reminders.service.js";
import { CreateReminderDto } from "./dto/create-reminder.dto.js";
import { UpdateReminderDto } from "./dto/create-reminder.dto.js";
import { ReminderQueryDto } from "./dto/create-reminder.dto.js";
import { AccessTokenGuard } from "../auth/access-token.guard.js";
import { CurrentUser } from "../common/decorators/current-user.decorator.js";
import { AuthenticatedUser } from "../common/interfaces/authenticated-user.interface.js";

@Controller("reminders")
@UseGuards(AccessTokenGuard)
export class RemindersController {
  constructor(private readonly remindersService: RemindersService) {}

  @Post()
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateReminderDto) {
    return this.remindersService.create(user.id, dto);
  }

  @Get()
  findAll(@CurrentUser() user: AuthenticatedUser, @Query() query: ReminderQueryDto) {
    return this.remindersService.findAll(user.id, query);
  }

  @Get(":id")
  findOne(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.remindersService.findOne(user.id, id);
  }

  @Patch(":id")
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @Body() dto: UpdateReminderDto,
  ) {
    return this.remindersService.update(user.id, id, dto);
  }

  @Patch(":id/dismiss")
  dismiss(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.remindersService.dismiss(user.id, id);
  }

  @Delete(":id")
  delete(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.remindersService.delete(user.id, id);
  }
}
