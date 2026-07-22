// ─────────────────────────────────────────
// RS. BINA KASIH — Shared TypeScript Types
// ─────────────────────────────────────────

export type UserRole =
  | "SUPER_ADMIN"
  | "ADMIN_KENDARAAN"
  | "DRIVER"
  | "KEPALA_OPERASIONAL"
  | "DIREKSI";

export type VehicleCategory =
  | "AMBULANS"
  | "BUS"
  | "MOBIL_OPERASIONAL"
  | "MOBIL_DIREKSI"
  | "KENDARAAN_LOGISTIK"
  | "KENDARAAN_MAINTENANCE";

export type VehicleStatus =
  | "AKTIF"
  | "STANDBY"
  | "BERJALAN"
  | "MAINTENANCE"
  | "TIDAK_AKTIF";

export type TripStatus = "PLANNED" | "ONGOING" | "COMPLETED" | "CANCELLED";

export type MaintenanceStatus =
  | "SCHEDULED"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "CANCELLED";

export type NotificationType =
  | "BBM_ANOMALI"
  | "MAINTENANCE_REMINDER"
  | "DOCUMENT_EXPIRED"
  | "GEOFENCE_ALERT"
  | "EMERGENCY"
  | "SYSTEM"
  | "DRIVER_ALERT"
  | "GPS_OFFLINE";

// ── API Response wrapper ──
export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  meta?: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

// ── Dashboard KPIs ──
export interface DashboardStats {
  totalVehicles: number;
  activeVehicles: number;
  inactiveVehicles: number;
  maintenanceVehicles: number;
  totalTripsToday: number;
  totalTripsWeek: number;
  tripsTrend: number; // percentage vs last week
  totalFuelLiters: number;
  totalFuelCost: number;
  fuelTrend: number;
  avgEfficiency: number;
  efficiencyTrend: number;
  ambulanceOnDuty: number;
  activeAlerts: number;
}

// ── Vehicle with relations ──
export interface VehicleWithDriver {
  id: string;
  code: string;
  name: string;
  category: VehicleCategory;
  plateNumber: string;
  brand: string;
  model: string;
  year: number;
  color: string;
  fuelCapacity: number;
  currentKm: number;
  status: VehicleStatus;
  lastLatitude?: number | null;
  lastLongitude?: number | null;
  lastSpeed?: number | null;
  lastLocation?: string | null;
  lastSeenAt?: string | null;
  currentDriver?: {
    id: string;
    user: { name: string; avatar?: string | null };
  } | null;
  _count?: {
    trips: number;
    fuelLogs: number;
  };
}

// ── Trip with relations ──
export interface TripWithRelations {
  id: string;
  tripNumber: string;
  vehicleId: string;
  driverId: string;
  status: TripStatus;
  purpose: string;
  origin: string;
  destination: string;
  notes?: string | null;
  departureTime: string;
  arrivalTime?: string | null;
  startKm: number;
  endKm?: number | null;
  totalDistance?: number | null;
  fuelConsumed?: number | null;
  efficiency?: number | null;
  isEmergency: boolean;
  vehicle: { name: string; code: string; category: VehicleCategory };
  driver: { user: { name: string } };
}

// ── Fuel log ──
export interface FuelLogWithRelations {
  id: string;
  date: string;
  vehicleId: string;
  driverId: string;
  spbu: string;
  liters: number;
  pricePerLiter: number;
  totalCost: number;
  odometer: number;
  prevOdometer?: number | null;
  kmDiff?: number | null;
  efficiency?: number | null;
  receiptUrl?: string | null;
  isAnomaly: boolean;
  anomalyNote?: string | null;
  vehicle: { name: string; code: string; category: VehicleCategory };
  driver: { user: { name: string } };
}

// ── Maintenance schedule item ──
export interface MaintenanceItem {
  type: string;
  icon: string;
  dueDate?: string | null;
  dueKm?: number | null;
  currentKm?: number;
  status: "safe" | "warning" | "overdue";
}

// ── GPS position ──
export interface GpsPosition {
  vehicleId: string;
  lat: number;
  lng: number;
  speed: number;
  heading?: number;
  timestamp: string;
  location?: string;
}

// ── Notification ──
export interface NotificationItem {
  id: string;
  type: NotificationType;
  severity: "INFO" | "WARNING" | "CRITICAL";
  title: string;
  message: string;
  vehicleId?: string | null;
  isRead: boolean;
  createdAt: string;
}
