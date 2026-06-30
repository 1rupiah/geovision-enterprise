import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, MaxLength } from 'class-validator';

export class UpdateUserDto {
  @ApiPropertyOptional({ example: 'John' })
  @IsOptional() @IsString() @MaxLength(50)
  firstName?: string;

  @ApiPropertyOptional({ example: 'Doe' })
  @IsOptional() @IsString() @MaxLength(50)
  lastName?: string;

  @ApiPropertyOptional({ example: '+1-555-0100' })
  @IsOptional() @IsString() @MaxLength(30)
  phone?: string;

  @ApiPropertyOptional({ example: 'Senior GIS Engineer' })
  @IsOptional() @IsString() @MaxLength(100)
  title?: string;

  @ApiPropertyOptional()
  @IsOptional() @IsString() @MaxLength(100)
  department?: string;

  @ApiPropertyOptional()
  @IsOptional() @IsString() @MaxLength(500)
  bio?: string;

  @ApiPropertyOptional()
  @IsOptional() @IsString()
  avatar?: string;
}
