import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { PaginationDto, createPaginatedResult, getPaginationParams } from '../common/dto/pagination.dto';

@Injectable()
export class GeofencingService {
  constructor(private readonly prisma: PrismaService) {}

  async create(organizationId: string, data: Record<string, unknown>) {
    return this.prisma.geofence.create({ data: { organizationId, ...data } as any });
  }

  async findAll(organizationId: string, paginationDto: PaginationDto) {
    const { skip, take } = getPaginationParams(paginationDto);
    const [data, total] = await Promise.all([
      this.prisma.geofence.findMany({ where: { organizationId, deletedAt: null }, skip, take, orderBy: { createdAt: 'desc' } }),
      this.prisma.geofence.count({ where: { organizationId, deletedAt: null } }),
    ]);
    return createPaginatedResult(data, total, paginationDto.page || 1, take);
  }

  async findOne(id: string, organizationId: string) {
    const geofence = await this.prisma.geofence.findFirst({ where: { id, organizationId, deletedAt: null }, include: { alerts: { orderBy: { triggeredAt: 'desc' }, take: 20 } } });
    if (!geofence) throw new NotFoundException(`Geofence ${id} not found`);
    return geofence;
  }

  async update(id: string, organizationId: string, data: Record<string, unknown>) {
    await this.findOne(id, organizationId);
    return this.prisma.geofence.update({ where: { id }, data: data as any });
  }

  async remove(id: string, organizationId: string) {
    await this.findOne(id, organizationId);
    return this.prisma.geofence.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  async checkPoint(organizationId: string, longitude: number, latitude: number) {
    return this.prisma.$queryRaw<unknown[]>`
      SELECT id, name, type, alert_on_entry, alert_on_exit
      FROM geofences
      WHERE organization_id = ${organizationId}::uuid
        AND deleted_at IS NULL
        AND is_active = true
        AND (
          (type = 'CIRCULAR' AND ST_DWithin(
            ST_SetSRID(ST_MakePoint(center_lon, center_lat), 4326)::geography,
            ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)::geography,
            radius_meters
          ))
          OR
          (type != 'CIRCULAR' AND ST_Contains(
            ST_SetSRID(ST_GeomFromGeoJSON(geometry::text), 4326),
            ST_SetSRID(ST_MakePoint(${longitude}, ${latitude}), 4326)
          ))
        )
    `;
  }
}
