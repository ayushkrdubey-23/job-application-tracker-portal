import { Module } from "@nestjs/common";
import { CompaniesService } from "./companies.service.js";
import { CompaniesController } from "./companies.controller.js";
import { AuthModule } from "../auth/auth.module.js";

@Module({
  imports: [AuthModule],
  providers: [CompaniesService],
  controllers: [CompaniesController],
  exports: [CompaniesService],
})
export class CompaniesModule {}
