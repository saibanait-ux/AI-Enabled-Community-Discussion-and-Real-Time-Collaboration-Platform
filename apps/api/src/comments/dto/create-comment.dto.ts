import { IsString, IsUUID, IsOptional, MaxLength, MinLength } from "class-validator";

export class CreateCommentDto {
  @IsUUID()
  postId: string;

  @IsString()
  @MinLength(1)
  @MaxLength(10000)
  content: string;

  @IsOptional()
  @IsUUID()
  parentId?: string;
}
