import { Injectable } from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";

@Injectable()
export class NotificationsService {
  constructor(private prisma: PrismaService) {}

  create(userId: string, kind: string, payload: object) {
    return this.prisma.notification.create({
      data: {
        userId,
        kind,
        payload: payload as any
      }
    });
  }

  list(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50
    });
  }

  async markSeen(id: string, userId: string) {
    return this.prisma.notification.updateMany({
      where: { id, userId },
      data: { seen: true }
    });
  }
}
