
import {
  Controller, Get, Post, Put, Delete,
  Body, Param, Query, Req, UseGuards
} from "@nestjs/common";
import { PostsService } from "./posts.service";
import { CreatePostDto } from "./dto/create-post.dto";
import { VoteDto } from "./dto/vote.dto";
import { JwtGuard } from "../auth/jwt.guard";

@Controller("posts")
export class PostsController {
  constructor(private service: PostsService) {}

  @Get()
  list(@Query("page") page = "1") {
    return this.service.list(Math.max(1, Number(page) || 1));
  }

  @Get("tags")
  tags() {
    return this.service.tags();
  }

  @UseGuards(JwtGuard)
  @Get("bookmarks")
  bookmarks(@Req() req: any) {
    return this.service.bookmarks(req.user.userId);
  }

  @Get(":id")
  findOne(@Param("id") id: string) {
    return this.service.findOne(id);
  }

  @UseGuards(JwtGuard)
  @Post()
  create(@Body() dto: CreatePostDto, @Req() req: any) {
    return this.service.create(dto, req.user.userId);
  }

  @UseGuards(JwtGuard)
  @Put(":id")
  update(@Param("id") id: string, @Body() dto: CreatePostDto, @Req() req: any) {
    return this.service.update(id, dto, req.user);
  }

  @UseGuards(JwtGuard)
  @Delete(":id")
  remove(@Param("id") id: string, @Req() req: any) {
    return this.service.remove(id, req.user);
  }

  @UseGuards(JwtGuard)
  @Post(":id/vote")
  vote(@Param("id") id: string, @Body() dto: VoteDto, @Req() req: any) {
    return this.service.vote(id, req.user.userId, dto.type);
  }

  @UseGuards(JwtGuard)
  @Post(":id/bookmark")
  bookmark(@Param("id") id: string, @Req() req: any) {
    return this.service.toggleBookmark(req.user.userId, id);
  }
}
