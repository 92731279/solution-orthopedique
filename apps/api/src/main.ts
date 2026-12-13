import "reflect-metadata";
import { ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import type { NestExpressApplication } from "@nestjs/platform-express";
import helmet from "helmet";
import { AppModule } from "./app.module";
import { ensureUploadDir, uploadDir } from "./common/uploads";

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  // Derrière le proxy de l'hébergeur (Render, etc.), l'IP du visiteur est lue dans X-Forwarded-For ; sans cela, tous les visiteurs auraient la même IP.
  if (process.env.TRUST_PROXY !== "0") app.set("trust proxy", Number(process.env.TRUST_PROXY ?? 1));
  app.setGlobalPrefix("api");
  app.use(helmet());
  // Images uploaded from the admin. Served as-is (no listing, no sniffing); the website proxies /uploads to here.
  ensureUploadDir();
  app.useStaticAssets(uploadDir(), {
    prefix: "/uploads/",
    index: false,
    maxAge: "365d",
    immutable: true,
    setHeaders: (res) => res.setHeader("X-Content-Type-Options", "nosniff"),
  });
  app.enableCors({ origin: (process.env.WEB_ORIGIN ?? "http://localhost:3000").split(",") });
  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));
  app.enableShutdownHooks();
  const port = Number(process.env.PORT ?? 4000);
  await app.listen(port);
  console.log(`Solution Orthopédique API listening on http://localhost:${port}/api`);
}
bootstrap();
