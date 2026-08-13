export const DEVICE_STATUSES = [
  "available",
  "in_use",
  "maintenance",
  "retired",
] as const;

export type DeviceStatus = (typeof DEVICE_STATUSES)[number];

export const STATUS_LABELS: Record<DeviceStatus, string> = {
  available: "利用可能",
  in_use: "使用中",
  maintenance: "メンテナンス中",
  retired: "廃棄",
};

export interface Device {
  id: number;
  name: string;
  serial_number: string | null;
  location: string | null;
  status: DeviceStatus;
  created_at: string;
  updated_at: string;
}

export interface DeviceInput {
  name: string;
  serial_number: string | null;
  location: string | null;
  status: DeviceStatus;
}
