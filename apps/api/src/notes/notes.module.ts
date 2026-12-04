import { Module } from "@nestjs/common";
import { NotesService } from "./notes.service.js";
import { NotesController } from "./notes.controller.js";
import { AuthModule } from "../auth/auth.module.js";

@Module({
  imports: [AuthModule],
  providers: [NotesService],
  controllers: [NotesController],
  exports: [NotesService],
})
export class NotesModule {}
