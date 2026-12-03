import {
  Controller, Get, Post, Param, Req, UseGuards
} from "@nestjs/common";
import { JwtGuard } from "../auth/jwt.guard";
import { NotificationsService } from "./notifications.service";

@Controller("notifications")
@UseGuards(JwtGuard)
export class NotificationsController {
  constructor(private service: NotificationsService) {}

  @Get()
  list(@Req() req: any) {
    return this.service.list(req.user.userId);
  }

  @Post(":id/seen")
  markSeen(@Param("id") id: string, @Req() req: any) {
    return this.service.markSeen(id, req.user.userId);
  }
}
