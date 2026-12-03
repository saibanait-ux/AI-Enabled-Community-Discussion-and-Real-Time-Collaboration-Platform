import {
  Injectable,
  NotFoundException,
  ForbiddenException
} from "@nestjs/common";
import { PrismaService } from "../prisma/prisma.service";
import { CreatePostDto } from "./dto/create-post.dto";
import { VoteType } from "@prisma/client";

@Injectable()
export class PostsService {
  constructor(private prisma: PrismaService) {}

  async list(page = 1) {
    const take = 10;
    const skip = (page - 1) * take;

    const [posts, total] = await Promise.all([
      this.prisma.post.findMany({
        skip,
        take,
        orderBy: { createdAt: "desc" },
        include: {
          author: { select: { id: true, name: true } },
          category: true,
          tags: true,
          _count: { select: { comments: true, votes: true } }
        }
      }),
      this.prisma.post.count()
    ]);

    return { posts, total, page, pages: Math.ceil(total / take) };
  }

  async findOne(id: string) {
    const post = await this.prisma.post.findUnique({
      where: { id },
      include: {
        author: { select: { id: true, name: true } },
        category: true,
        tags: true,
        comments: {
          where: { parentId: null },
          include: {
            author: { select: { id: true, name: true } },
            replies: {
              include: {
                author: { select: { id: true, name: true } }
              }
            }
          },
          orderBy: { createdAt: "asc" }
        },
        _count: { select: { votes: true, comments: true } }
      }
    });

    if (!post) throw new NotFoundException("Post not found");
    return post;
  }

  async create(dto: CreatePostDto, userId: string) {
    return this.prisma.post.create({
      data: {
        title: dto.title,
        contentMd: dto.contentMd,
        authorId: userId,
        categoryId: dto.categoryId,
        tags: dto.tagIds
          ? { connect: dto.tagIds.map(id => ({ id })) }
          : undefined
      },
      include: { category: true, tags: true }
    });
  }

  async update(id: string, dto: CreatePostDto, user: any) {
    const post = await this.prisma.post.findUnique({ where: { id } });

    if (!post) throw new NotFoundException("Post not found");

    if (post.authorId !== user.userId &&
        !["ADMIN", "MOD"].includes(user.role)) {
      throw new ForbiddenException("Not allowed to edit this post");
    }

    return this.prisma.post.update({
      where: { id },
      data: {
        title: dto.title,
        contentMd: dto.contentMd,
        categoryId: dto.categoryId,
        tags: dto.tagIds
          ? { set: dto.tagIds.map(id => ({ id })) }
          : undefined
      }
    });
  }

  async remove(id: string, user: any) {
    const post = await this.prisma.post.findUnique({ where: { id } });

    if (!post) throw new NotFoundException("Post not found");

    if (post.authorId !== user.userId &&
        !["ADMIN", "MOD"].includes(user.role)) {
      throw new ForbiddenException("Not allowed to delete this post");
    }

    await this.prisma.post.delete({ where: { id } });
    return { message: "Post deleted successfully" };
  }

  async vote(id: string, userId: string, type: VoteType) {
    const post = await this.prisma.post.findUnique({ where: { id } });
    if (!post) throw new NotFoundException("Post not found");

    const existing = await this.prisma.vote.findFirst({
      where: { userId, postId: id }
    });

    if (existing?.type === type) {
      await this.prisma.vote.delete({ where: { id: existing.id } });
      return { message: "Vote removed" };
    }

    if (existing) {
      return this.prisma.vote.update({
        where: { id: existing.id },
        data: { type }
      });
    }

    return this.prisma.vote.create({
      data: { userId, postId: id, type }
    });
  }

  async tags() {
    return this.prisma.tag.findMany({ orderBy: { name: "asc" } });
  }

  async bookmarks(userId: string) {
    return this.prisma.bookmark.findMany({
      where: { userId },
      include: { post: true },
      orderBy: { createdAt: "desc" }
    });
  }

  async toggleBookmark(userId: string, postId: string) {
    const post = await this.prisma.post.findUnique({
      where: { id: postId }
    });

    if (!post) throw new NotFoundException("Post not found");

    const existing = await this.prisma.bookmark.findUnique({
      where: { userId_postId: { userId, postId } }
    });

    if (existing) {
      await this.prisma.bookmark.delete({ where: { id: existing.id } });
      return { bookmarked: false };
    }

    await this.prisma.bookmark.create({
      data: { userId, postId }
    });

    return { bookmarked: true };
  }
             }
