import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class SpatialService {
  constructor(private readonly prisma: PrismaService) {}

  async bboxQuery(organizationId: string, minLon: number, minLat: number, maxLon: number, maxLat: number) {
    return this.prisma.$queryRaw<unknown[]>`
      SELECT 'asset' as entity_type, id, name, longitude, latitude, type as sub_type, status::text
      FROM assets
      WHERE "organizationId" = ${organizationId}::uuid AND "deletedAt" IS NULL
        AND longitude BETWEEN ${minLon} AND ${maxLon}
        AND latitude BETWEEN ${minLat} AND ${maxLat}
      UNION ALL
      SELECT 'well' as entity_type, id, name, longitude, latitude, type::text as sub_type, status::text
      FROM wells
      WHERE "organizationId" = ${organizationId}::uuid AND "deletedAt" IS NULL
        AND longitude BETWEEN ${minLon} AND ${maxLon}
        AND latitude BETWEEN ${minLat} AND ${maxLat}
      UNION ALL
      SELECT 'mining_site' as entity_type, id, name, longitude, latitude, commodity as sub_type, status::text
      FROM mining_sites
      WHERE "organizationId" = ${organizationId}::uuid AND "deletedAt" IS NULL
        AND longitude BETWEEN ${minLon} AND ${maxLon}
        AND latitude BETWEEN ${minLat} AND ${maxLat}
      LIMIT 500
    `;
  }

  async pointInPolygon(lon: number, lat: number, geojsonPolygon: Record<string, unknown>) {
    const [result] = await this.prisma.$queryRaw<{ inside: boolean }[]>`
      SELECT ST_Contains(
        ST_SetSRID(ST_GeomFromGeoJSON(${JSON.stringify(geojsonPolygon)}), 4326),
        ST_SetSRID(ST_MakePoint(${lon}, ${lat}), 4326)
      ) AS inside
    `;
    return result;
  }

  async buffer(lon: number, lat: number, radiusMeters: number) {
    const [result] = await this.prisma.$queryRaw<{ geojson: string }[]>`
      SELECT ST_AsGeoJSON(
        ST_Buffer(
          ST_SetSRID(ST_MakePoint(${lon}, ${lat}), 4326)::geography,
          ${radiusMeters}
        )::geometry
      ) AS geojson
    `;
    return JSON.parse(result.geojson);
  }

  async measureDistance(lon1: number, lat1: number, lon2: number, lat2: number) {
    const [result] = await this.prisma.$queryRaw<{ distance_meters: number }[]>`
      SELECT ST_Distance(
        ST_SetSRID(ST_MakePoint(${lon1}, ${lat1}), 4326)::geography,
        ST_SetSRID(ST_MakePoint(${lon2}, ${lat2}), 4326)::geography
      ) AS distance_meters
    `;
    return { distanceMeters: result.distance_meters, distanceKm: result.distance_meters / 1000 };
  }

  async getCluster(organizationId: string, zoom: number, minLon: number, minLat: number, maxLon: number, maxLat: number) {
    return this.prisma.$queryRaw<unknown[]>`
      SELECT
        COUNT(*) as count,
        AVG(longitude) as center_lon,
        AVG(latitude) as center_lat,
        ROUND(longitude::numeric / ${Math.pow(2, 14 - zoom)}) * ${Math.pow(2, 14 - zoom)} as cluster_lon,
        ROUND(latitude::numeric / ${Math.pow(2, 14 - zoom)}) * ${Math.pow(2, 14 - zoom)} as cluster_lat
      FROM assets
      WHERE "organizationId" = ${organizationId}::uuid
        AND "deletedAt" IS NULL
        AND longitude BETWEEN ${minLon} AND ${maxLon}
        AND latitude BETWEEN ${minLat} AND ${maxLat}
      GROUP BY cluster_lon, cluster_lat
    `;
  }

  async globalSearch(organizationId: string, query: string) {
    const q = `%${query}%`;
    return this.prisma.$queryRaw<unknown[]>`
      SELECT 'asset' as type, id::text, name, code, longitude, latitude FROM assets
      WHERE "organizationId" = ${organizationId}::uuid AND "deletedAt" IS NULL
        AND (name ILIKE ${q} OR code ILIKE ${q})
      UNION ALL
      SELECT 'well' as type, id::text, name, "apiNumber" as code, longitude, latitude FROM wells
      WHERE "organizationId" = ${organizationId}::uuid AND "deletedAt" IS NULL
        AND (name ILIKE ${q} OR "apiNumber" ILIKE ${q})
      UNION ALL
      SELECT 'pipeline' as type, id::text, name, code, "startLongitude" as longitude, "startLatitude" as latitude FROM pipelines
      WHERE "organizationId" = ${organizationId}::uuid AND "deletedAt" IS NULL
        AND (name ILIKE ${q} OR code ILIKE ${q})
      LIMIT 30
    `;
  }
}
