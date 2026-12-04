import "reflect-metadata";
import { NestFactory } from "@nestjs/core";
import { ValidationPipe } from "@nestjs/common";
import { config } from "dotenv";
import { fileURLToPath } from "node:url";
import cookieParser from "cookie-parser";
import { AppModule } from "./app.module.js";

config({
  path: fileURLToPath(new URL("../../../.env", import.meta.url)),
});

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  app.enableShutdownHooks();

  app.enableCors({
    origin: process.env.WEB_ORIGIN ?? "http://localhost:3000",
    credentials: true,
  });

  app.use(cookieParser());

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: false,
      },
    }),
  );

  const port = Number(process.env.PORT ?? 3001);

  await app.listen(port);

  console.log(`Job Tracker API is running at http://localhost:${port}`);
}

bootstrap();
