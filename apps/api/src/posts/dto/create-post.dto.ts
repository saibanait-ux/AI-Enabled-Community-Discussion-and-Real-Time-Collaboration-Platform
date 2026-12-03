import {
  IsString,
  IsOptional,
  IsUUID,
  IsArray,
  ArrayMaxSize,
  MaxLength,
  MinLength
} from "class-validator";

export class CreatePostDto {
  @IsString()
  @MinLength(3)
  @MaxLength(150)
  title: string;

  @IsString()
  @MinLength(1)
  @MaxLength(20000)
  contentMd: string;

  @IsOptional()
  @IsUUID()
  categoryId?: string;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(10)
  @IsUUID("all", { each: true })
  tagIds?: string[];
}
