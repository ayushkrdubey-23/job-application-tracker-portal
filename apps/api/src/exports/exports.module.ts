import { Module } from "@nestjs/common";
import { ExportsService } from "./exports.service.js";
import { ExportsController } from "./exports.controller.js";
import { AuthModule } from "../auth/auth.module.js";

@Module({
  imports: [AuthModule],
  providers: [ExportsService],
  controllers: [ExportsController],
  exports: [ExportsService],
})
export class ExportsModule {}
