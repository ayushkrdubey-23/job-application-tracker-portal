import { Module } from "@nestjs/common";
import { ImportsService } from "./imports.service.js";
import { ImportsController } from "./imports.controller.js";
import { ApplicationsModule } from "../applications/applications.module.js";
import { AuthModule } from "../auth/auth.module.js";

@Module({
  imports: [ApplicationsModule, AuthModule],
  providers: [ImportsService],
  controllers: [ImportsController],
  exports: [ImportsService],
})
export class ImportsModule {}
