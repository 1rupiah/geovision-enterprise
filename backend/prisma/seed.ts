import {
  PrismaClient, UserRole, ProjectStatus, ProjectType,
  AssetStatus, WellType, WellStatus, PipelineType, PipelineStatus,
} from '@prisma/client';
import * as bcryptjs from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding GeoVision Enterprise database...');

  const passwordHash = await bcryptjs.hash('Admin@123!', 12);

  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@geovision.io' },
    update: {},
    create: {
      email: 'admin@geovision.io',
      passwordHash,
      firstName: 'Alex',
      lastName: 'Rivera',
      title: 'Platform Administrator',
      department: 'Engineering',
      status: 'ACTIVE',
      emailVerified: true,
    },
  });
  console.log('  Admin user:', adminUser.email);

  const analystUser = await prisma.user.upsert({
    where: { email: 'analyst@geovision.io' },
    update: {},
    create: {
      email: 'analyst@geovision.io',
      passwordHash,
      firstName: 'Jordan',
      lastName: 'Chen',
      title: 'GIS Analyst',
      department: 'Geospatial',
      status: 'ACTIVE',
      emailVerified: true,
    },
  });

  const fieldUser = await prisma.user.upsert({
    where: { email: 'field@geovision.io' },
    update: {},
    create: {
      email: 'field@geovision.io',
      passwordHash,
      firstName: 'Morgan',
      lastName: 'Patel',
      title: 'Field Engineer',
      department: 'Operations',
      status: 'ACTIVE',
      emailVerified: true,
    },
  });
  console.log('  Demo users created');

  const org = await prisma.organization.upsert({
    where: { slug: 'acme-energy' },
    update: {},
    create: {
      name: 'ACME Energy Corporation',
      slug: 'acme-energy',
      description: 'Global energy exploration, production, and infrastructure management company.',
      industry: 'Oil & Gas',
      country: 'US',
      timezone: 'America/Houston',
      plan: 'ENTERPRISE',
      status: 'ACTIVE',
      website: 'https://acme-energy.example.com',
    },
  });
  console.log('  Organization:', org.name);

  await prisma.organizationUser.upsert({
    where: { organizationId_userId: { organizationId: org.id, userId: adminUser.id } },
    update: {},
    create: { organizationId: org.id, userId: adminUser.id, role: UserRole.ORG_ADMIN, isOwner: true },
  });
  await prisma.organizationUser.upsert({
    where: { organizationId_userId: { organizationId: org.id, userId: analystUser.id } },
    update: {},
    create: { organizationId: org.id, userId: analystUser.id, role: UserRole.GIS_ANALYST },
  });
  await prisma.organizationUser.upsert({
    where: { organizationId_userId: { organizationId: org.id, userId: fieldUser.id } },
    update: {},
    create: { organizationId: org.id, userId: fieldUser.id, role: UserRole.FIELD_ENGINEER },
  });

  const oilGasProject = await prisma.project.create({
    data: {
      organizationId: org.id,
      createdById: adminUser.id,
      name: 'Permian Basin Phase 3',
      code: 'PB-2024-P3',
      description: 'Oil and gas exploration and production expansion in the Permian Basin, West Texas.',
      type: ProjectType.OIL_GAS,
      status: ProjectStatus.ACTIVE,
      country: 'US',
      region: 'West Texas',
      client: 'ACME Upstream Division',
      startDate: new Date('2024-01-15'),
      endDate: new Date('2025-12-31'),
      budget: 45000000,
      currency: 'USD',
    },
  });

  const miningProject = await prisma.project.create({
    data: {
      organizationId: org.id,
      createdById: adminUser.id,
      name: 'Nevada Gold Exploration',
      code: 'NV-GOLD-2024',
      description: 'Greenfield gold exploration project in Northern Nevada.',
      type: ProjectType.MINING,
      status: ProjectStatus.ACTIVE,
      country: 'US',
      region: 'Northern Nevada',
      startDate: new Date('2024-03-01'),
      budget: 12000000,
      currency: 'USD',
    },
  });

  const envProject = await prisma.project.create({
    data: {
      organizationId: org.id,
      createdById: adminUser.id,
      name: 'Gulf Coast Environmental Remediation',
      code: 'GC-ENV-2024',
      description: 'Environmental monitoring and remediation program for legacy oil operations.',
      type: ProjectType.ENVIRONMENTAL,
      status: ProjectStatus.ACTIVE,
      country: 'US',
      region: 'Gulf Coast, Louisiana',
      startDate: new Date('2023-06-01'),
      budget: 8500000,
      currency: 'USD',
    },
  });
  console.log('  Projects created');

  await prisma.asset.createMany({
    data: [
      {
        organizationId: org.id,
        projectId: oilGasProject.id,
        name: 'Permian Compressor Station Alpha',
        code: 'CS-ALPHA-001',
        type: 'Compressor Station',
        status: AssetStatus.OPERATIONAL,
        manufacturer: 'Caterpillar',
        model: 'C18 Natural Gas Compressor',
        installDate: new Date('2019-04-12'),
        longitude: -102.3521,
        latitude: 31.8477,
        elevation: 870,
        owner: 'ACME Energy',
        operator: 'ACME Operations',
        tags: ['compressor', 'gas', 'permian'],
        attributes: {},
      },
      {
        organizationId: org.id,
        projectId: oilGasProject.id,
        name: 'Midland Tank Battery 7',
        code: 'TB-MID-007',
        type: 'Tank Battery',
        status: AssetStatus.OPERATIONAL,
        manufacturer: 'CECO Environmental',
        installDate: new Date('2021-08-20'),
        longitude: -102.1200,
        latitude: 31.9876,
        tags: ['tank', 'storage', 'crude'],
        attributes: {},
      },
      {
        organizationId: org.id,
        projectId: oilGasProject.id,
        name: 'Separator Unit SU-104',
        code: 'SU-104',
        type: 'Separator',
        status: AssetStatus.UNDER_MAINTENANCE,
        manufacturer: 'SPX Flow',
        installDate: new Date('2020-02-14'),
        longitude: -102.4830,
        latitude: 31.7920,
        tags: ['separator', 'process'],
        attributes: {},
      },
    ],
  });
  console.log('  Assets created');

  const wells = await Promise.all([
    prisma.well.create({
      data: {
        organizationId: org.id,
        name: 'Permian State 12H',
        apiNumber: '42-329-41200-0000',
        type: WellType.PRODUCTION,
        status: WellStatus.PRODUCING,
        operator: 'ACME Upstream',
        field: 'Spraberry Trend',
        formation: 'Wolfcamp A',
        longitude: -102.2800,
        latitude: 31.8100,
        elevation: 862,
        totalDepth: 12450,
        spudDate: new Date('2023-01-10'),
        completionDate: new Date('2023-04-22'),
      },
    }),
    prisma.well.create({
      data: {
        organizationId: org.id,
        name: 'Permian State 14H',
        apiNumber: '42-329-41400-0000',
        type: WellType.PRODUCTION,
        status: WellStatus.PRODUCING,
        operator: 'ACME Upstream',
        field: 'Spraberry Trend',
        formation: 'Wolfcamp B',
        longitude: -102.2950,
        latitude: 31.8200,
        elevation: 860,
        totalDepth: 11800,
        spudDate: new Date('2023-07-05'),
        completionDate: new Date('2023-10-18'),
      },
    }),
  ]);
  console.log('  Wells created');

  await prisma.wellProduction.createMany({
    data: [
      { wellId: wells[0].id, reportDate: new Date('2024-01-01'), oilVolume: 1240, gasVolume: 3850, waterVolume: 890 },
      { wellId: wells[0].id, reportDate: new Date('2024-02-01'), oilVolume: 1180, gasVolume: 3620, waterVolume: 940 },
      { wellId: wells[0].id, reportDate: new Date('2024-03-01'), oilVolume: 1320, gasVolume: 4100, waterVolume: 870 },
    ],
  });

  await prisma.pipeline.create({
    data: {
      organizationId: org.id,
      name: 'Midland-Odessa Trunk Line',
      code: 'PL-MOD-001',
      type: PipelineType.GAS,
      status: PipelineStatus.ACTIVE,
      material: 'Carbon Steel',
      diameter: 16,
      lengthKm: 87.4,
      maxPressure: 120,
      startLongitude: -102.1200,
      startLatitude: 31.9876,
      endLongitude: -102.5600,
      endLatitude: 31.8400,
      operator: 'ACME Midstream',
    },
  });
  console.log('  Pipeline created');

  const miningSite = await prisma.miningSite.create({
    data: {
      organizationId: org.id,
      name: 'Battle Mountain Gold Project',
      code: 'BM-GOLD-01',
      commodity: 'Gold',
      status: AssetStatus.OPERATIONAL,
      longitude: -116.9380,
      latitude: 40.6410,
      attributes: {},
    },
  });

  await prisma.drillhole.createMany({
    data: [
      { miningSiteId: miningSite.id, holeName: 'BM-24-001', holeType: 'DIAMOND', status: 'COMPLETED', longitude: -116.9350, latitude: 40.6420, totalDepth: 420, azimuth: 270, dip: -60, startDate: new Date('2024-02-01'), endDate: new Date('2024-02-14') },
      { miningSiteId: miningSite.id, holeName: 'BM-24-002', holeType: 'DIAMOND', status: 'COMPLETED', longitude: -116.9320, latitude: 40.6400, totalDepth: 380, azimuth: 270, dip: -60, startDate: new Date('2024-02-18'), endDate: new Date('2024-03-02') },
      { miningSiteId: miningSite.id, holeName: 'BM-24-003', holeType: 'RC', status: 'IN_PROGRESS', longitude: -116.9300, latitude: 40.6380, totalDepth: 220, azimuth: 90, dip: -75, startDate: new Date('2024-04-10') },
    ],
  });
  console.log('  Mining site created');

  const envSite = await prisma.environmentalSite.create({
    data: {
      organizationId: org.id,
      name: 'Hackberry Bayou Monitoring Area',
      code: 'ENV-HC-001',
      siteType: 'CONTAMINATED_SITE',
      status: 'OPERATIONAL' as any,
      longitude: -93.4120,
      latitude: 30.2480,
      attributes: {},
    },
  });

  const samplingPoint = await prisma.samplingPoint.create({
    data: {
      environmentalSiteId: envSite.id,
      name: 'Monitoring Well MW-01',
      code: 'MW-01',
      sampleType: 'WATER' as any,
      longitude: -93.4110,
      latitude: 30.2490,
      isActive: true,
      attributes: {},
    },
  });

  await prisma.environmentalSample.createMany({
    data: [
      { samplingPointId: samplingPoint.id, sampleCode: 'MW01-2024-001', collectedAt: new Date('2024-01-15'), collectedBy: 'Jordan Chen', labResults: { TPH: 2.4, benzene: 0.12, pH: 7.2 } },
      { samplingPointId: samplingPoint.id, sampleCode: 'MW01-2024-002', collectedAt: new Date('2024-04-15'), collectedBy: 'Jordan Chen', labResults: { TPH: 1.8, benzene: 0.08, pH: 7.4 } },
    ],
  });
  console.log('  Environmental site created');

  await prisma.geofence.createMany({
    data: [
      {
        organizationId: org.id,
        name: 'Permian Operations Boundary',
        type: 'POLYGON',
        alertOnEntry: true,
        alertOnExit: true,
        isActive: true,
        geometry: { type: 'Polygon', coordinates: [[[-102.6, 31.6], [-101.9, 31.6], [-101.9, 32.1], [-102.6, 32.1], [-102.6, 31.6]]] },
      },
      {
        organizationId: org.id,
        name: 'Nevada Site Exclusion Zone',
        type: 'CIRCULAR',
        alertOnEntry: true,
        alertOnExit: false,
        isActive: true,
        centerLon: -116.938,
        centerLat: 40.641,
        radiusMeters: 500,
        geometry: { type: 'Point', coordinates: [-116.938, 40.641] },
      },
    ],
  });
  console.log('  Geofences created');

  await prisma.inspection.createMany({
    data: [
      {
        projectId: oilGasProject.id,
        inspectorId: fieldUser.id,
        title: 'Compressor Station Alpha Q2 Safety',
        type: 'SAFETY',
        status: 'SCHEDULED',
        severity: 'HIGH',
        scheduledAt: new Date('2024-06-15T09:00:00Z'),
      },
      {
        projectId: envProject.id,
        inspectorId: analystUser.id,
        title: 'Hackberry Bayou Annual Compliance Audit',
        type: 'ENVIRONMENTAL',
        status: 'COMPLETED',
        severity: 'HIGH',
        scheduledAt: new Date('2024-03-10T08:00:00Z'),
        startedAt: new Date('2024-03-10T09:00:00Z'),
        completedAt: new Date('2024-03-10T17:00:00Z'),
        score: 87,
        passedCount: 42,
        failedCount: 6,
        naCount: 2,
      },
    ],
  });

  await prisma.survey.createMany({
    data: [
      {
        projectId: oilGasProject.id,
        name: 'Permian Basin Pipeline Route Survey',
        type: 'TOPOGRAPHIC',
        status: 'COMPLETED',
        plannedDate: new Date('2024-02-01'),
        startDate: new Date('2024-02-05'),
        endDate: new Date('2024-02-12'),
        lengthKm: 45.2,
        assignedToId: analystUser.id,
        conductedById: analystUser.id,
      },
      {
        projectId: miningProject.id,
        name: 'Nevada Geological Survey Phase 1',
        type: 'GEOLOGICAL',
        status: 'IN_PROGRESS',
        plannedDate: new Date('2024-04-01'),
        startDate: new Date('2024-04-08'),
        area: 28.5,
        assignedToId: analystUser.id,
      },
    ],
  });
  console.log('  Surveys and inspections created');

  await prisma.layer.createMany({
    data: [
      { organizationId: org.id, name: 'Permian Basin Well Locations', type: 'VECTOR_GEOJSON', geometryType: 'POINT', minZoom: 4, maxZoom: 22, opacity: 1, visible: true, style: {}, featureCount: 2 },
      { organizationId: org.id, name: 'Pipeline Network', type: 'VECTOR_GEOJSON', geometryType: 'LINESTRING', minZoom: 6, maxZoom: 22, opacity: 0.9, visible: true, style: {}, featureCount: 1 },
      { organizationId: org.id, name: 'Environmental Monitoring Sites', type: 'VECTOR_GEOJSON', geometryType: 'POINT', minZoom: 4, maxZoom: 22, opacity: 1, visible: true, style: {}, featureCount: 1 },
    ],
  });
  console.log('  Layers created');

  await prisma.notification.createMany({
    data: [
      { organizationId: org.id, userId: adminUser.id, type: 'ALERT', title: 'Critical Inspection Due', message: 'SU-104 maintenance inspection is overdue.', actionUrl: '/inspections' },
      { organizationId: org.id, userId: adminUser.id, type: 'INFO', title: 'Survey Completed', message: 'Permian Basin Pipeline Route Survey has been marked complete.', actionUrl: '/surveys' },
    ],
  });

  console.log('\nSeed complete!');
  console.log('  admin@geovision.io / Admin@123!');
  console.log('  analyst@geovision.io / Admin@123!');
  console.log('  field@geovision.io / Admin@123!');
}

main()
  .then(async () => { await prisma.$disconnect(); })
  .catch(async (e) => { console.error(e); await prisma.$disconnect(); process.exit(1); });
