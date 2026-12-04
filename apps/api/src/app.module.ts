import { Module } from "@nestjs/common";
import { ScheduleModule } from "@nestjs/schedule";
import { AppController } from "./app.controller.js";
import { AuthModule } from "./auth/auth.module.js";
import { PrismaModule } from "./prisma/prisma.module.js";
import { UsersModule } from "./users/users.module.js";
import { ApplicationsModule } from "./applications/applications.module.js";
import { CompaniesModule } from "./companies/companies.module.js";
import { ContactsModule } from "./contacts/contacts.module.js";
import { TasksModule } from "./tasks/tasks.module.js";
import { RemindersModule } from "./reminders/reminders.module.js";
import { DocumentsModule } from "./documents/documents.module.js";
import { NotesModule } from "./notes/notes.module.js";
import { AnalyticsModule } from "./analytics/analytics.module.js";
import { ImportsModule } from "./imports/imports.module.js";
import { ExportsModule } from "./exports/exports.module.js";

@Module({
  imports: [
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    UsersModule,
    ApplicationsModule,
    CompaniesModule,
    ContactsModule,
    TasksModule,
    RemindersModule,
    DocumentsModule,
    NotesModule,
    AnalyticsModule,
    ImportsModule,
    ExportsModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
