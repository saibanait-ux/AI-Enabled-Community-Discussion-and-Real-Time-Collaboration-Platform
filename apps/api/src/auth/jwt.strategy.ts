import { Injectable, UnauthorizedException } from "@nestjs/common";
import { ConfigService } from "@nestjs/config";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private prisma: PrismaService
  ) {
    const secret = config.get<string>("JWT_SECRET");

    if (!secret) {
      throw new Error("JWT_SECRET is missing from environment variables");
    }

    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: secret
    });
  }

  async validate(payload: { userId: string; role: string }) {
    const user = await this.prisma.user.findUnique({
      where: { id: payload.userId },
      select: {
        id: true,
        role: true,
        isBanned: true
      }
    });

    if (!user || user.isBanned) {
      throw new UnauthorizedException("Account is unavailable");
    }

    return {
      userId: user.id,
      role: user.role
    };
  }
}
