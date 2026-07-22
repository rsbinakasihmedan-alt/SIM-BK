import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

// RS. Bina Kasih — Jl. Tahi Bonar Simatupang No.148, Medan Sunggal, Medan
const RS_LAT = 3.5860;
const RS_LNG = 98.6147;

// Small offset helper for nearby coords
const near = (lat: number, lng: number, dLat = 0, dLng = 0): [number, number] =>
  [lat + dLat, lng + dLng];

async function main() {
  console.log("🌱 Seeding RS. Bina Kasih Fleet DB...");

  const pwHash = await bcrypt.hash("password123", 12);

  // ── Users ──
  const superAdmin = await prisma.user.upsert({
    where: { email: "admin@binakasih.co.id" },
    update: {},
    create: { name: "Administrator", email: "admin@binakasih.co.id", password: pwHash, role: "SUPER_ADMIN", phone: "081234567890" },
  });

  await prisma.user.upsert({
    where: { email: "kaops@binakasih.co.id" },
    update: {},
    create: { name: "Kepala Operasional", email: "kaops@binakasih.co.id", password: pwHash, role: "KEPALA_OPERASIONAL", phone: "081234567891" },
  });

  const driverData = [
    { name: "Budi Santoso",    email: "budi@binakasih.co.id",    phone: "081111111111" },
    { name: "Ahmad Fauzi",     email: "ahmad@binakasih.co.id",   phone: "081222222222" },
    { name: "Siti Rahayu",     email: "siti@binakasih.co.id",    phone: "081333333333" },
    { name: "Rizky Pratama",   email: "rizky@binakasih.co.id",   phone: "081444444444" },
    { name: "Joko Susanto",    email: "joko@binakasih.co.id",    phone: "081555555555" },
    { name: "Dewi Lestari",    email: "dewi@binakasih.co.id",    phone: "081666666666" },
    { name: "Hendra Wijaya",   email: "hendra@binakasih.co.id",  phone: "081777777777" },
  ];

  const driverUsers = await Promise.all(
    driverData.map(d =>
      prisma.user.upsert({
        where: { email: d.email },
        update: {},
        create: { name: d.name, email: d.email, password: pwHash, role: "DRIVER", phone: d.phone },
      })
    )
  );

  // ── Drivers ──
  const drivers = await Promise.all(
    driverUsers.map((u, i) =>
      prisma.driver.upsert({
        where: { userId: u.id },
        update: {},
        create: {
          userId: u.id,
          nik: `3404150190${String(i + 1).padStart(4, "0")}`,
          simNumber: `7700${String(100000 + i)}`,
          simType: i < 4 ? "B1" : "A",
          simExpiry: new Date(2027, (i + 2) % 12, 15),
          rating: parseFloat((4.3 + Math.random() * 0.7).toFixed(1)),
          totalTrips: 15 + i * 12,
          totalKm: 400 + i * 350,
        },
      })
    )
  );

  // ── Vehicles ──
  // Koordinat disebar di sekitar RS
  const vehiclesData = [
    {
      code: "AMB-01", name: "Ambulans BK 01", category: "AMBULANS" as const,
      plate: "BK 1001 RS", brand: "Toyota", model: "HiAce", year: 2021,
      color: "Putih", fuelCap: 65, km: 24350,
      lat: near(RS_LAT, RS_LNG, -0.024, -0.017)[0],
      lng: near(RS_LAT, RS_LNG, -0.024, -0.017)[1],
      speed: 58, loc: "Jl. Gatot Subroto, Medan", status: "BERJALAN" as const,
    },
    {
      code: "BUS-01", name: "Bus BK 02", category: "BUS" as const,
      plate: "BK 2002 RS", brand: "Isuzu", model: "Elf", year: 2020,
      color: "Biru", fuelCap: 100, km: 58200,
      lat: near(RS_LAT, RS_LNG, -0.013, -0.029)[0],
      lng: near(RS_LAT, RS_LNG, -0.013, -0.029)[1],
      speed: 42, loc: "Jl. Ringroad Medan", status: "BERJALAN" as const,
    },
    {
      code: "OPS-01", name: "Mobil Ops BK 05", category: "MOBIL_OPERASIONAL" as const,
      plate: "BK 5005 RS", brand: "Toyota", model: "Avanza", year: 2022,
      color: "Putih", fuelCap: 45, km: 12100,
      lat: near(RS_LAT, RS_LNG, 0.017, 0.011)[0],
      lng: near(RS_LAT, RS_LNG, 0.017, 0.011)[1],
      speed: 35, loc: "Jl. Sunggal Medan", status: "BERJALAN" as const,
    },
    {
      code: "OPS-02", name: "Mobil Ops BK 07", category: "MOBIL_OPERASIONAL" as const,
      plate: "BK 7007 RS", brand: "Honda", model: "Brio", year: 2023,
      color: "Hitam", fuelCap: 40, km: 5200,
      lat: near(RS_LAT, RS_LNG, -0.002, 0.002)[0],
      lng: near(RS_LAT, RS_LNG, -0.002, 0.002)[1],
      speed: 0, loc: "Parkir RS. Bina Kasih", status: "STANDBY" as const,
    },
    {
      code: "AMB-02", name: "Ambulans BK 03", category: "AMBULANS" as const,
      plate: "BK 3003 RS", brand: "Toyota", model: "HiAce", year: 2019,
      color: "Putih", fuelCap: 65, km: 87400,
      lat: near(RS_LAT, RS_LNG, -0.003, -0.001)[0],
      lng: near(RS_LAT, RS_LNG, -0.003, -0.001)[1],
      speed: 0, loc: "Standby IGD RS. Bina Kasih", status: "STANDBY" as const,
    },
    {
      code: "DIR-01", name: "Mobil Direksi 01", category: "MOBIL_DIREKSI" as const,
      plate: "BK 9001 RS", brand: "Toyota", model: "Camry", year: 2022,
      color: "Hitam", fuelCap: 60, km: 18900,
      lat: near(RS_LAT, RS_LNG, 0.009, 0.005)[0],
      lng: near(RS_LAT, RS_LNG, 0.009, 0.005)[1],
      speed: 0, loc: "Parkir Direksi RS. Bina Kasih", status: "AKTIF" as const,
    },
    {
      code: "BUS-02", name: "Bus BK 03", category: "BUS" as const,
      plate: "BK 2003 RS", brand: "Isuzu", model: "Elf", year: 2021,
      color: "Biru", fuelCap: 100, km: 42100,
      lat: near(RS_LAT, RS_LNG, -0.005, -0.006)[0],
      lng: near(RS_LAT, RS_LNG, -0.005, -0.006)[1],
      speed: 0, loc: "Bengkel Resmi Isuzu Medan", status: "MAINTENANCE" as const,
    },
    {
      code: "LOG-01", name: "Kend. Logistik 01", category: "KENDARAAN_LOGISTIK" as const,
      plate: "BK 6001 RS", brand: "Mitsubishi", model: "Colt L300", year: 2020,
      color: "Putih", fuelCap: 80, km: 33500,
      lat: near(RS_LAT, RS_LNG, -0.010, -0.014)[0],
      lng: near(RS_LAT, RS_LNG, -0.010, -0.014)[1],
      speed: 0, loc: "Gudang Farmasi RS. Bina Kasih", status: "STANDBY" as const,
    },
    {
      code: "OPS-03", name: "Mobil Ops BK 09", category: "MOBIL_OPERASIONAL" as const,
      plate: "BK 9009 RS", brand: "Suzuki", model: "Ertiga", year: 2022,
      color: "Silver", fuelCap: 45, km: 9800,
      lat: near(RS_LAT, RS_LNG, 0.005, 0.020)[0],
      lng: near(RS_LAT, RS_LNG, 0.005, 0.020)[1],
      speed: 47, loc: "Jl. TB Simatupang Medan", status: "BERJALAN" as const,
    },
  ];

  const vehicles = await Promise.all(
    vehiclesData.map((v, i) =>
      prisma.vehicle.upsert({
        where: { code: v.code },
        update: { lastLatitude: v.lat, lastLongitude: v.lng, lastSpeed: v.speed, status: v.status, lastSeenAt: new Date() },
        create: {
          code: v.code, name: v.name, category: v.category,
          plateNumber: v.plate, brand: v.brand, model: v.model,
          year: v.year, color: v.color, fuelCapacity: v.fuelCap,
          currentKm: v.km, status: v.status,
          lastLatitude: v.lat, lastLongitude: v.lng,
          lastSpeed: v.speed, lastLocation: v.loc, lastSeenAt: new Date(),
          currentDriverId: i < drivers.length ? drivers[i].id : undefined,
        },
      })
    )
  );

  // ── Trips ──
  const now = new Date();
  const tripData = [
    {
      vIdx: 0, dIdx: 0, status: "ONGOING" as const,
      origin: "RS. Bina Kasih", destination: "RSUP H. Adam Malik",
      purpose: "ANTAR_PASIEN" as const,
      departure: new Date(now.getTime() - 45 * 60000),
      startKm: 24280, isEmergency: false,
    },
    {
      vIdx: 1, dIdx: 1, status: "ONGOING" as const,
      origin: "RS. Bina Kasih", destination: "Terminal Amplas Medan",
      purpose: "ANTAR_JEMPUT_KARYAWAN" as const,
      departure: new Date(now.getTime() - 20 * 60000),
      startKm: 58130, isEmergency: false,
    },
    {
      vIdx: 2, dIdx: 2, status: "ONGOING" as const,
      origin: "RS. Bina Kasih", destination: "Apotek Kimia Farma Jl. Gatot Subroto",
      purpose: "LOGISTIK" as const,
      departure: new Date(now.getTime() - 15 * 60000),
      startKm: 12060, isEmergency: false,
    },
    {
      vIdx: 8, dIdx: 6, status: "ONGOING" as const,
      origin: "RS. Bina Kasih", destination: "Dinas Kesehatan Kota Medan",
      purpose: "KUNJUNGAN_DINAS" as const,
      departure: new Date(now.getTime() - 30 * 60000),
      startKm: 9755, isEmergency: false,
    },
    {
      vIdx: 0, dIdx: 0, status: "COMPLETED" as const,
      origin: "RS. Bina Kasih", destination: "RSUP H. Adam Malik",
      purpose: "EMERGENCY" as const,
      departure: new Date(now.getTime() - 3 * 3600000),
      startKm: 24100, endKm: 24280, isEmergency: true,
      totalDistance: 18, fuelConsumed: 3.2,
    },
    {
      vIdx: 3, dIdx: 3, status: "COMPLETED" as const,
      origin: "RS. Bina Kasih", destination: "Kantor BPJS Medan",
      purpose: "OPERASIONAL" as const,
      departure: new Date(now.getTime() - 5 * 3600000),
      startKm: 5150, endKm: 5200, isEmergency: false,
      totalDistance: 9, fuelConsumed: 1.5,
    },
    {
      vIdx: 4, dIdx: 4, status: "COMPLETED" as const,
      origin: "RS. Bina Kasih", destination: "Rumah Pasien - Medan Helvetia",
      purpose: "JEMPUT_PASIEN" as const,
      departure: new Date(now.getTime() - 2 * 3600000),
      startKm: 87350, endKm: 87400, isEmergency: false,
      totalDistance: 12, fuelConsumed: 2.8,
    },
    {
      vIdx: 1, dIdx: 1, status: "COMPLETED" as const,
      origin: "Terminal Amplas", destination: "RS. Bina Kasih",
      purpose: "ANTAR_JEMPUT_KARYAWAN" as const,
      departure: new Date(now.getTime() - 8 * 3600000),
      startKm: 57900, endKm: 58130, isEmergency: false,
      totalDistance: 14, fuelConsumed: 3.5,
    },
  ];

  for (const t of tripData) {
    await prisma.trip.create({
      data: {
        vehicleId:    vehicles[t.vIdx].id,
        driverId:     drivers[t.dIdx].id,
        status:       t.status,
        purpose:      t.purpose,
        origin:       t.origin,
        destination:  t.destination,
        departureTime: t.departure,
        arrivalTime:   t.status === "COMPLETED" ? new Date(t.departure.getTime() + 3600000) : undefined,
        startKm:      t.startKm,
        endKm:        "endKm" in t ? (t as { endKm?: number }).endKm : undefined,
        totalDistance: "totalDistance" in t ? (t as { totalDistance?: number }).totalDistance : undefined,
        fuelConsumed:  "fuelConsumed" in t ? (t as { fuelConsumed?: number }).fuelConsumed : undefined,
        isEmergency:  t.isEmergency,
      },
    });
  }

  // ── Fuel logs ──
  const fuelData = [
    { vIdx: 0, dIdx: 0, liters: 45, price: 10000, km: 24100, prevKm: 23765, date: new Date(now.getTime() - 2 * 86400000) },
    { vIdx: 1, dIdx: 1, liters: 80, price: 10000, km: 58000, prevKm: 57445, date: new Date(now.getTime() - 3 * 86400000) },
    { vIdx: 3, dIdx: 3, liters: 38, price: 10000, km: 5100,  prevKm: 4850,  date: new Date(now.getTime() - 1 * 86400000) },
    { vIdx: 2, dIdx: 2, liters: 35, price: 10000, km: 11900, prevKm: 11500, date: new Date(now.getTime() - 4 * 86400000) },
    { vIdx: 4, dIdx: 4, liters: 50, price: 10000, km: 87200, prevKm: 86829, date: new Date(now.getTime() - 2 * 86400000) },
    { vIdx: 5, dIdx: 5, liters: 40, price: 10000, km: 18800, prevKm: 18430, date: new Date(now.getTime() - 5 * 86400000) },
    { vIdx: 7, dIdx: 6, liters: 65, price: 10000, km: 33400, prevKm: 32980, date: new Date(now.getTime() - 1 * 86400000) },
    { vIdx: 8, dIdx: 6, liters: 30, price: 10000, km: 9700,  prevKm: 9430,  date: new Date(now.getTime() - 3 * 86400000) },
  ];

  for (const f of fuelData) {
    const kmDiff = f.km - f.prevKm;
    const eff    = Math.round((kmDiff / f.liters) * 10) / 10;
    await prisma.fuelLog.create({
      data: {
        vehicleId: vehicles[f.vIdx].id,
        driverId: drivers[f.dIdx].id,
        date: f.date,
        spbu: "SPBU Pertamina Jl. TB Simatupang Medan",
        liters: f.liters,
        pricePerLiter: f.price,
        totalCost: f.liters * f.price,
        odometer: f.km,
        prevOdometer: f.prevKm,
        kmDiff, efficiency: eff,
        isAnomaly: eff < 6,
      },
    });
  }

  // ── Maintenance ──
  await prisma.maintenanceLog.createMany({
    skipDuplicates: true,
    data: [
      { vehicleId: vehicles[0].id, type: "GANTI_OLI",    status: "SCHEDULED",  scheduledDate: new Date(now.getTime() + 7 * 86400000),  scheduledKm: 24500 },
      { vehicleId: vehicles[0].id, type: "SERVIS_RUTIN", status: "SCHEDULED",  scheduledDate: new Date(now.getTime() + 14 * 86400000), scheduledKm: 25000 },
      { vehicleId: vehicles[6].id, type: "GANTI_BAN",    status: "SCHEDULED",  scheduledDate: new Date(now.getTime() - 5 * 86400000) },
      { vehicleId: vehicles[2].id, type: "SERVIS_RUTIN", status: "COMPLETED",  scheduledDate: new Date(now.getTime() - 30 * 86400000), completedDate: new Date(now.getTime() - 28 * 86400000), completedKm: 11800, cost: 450000 },
      { vehicleId: vehicles[4].id, type: "TUNE_UP",      status: "SCHEDULED",  scheduledDate: new Date(now.getTime() + 3 * 86400000),  scheduledKm: 88000 },
      { vehicleId: vehicles[7].id, type: "SERVICE_AC",   status: "IN_PROGRESS",scheduledDate: new Date(now.getTime() - 1 * 86400000),  workshop: "Bengkel AC Dingin" },
    ],
  });

  // ── Notifications ──
  const notifData = [
    { type: "BBM_ANOMALI"          as const, severity: "CRITICAL" as const, title: "Konsumsi BBM Abnormal",   message: "Mobil Ops BK 07 efisiensi 6.3 km/L, 35% di bawah rata-rata. Segera cek injektor & filter.",   vehicleId: vehicles[3].id },
    { type: "MAINTENANCE_REMINDER" as const, severity: "WARNING"  as const, title: "Servis Jatuh Tempo",      message: "Ambulans BK 01 — Ganti Oli mendekati batas KM 24500. Segera jadwalkan servis.",               vehicleId: vehicles[0].id },
    { type: "DOCUMENT_EXPIRED"     as const, severity: "CRITICAL" as const, title: "STNK Sudah Expired",      message: "Bus BK 03 — STNK telah melewati batas berlaku. Risiko tilang, segera perpanjang.",            vehicleId: vehicles[6].id },
    { type: "GEOFENCE_ALERT"       as const, severity: "WARNING"  as const, title: "Geofence: Keluar Area",   message: "Bus BK 02 terdeteksi keluar dari area operasional yang ditentukan.",                           vehicleId: vehicles[1].id },
    { type: "GPS_OFFLINE"          as const, severity: "INFO"     as const, title: "GPS Offline",             message: "Kend. Logistik 01 tidak mengirim data GPS selama 2 jam terakhir.",                            vehicleId: vehicles[7].id },
    { type: "EMERGENCY"            as const, severity: "CRITICAL" as const, title: "Ambulans Emergency",      message: "Ambulans BK 01 dalam perjalanan emergency ke RSUP Dr. Sardjito. ETA 12 menit.",                vehicleId: vehicles[0].id },
  ];

  for (const n of notifData) {
    await prisma.notification.create({
      data: { ...n, userId: superAdmin.id },
    });
  }

  console.log("✅ Seed selesai!");
  console.log("   Akun login:");
  console.log("   admin@binakasih.co.id / password123  (Super Admin)");
  console.log("   kaops@binakasih.co.id / password123  (Kepala Ops)");
  console.log("   budi@binakasih.co.id  / password123  (Driver)");
}

main()
  .catch(e => { console.error(e); process.exit(1); })
  .finally(() => prisma.$disconnect());
