export type OrderStatus =
  | "PENDIENTE"
  | "ENVIADA"
  | "CONFIRMADA"
  | "PARCIALMENTE_RECIBIDA"
  | "RECIBIDA"
  | "CANCELADA";

export type Order = {
  id: string;
  product: string;
  provider: string;
  quantity: number;
  unitPrice: number;
  total: number;
  status: OrderStatus;
  createdBy: string;
  approvedBy?: string;
  createdAt: string;
  sentAt?: string;
  confirmedAt?: string;
  receivedAt?: string;
  cancelReason?: string;
  lot?: string;
  receivedQty?: number;
};

export type InventoryItem = {
  id: string;
  product: string;
  existence: number;
  inTransit: number;
  reorderPoint: number;
  maxStock: number;
  providerMin: number;
};

export type Provider = {
  id: string;
  name: string;
  active: boolean;
  priceScore: number;
  fulfillment: number;
  leadTimeDays: number;
  quality: number;
  totalScore: number;
};

export type EventItem = {
  id: string;
  date: string;
  event: string;
  order: string;
  from: string;
  to: string;
  user: string;
};

export const initialOrders: Order[] = [
  { id: "OC-2026-019", product: "Aceite vegetal 5 L", provider: "Distribuidora Norte", quantity: 80, unitPrice: 1050, total: 84000, status: "PENDIENTE", createdBy: "maria.perez", createdAt: "30/11/2026 09:20" },
  { id: "OC-2026-018", product: "Arroz indispensable 25 lb", provider: "Agro Sur", quantity: 120, unitPrice: 720, total: 86400, status: "PENDIENTE", createdBy: "maria.perez", createdAt: "30/11/2026 08:45" },
  { id: "OC-2026-017", product: "Leche evaporada", provider: "Lácteos Este", quantity: 60, unitPrice: 680, total: 40800, status: "ENVIADA", createdBy: "maria.perez", approvedBy: "carlos.martinez", createdAt: "29/11/2026 14:10", sentAt: "29/11/2026 14:30" },
  { id: "OC-2026-016", product: "Azúcar morena 50 lb", provider: "Dulce Norte", quantity: 60, unitPrice: 1450, total: 87000, status: "CONFIRMADA", createdBy: "maria.perez", approvedBy: "carlos.martinez", createdAt: "28/11/2026 10:00", sentAt: "28/11/2026 10:20", confirmedAt: "28/11/2026 16:00" },
  { id: "OC-2026-015", product: "Leche evaporada", provider: "Lácteos Este", quantity: 120, unitPrice: 680, total: 81600, status: "PARCIALMENTE_RECIBIDA", createdBy: "maria.perez", approvedBy: "carlos.martinez", createdAt: "27/11/2026 09:00", sentAt: "27/11/2026 09:15", confirmedAt: "27/11/2026 13:00", receivedQty: 70, lot: "LOT-2026-1142" },
  { id: "OC-2026-014", product: "Café molido 1 lb", provider: "Distribuidora Norte", quantity: 90, unitPrice: 420, total: 37800, status: "RECIBIDA", createdBy: "maria.perez", approvedBy: "carlos.martinez", createdAt: "25/11/2026 11:00", sentAt: "25/11/2026 11:10", confirmedAt: "25/11/2026 15:00", receivedAt: "27/11/2026 10:00", receivedQty: 90, lot: "LOT-2026-1140" },
  { id: "OC-2026-013", product: "Harina de trigo", provider: "Agro Sur", quantity: 40, unitPrice: 980, total: 39200, status: "CANCELADA", createdBy: "maria.perez", createdAt: "24/11/2026 09:30", cancelReason: "El precio supera el presupuesto aprobado del mes" },
];

export const inventory: InventoryItem[] = [
  { id: "P-001", product: "Aceite vegetal 5 L", existence: 42, inTransit: 0, reorderPoint: 50, maxStock: 120, providerMin: 80 },
  { id: "P-002", product: "Arroz indispensable 25 lb", existence: 18, inTransit: 0, reorderPoint: 30, maxStock: 150, providerMin: 100 },
  { id: "P-003", product: "Leche evaporada", existence: 61, inTransit: 10, reorderPoint: 80, maxStock: 200, providerMin: 60 },
  { id: "P-004", product: "Azúcar morena 50 lb", existence: 140, inTransit: 0, reorderPoint: 60, maxStock: 180, providerMin: 40 },
  { id: "P-005", product: "Café molido 1 lb", existence: 88, inTransit: 24, reorderPoint: 70, maxStock: 160, providerMin: 50 },
];

export const providers: Provider[] = [
  { id: "PR-01", name: "Distribuidora Norte", active: true, priceScore: 0.40, fulfillment: 92, leadTimeDays: 3, quality: 95, totalScore: 0.96 },
  { id: "PR-02", name: "Agro Sur", active: true, priceScore: 0.36, fulfillment: 86, leadTimeDays: 4, quality: 92, totalScore: 0.87 },
  { id: "PR-03", name: "Lácteos Este", active: true, priceScore: 0.32, fulfillment: 80, leadTimeDays: 5, quality: 88, totalScore: 0.84 },
  { id: "PR-04", name: "Dulce Norte", active: true, priceScore: 0.34, fulfillment: 88, leadTimeDays: 4, quality: 90, totalScore: 0.86 },
  { id: "PR-05", name: "Café Verde", active: false, priceScore: 0.30, fulfillment: 70, leadTimeDays: 6, quality: 85, totalScore: 0.72 },
];

export const initialEvents: EventItem[] = [
  { id: "EV-001", date: "30/11/2026 09:12", event: "Alerta de reorden", order: "—", from: "—", to: "Alerta generada", user: "sistema" },
  { id: "EV-002", date: "30/11/2026 09:20", event: "Orden creada", order: "OC-2026-019", from: "—", to: "PENDIENTE", user: "maria.perez" },
  { id: "EV-003", date: "30/11/2026 08:45", event: "Orden creada", order: "OC-2026-018", from: "—", to: "PENDIENTE", user: "maria.perez" },
  { id: "EV-004", date: "29/11/2026 14:30", event: "Orden aprobada y emitida", order: "OC-2026-017", from: "PENDIENTE", to: "ENVIADA", user: "carlos.martinez" },
  { id: "EV-005", date: "29/11/2026 18:00", event: "Alerta de seguimiento", order: "OC-2026-017", from: "ENVIADA", to: "ENVIADA", user: "sistema" },
  { id: "EV-006", date: "28/11/2026 16:00", event: "Proveedor confirmó", order: "OC-2026-016", from: "ENVIADA", to: "CONFIRMADA", user: "maria.perez" },
  { id: "EV-007", date: "28/11/2026 14:22", event: "Recepción parcial", order: "OC-2026-015", from: "CONFIRMADA", to: "PARCIALMENTE_RECIBIDA", user: "almacen" },
  { id: "EV-008", date: "27/11/2026 10:00", event: "Recepción total", order: "OC-2026-014", from: "CONFIRMADA", to: "RECIBIDA", user: "almacen" },
  { id: "EV-009", date: "24/11/2026 10:10", event: "Orden rechazada", order: "OC-2026-013", from: "PENDIENTE", to: "CANCELADA", user: "carlos.martinez" },
];

export const statusTone: Record<OrderStatus, string> = {
  PENDIENTE: "bg-amber-50 text-amber-700 ring-amber-200",
  ENVIADA: "bg-sky-50 text-sky-700 ring-sky-200",
  CONFIRMADA: "bg-indigo-50 text-indigo-700 ring-indigo-200",
  PARCIALMENTE_RECIBIDA: "bg-orange-50 text-orange-700 ring-orange-200",
  RECIBIDA: "bg-emerald-50 text-emerald-700 ring-emerald-200",
  CANCELADA: "bg-rose-50 text-rose-700 ring-rose-200",
};

export function formatRD(value: number) {
  return "RD$ " + value.toLocaleString("es-DO");
}
