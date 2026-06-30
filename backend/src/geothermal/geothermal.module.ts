import { Module } from '@nestjs/common';
import { GeothermalController } from './geothermal.controller';
import { GeothermalService } from './geothermal.service';
@Module({ controllers: [GeothermalController], providers: [GeothermalService], exports: [GeothermalService] })
export class GeothermalModule {}
