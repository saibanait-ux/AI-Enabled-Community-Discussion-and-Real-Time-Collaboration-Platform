import {
  Controller, Get, Post, Delete,
  Body, Query, Param, Req, UseGuards
} from "@nestjs/common";
import { CommentsService } from "./comments.service";
import { CreateCommentDto } from "./dto/create-comment.dto";
import { JwtGuard } from "../auth/jwt.guard";

@Controller("comments")
export class CommentsController {
  constructor(private service: CommentsService) {}

  @Get()
  list(@Query("postId") postId: string) {
    return this.service.list(postId);
  }

  @UseGuards(JwtGuard)
  @Post()
  create(@Body() dto: CreateCommentDto, @Req() req: any) {
    return this.service.create(dto, req.user.userId);
  }

  @UseGuards(JwtGuard)
  @Delete(":id")
  remove(@Param("id") id: string, @Req() req: any) {
    return this.service.remove(id, req.user);
  }
}
