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
import { ContactsService } from "./contacts.service.js";
import { CreateContactDto } from "./dto/create-contact.dto.js";
import { UpdateContactDto } from "./dto/update-contact.dto.js";
import { ContactQueryDto } from "./dto/create-contact.dto.js";
import { AccessTokenGuard } from "../auth/access-token.guard.js";
import { CurrentUser } from "../common/decorators/current-user.decorator.js";
import { AuthenticatedUser } from "../common/interfaces/authenticated-user.interface.js";

@Controller("contacts")
@UseGuards(AccessTokenGuard)
export class ContactsController {
  constructor(private readonly contactsService: ContactsService) {}

  @Post()
  create(@CurrentUser() user: AuthenticatedUser, @Body() dto: CreateContactDto) {
    return this.contactsService.create(user.id, dto);
  }

  @Get()
  findAll(@CurrentUser() user: AuthenticatedUser, @Query() query: ContactQueryDto) {
    return this.contactsService.findAll(user.id, query);
  }

  @Get(":id")
  findOne(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.contactsService.findOne(user.id, id);
  }

  @Patch(":id")
  update(
    @CurrentUser() user: AuthenticatedUser,
    @Param("id") id: string,
    @Body() dto: UpdateContactDto,
  ) {
    return this.contactsService.update(user.id, id, dto);
  }

  @Delete(":id")
  delete(@CurrentUser() user: AuthenticatedUser, @Param("id") id: string) {
    return this.contactsService.delete(user.id, id);
  }
}
