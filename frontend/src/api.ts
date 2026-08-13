import type { Device, DeviceInput, DeviceStatus } from "./types";

const API_BASE = "http://localhost:8000/api";

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    let detail = `リクエストに失敗しました (status: ${res.status})`;
    try {
      const body = await res.json();
      if (body?.detail) {
        detail = Array.isArray(body.detail)
          ? body.detail.map((d: { msg: string }) => d.msg).join(", ")
          : String(body.detail);
      }
    } catch {
      // ignore body parse errors, use default message
    }
    throw new Error(detail);
  }
  if (res.status === 204) {
    return undefined as T;
  }
  return res.json() as Promise<T>;
}

export function fetchDevices(): Promise<Device[]> {
  return fetch(`${API_BASE}/devices`).then((res) => handleResponse<Device[]>(res));
}

export function createDevice(input: DeviceInput): Promise<Device> {
  return fetch(`${API_BASE}/devices`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  }).then((res) => handleResponse<Device>(res));
}

export function updateDevice(id: number, input: DeviceInput): Promise<Device> {
  return fetch(`${API_BASE}/devices/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(input),
  }).then((res) => handleResponse<Device>(res));
}

export function updateDeviceStatus(id: number, status: DeviceStatus): Promise<Device> {
  return fetch(`${API_BASE}/devices/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  }).then((res) => handleResponse<Device>(res));
}

export function deleteDevice(id: number): Promise<void> {
  return fetch(`${API_BASE}/devices/${id}`, { method: "DELETE" }).then((res) =>
    handleResponse<void>(res)
  );
}
