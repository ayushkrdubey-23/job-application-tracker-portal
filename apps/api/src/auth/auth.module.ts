import { Global, Module } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { ThrottlerModule } from "@nestjs/throttler";
import { AuthService } from "./auth.service.js";
import { AuthController } from "./auth.controller.js";
import { AccessTokenGuard } from "./access-token.guard.js";

@Global()
@Module({
  imports: [
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    JwtModule.registerAsync({
      useFactory: () => {
        const accessSecret = process.env.JWT_ACCESS_SECRET;
        const refreshSecret = process.env.JWT_REFRESH_SECRET;

        if (!accessSecret || accessSecret.length < 32) {
          throw new Error(
            "JWT_ACCESS_SECRET must contain at least 32 characters.",
          );
        }

        if (!refreshSecret || refreshSecret.length < 32) {
          throw new Error(
            "JWT_REFRESH_SECRET must contain at least 32 characters.",
          );
        }

        if (accessSecret === refreshSecret) {
          throw new Error(
            "Access and refresh JWT secrets must be different.",
          );
        }

        return {
          secret: accessSecret,
          signOptions: {
            expiresIn: "15m",
          },
        };
      },
    }),
  ],
  providers: [AuthService, AccessTokenGuard],
  controllers: [AuthController],
  exports: [AuthService, AccessTokenGuard, JwtModule],
})
export class AuthModule {}
