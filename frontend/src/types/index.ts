// Core API types for GeoVision Enterprise

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPrevPage: boolean;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: Record<string, unknown>;
  timestamp: string;
}

// Auth
export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatar?: string;
  phone?: string;
  title?: string;
  department?: string;
  bio?: string;
  status: UserStatus;
  emailVerified: boolean;
  mfaEnabled: boolean;
  lastLoginAt?: string;
  preferences: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  organizations?: OrganizationMembership[];
}

export type UserStatus = 'ACTIVE' | 'INACTIVE' | 'PENDING_VERIFICATION' | 'SUSPENDED';
export type UserRole = 'SUPER_ADMIN' | 'ORG_ADMIN' | 'PROJECT_MANAGER' | 'GIS_ANALYST' | 'FIELD_ENGINEER' | 'INSPECTOR' | 'VIEWER';

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface LoginResponse {
  tokens: AuthTokens;
  user: User;
  organizations: OrganizationMembership[];
}

// Organizations
export interface Organization {
  id: string;
  name: string;
  slug: string;
  description?: string;
  logo?: string;
  website?: string;
  industry?: string;
  country?: string;
  timezone: string;
  plan: OrganizationPlan;
  status: OrganizationStatus;
  settings: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  _count?: {
    users: number;
    projects: number;
    assets: number;
  };
}

export type OrganizationPlan = 'FREE' | 'STARTER' | 'PROFESSIONAL' | 'ENTERPRISE';
export type OrganizationStatus = 'ACTIVE' | 'SUSPENDED' | 'TRIAL';

export interface OrganizationMembership {
  id: string;
  organizationId: string;
  organization?: Organization;
  role: UserRole;
  isOwner: boolean;
  joinedAt: string;
}

// Projects
export interface Project {
  id: string;
  organizationId: string;
  name: string;
  code: string;
  description?: string;
  type: ProjectType;
  status: ProjectStatus;
  startDate?: string;
  endDate?: string;
  budget?: number;
  currency: string;
  country?: string;
  region?: string;
  client?: string;
  contractNumber?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  createdBy?: Pick<User, 'id' | 'firstName' | 'lastName' | 'avatar'>;
  _count?: { members: number; surveys: number; inspections: number; assets: number; layers: number };
}

export type ProjectStatus = 'DRAFT' | 'ACTIVE' | 'ON_HOLD' | 'COMPLETED' | 'ARCHIVED';
export type ProjectType = 'OIL_GAS' | 'MINING' | 'GEOTHERMAL' | 'ENVIRONMENTAL' | 'INFRASTRUCTURE' | 'UTILITY' | 'SURVEY' | 'CONSTRUCTION' | 'GOVERNMENT' | 'OTHER';

// Layers
export interface Layer {
  id: string;
  organizationId: string;
  name: string;
  description?: string;
  type: LayerType;
  geometryType?: LayerGeometryType;
  sourceUrl?: string;
  attribution?: string;
  minZoom: number;
  maxZoom: number;
  opacity: number;
  visible: boolean;
  style: Record<string, unknown>;
  crs: string;
  bbox?: unknown;
  tags: string[];
  isPublic: boolean;
  version: number;
  featureCount?: number;
  sizeBytes?: number;
  createdAt: string;
  updatedAt: string;
}

export type LayerType = 'VECTOR_GEOJSON' | 'VECTOR_TILE' | 'RASTER_TILE' | 'RASTER_IMAGE' | 'WMS' | 'WFS' | 'SATELLITE' | 'TERRAIN' | 'HEATMAP' | 'CLUSTER';
export type LayerGeometryType = 'POINT' | 'LINESTRING' | 'POLYGON' | 'MULTIPOINT' | 'MULTILINESTRING' | 'MULTIPOLYGON' | 'GEOMETRY_COLLECTION';

// Assets
export interface Asset {
  id: string;
  organizationId: string;
  projectId?: string;
  name: string;
  code: string;
  description?: string;
  type: string;
  status: AssetStatus;
  manufacturer?: string;
  model?: string;
  serialNumber?: string;
  installDate?: string;
  longitude?: number;
  latitude?: number;
  altitude?: number;
  elevation?: number;
  depth?: number;
  owner?: string;
  operator?: string;
  tags: string[];
  attributes: Record<string, unknown>;
  createdAt: string;
  updatedAt: string;
  project?: Pick<Project, 'id' | 'name' | 'code'>;
  _count?: { inspections: number; photos: number; maintenanceLogs: number };
}

export type AssetStatus = 'OPERATIONAL' | 'UNDER_MAINTENANCE' | 'INACTIVE' | 'DECOMMISSIONED' | 'PLANNED';

// Wells
export interface Well {
  id: string;
  organizationId: string;
  name: string;
  apiNumber?: string;
  uwi?: string;
  type: WellType;
  status: WellStatus;
  operator?: string;
  field?: string;
  formation?: string;
  longitude: number;
  latitude: number;
  elevation?: number;
  totalDepth?: number;
  createdAt: string;
  updatedAt: string;
}

export type WellType = 'PRODUCTION' | 'INJECTION' | 'EXPLORATION' | 'MONITORING' | 'DISPOSAL' | 'WATER' | 'GAS' | 'OIL' | 'GEOTHERMAL';
export type WellStatus = 'PRODUCING' | 'SHUT_IN' | 'ABANDONED' | 'PLUGGED' | 'DRILLING' | 'COMPLETING' | 'WORKOVER';

// Inspections
export interface Inspection {
  id: string;
  projectId: string;
  assetId?: string;
  inspectorId: string;
  title: string;
  description?: string;
  type: InspectionType;
  status: InspectionStatus;
  severity: InspectionSeverity;
  scheduledAt?: string;
  startedAt?: string;
  completedAt?: string;
  longitude?: number;
  latitude?: number;
  score?: number;
  passedCount: number;
  failedCount: number;
  naCount: number;
  createdAt: string;
  updatedAt: string;
  project?: Pick<Project, 'id' | 'name'>;
  asset?: Pick<Asset, 'id' | 'name' | 'code'>;
  inspector?: Pick<User, 'id' | 'firstName' | 'lastName'>;
}

export type InspectionType = 'ROUTINE' | 'SAFETY' | 'ENVIRONMENTAL' | 'STRUCTURAL' | 'ELECTRICAL' | 'PIPELINE' | 'WELL' | 'EQUIPMENT';
export type InspectionStatus = 'SCHEDULED' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED' | 'CANCELLED';
export type InspectionSeverity = 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW' | 'INFORMATIONAL';

// Surveys
export interface Survey {
  id: string;
  projectId: string;
  name: string;
  description?: string;
  type: SurveyType;
  status: SurveyStatus;
  plannedDate?: string;
  startDate?: string;
  endDate?: string;
  area?: number;
  lengthKm?: number;
  createdAt: string;
  updatedAt: string;
}

export type SurveyType = 'TOPOGRAPHIC' | 'GEOLOGICAL' | 'ENVIRONMENTAL' | 'INFRASTRUCTURE' | 'DRONE_AERIAL' | 'GROUND_PENETRATING_RADAR' | 'SEISMIC' | 'GEOCHEMICAL' | 'HYDROLOGICAL';
export type SurveyStatus = 'PLANNED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED' | 'UNDER_REVIEW';

// Notifications
export interface Notification {
  id: string;
  organizationId: string;
  userId: string;
  type: NotificationType;
  title: string;
  message: string;
  data: Record<string, unknown>;
  readAt?: string;
  actionUrl?: string;
  createdAt: string;
}

export type NotificationType = 'SYSTEM' | 'ALERT' | 'REMINDER' | 'INFO' | 'WARNING' | 'CRITICAL';

// Dashboard
export interface ExecutiveDashboard {
  kpis: {
    totalProjects: number;
    activeProjects: number;
    totalAssets: number;
    operationalAssets: number;
    assetOperationalRate: number;
    totalWells: number;
    totalPipelines: number;
    totalInspections: number;
    criticalInspections: number;
    pendingInspections: number;
    recentSurveys: number;
  };
  charts: {
    assetsByStatus: Array<{ status: string; _count: number }>;
    projectsByType: Array<{ type: string; _count: number }>;
    inspectionTrend: Array<{ status: string; _count: number }>;
  };
  lastUpdated: string;
}

// Map
export interface MapViewState {
  longitude: number;
  latitude: number;
  zoom: number;
  bearing: number;
  pitch: number;
}

export interface SavedMapView {
  id: string;
  name: string;
  description?: string;
  centerLon: number;
  centerLat: number;
  zoom: number;
  bearing: number;
  pitch: number;
  layerStates: unknown[];
  isDefault: boolean;
  createdAt: string;
}
