import { Controller, Post, Param, UseGuards } from "@nestjs/common";
import { AiService } from "./ai.service";
import { PrismaService } from "../prisma/prisma.service";
import { JwtGuard } from "../auth/jwt.guard";

@Controller("ai")
@UseGuards(JwtGuard)
export class AiController {
  constructor(
    private ai: AiService,
    private prisma: PrismaService
  ) {}

  @Post("summarize/:postId")
  async summarize(@Param("postId") postId: string) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId }
    });

    if (!post) return { message: "Post not found" };

    const summary = await this.ai.summarize(
      `${post.title}\n${post.contentMd}`
    );

    await this.prisma.post.update({
      where: { id: postId },
      data: { aiSummary: summary }
    });

    return { summary };
  }

  @Post("moderate/:postId")
  async moderate(@Param("postId") postId: string) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId }
    });

    if (!post) return { message: "Post not found" };

    const result = await this.ai.moderate(
      `${post.title}\n${post.contentMd}`
    );

    await this.prisma.post.update({
      where: { id: postId },
      data: {
        aiModerationLabel: result.label
      }
    });

    return result;
  }
}
