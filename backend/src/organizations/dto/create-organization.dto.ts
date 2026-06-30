import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsString, IsOptional, MaxLength, IsEnum, IsUrl } from 'class-validator';
import { OrganizationPlan } from '@prisma/client';

export class CreateOrganizationDto {
  @ApiProperty({ example: 'ACME Energy Corporation' })
  @IsString() @MaxLength(100)
  name: string;

  @ApiPropertyOptional()
  @IsOptional() @IsString() @MaxLength(500)
  description?: string;

  @ApiPropertyOptional({ example: 'Oil & Gas' })
  @IsOptional() @IsString()
  industry?: string;

  @ApiPropertyOptional({ example: 'US' })
  @IsOptional() @IsString()
  country?: string;

  @ApiPropertyOptional({ example: 'America/New_York' })
  @IsOptional() @IsString()
  timezone?: string;

  @ApiPropertyOptional({ example: 'https://www.acme-energy.com' })
  @IsOptional() @IsString()
  website?: string;
}
