import {
  Controller,
  Post,
  UseGuards,
  UploadedFile,
  UseInterceptors,
  BadRequestException,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import { ImportsService } from "./imports.service.js";
import { AccessTokenGuard } from "../auth/access-token.guard.js";
import { CurrentUser } from "../common/decorators/current-user.decorator.js";
import { AuthenticatedUser } from "../common/interfaces/authenticated-user.interface.js";

@Controller("imports")
@UseGuards(AccessTokenGuard)
export class ImportsController {
  constructor(private readonly importsService: ImportsService) {}

  @Post("applications/preview")
  @UseInterceptors(FileInterceptor("file", { storage: memoryStorage() }))
  preview(
    @CurrentUser() user: AuthenticatedUser,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException("No file uploaded");
    }

    return this.importsService.previewCSV(user.id, file.buffer);
  }

  @Post("applications/import")
  @UseInterceptors(FileInterceptor("file", { storage: memoryStorage() }))
  import(
    @CurrentUser() user: AuthenticatedUser,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) {
      throw new BadRequestException("No file uploaded");
    }

    return this.importsService.importCSV(user.id, file.buffer);
  }
}
