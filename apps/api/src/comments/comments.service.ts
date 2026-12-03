import {
  Injectable,
  NotFoundException,
  ForbiddenException
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreateCommentDto } from "./dto/create-comment.dto";

@Injectable()
export class CommentsService {
  constructor(private prisma: PrismaService) {}

  async list(postId: string) {
    return this.prisma.comment.findMany({
      where: { postId },
      include: {
        author: { select: { id: true, name: true } }
      },
      orderBy: { createdAt: "asc" }
    });
  }

  async create(dto: CreateCommentDto, userId: string) {
    const post = await this.prisma.post.findUnique({
      where: { id: dto.postId }
    });

    if (!post) throw new NotFoundException("Post not found");
    if (post.isLocked) throw new ForbiddenException("Post is locked");

    if (dto.parentId) {
      const parent = await this.prisma.comment.findUnique({
        where: { id: dto.parentId }
      });

      if (!parent || parent.postId !== dto.postId) {
        throw new NotFoundException("Reply parent not found in this post");
      }
    }

    return this.prisma.comment.create({
      data: {
        content: dto.content,
        postId: dto.postId,
        parentId: dto.parentId,
        authorId: userId
      }
    });
  }

  async remove(id: string, user: any) {
    const comment = await this.prisma.comment.findUnique({
      where: { id }
    });

    if (!comment) throw new NotFoundException("Comment not found");

    if (comment.authorId !== user.userId &&
        !["ADMIN", "MOD"].includes(user.role)) {
      throw new ForbiddenException("Not allowed to delete this comment");
    }

    await this.prisma.comment.delete({ where: { id } });
    return { message: "Comment deleted successfully" };
  }
}
