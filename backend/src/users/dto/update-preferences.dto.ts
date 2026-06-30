import { ApiProperty } from '@nestjs/swagger';
import { IsObject } from 'class-validator';

export class UpdatePreferencesDto {
  @ApiProperty({ description: 'User preference key-value pairs' })
  @IsObject()
  preferences: Record<string, unknown>;
}
