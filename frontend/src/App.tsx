import { useEffect, useState } from "react";
import {
  createDevice,
  deleteDevice,
  fetchDevices,
  updateDevice,
  updateDeviceStatus,
} from "./api";
import DeviceForm from "./DeviceForm";
import { DEVICE_STATUSES, STATUS_LABELS } from "./types";
import type { Device, DeviceInput } from "./types";
import "./App.css";

function App() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [editingDevice, setEditingDevice] = useState<Device | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);

  async function loadDevices() {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchDevices();
      setDevices(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "機器一覧の取得に失敗しました");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDevices();
  }, []);

  async function handleFormSubmit(input: DeviceInput) {
    if (editingDevice) {
      const updated = await updateDevice(editingDevice.id, input);
      setDevices((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
      setEditingDevice(null);
    } else {
      const created = await createDevice(input);
      setDevices((prev) => [...prev, created]);
    }
  }

  async function handleStatusChange(device: Device, status: Device["status"]) {
    setRowError(null);
    try {
      const updated = await updateDeviceStatus(device.id, status);
      setDevices((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    } catch (err) {
      setRowError(err instanceof Error ? err.message : "ステータス変更に失敗しました");
    }
  }

  async function handleDelete(device: Device) {
    if (!window.confirm(`「${device.name}」を削除しますか？`)) return;
    setRowError(null);
    try {
      await deleteDevice(device.id);
      setDevices((prev) => prev.filter((d) => d.id !== device.id));
      if (editingDevice?.id === device.id) {
        setEditingDevice(null);
      }
    } catch (err) {
      setRowError(err instanceof Error ? err.message : "削除に失敗しました");
    }
  }

  return (
    <div className="page">
      <h1>機器管理</h1>

      <DeviceForm
        key={editingDevice?.id ?? "new"}
        editingDevice={editingDevice}
        onSubmit={handleFormSubmit}
        onCancelEdit={() => setEditingDevice(null)}
      />

      <section className="device-list">
        <h2>機器一覧</h2>

        {loading && <p>読み込み中...</p>}
        {error && <p className="form-error">{error}</p>}
        {rowError && <p className="form-error">{rowError}</p>}

        {!loading && !error && devices.length === 0 && (
          <p>登録されている機器はありません。上のフォームから登録してください。</p>
        )}

        {!loading && !error && devices.length > 0 && (
          <table>
            <thead>
              <tr>
                <th>機器名</th>
                <th>資産番号</th>
                <th>設置場所</th>
                <th>ステータス</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              {devices.map((device) => (
                <tr key={device.id}>
                  <td>{device.name}</td>
                  <td>{device.serial_number || "-"}</td>
                  <td>{device.location || "-"}</td>
                  <td>
                    <select
                      value={device.status}
                      onChange={(e) =>
                        handleStatusChange(device, e.target.value as Device["status"])
                      }
                    >
                      {DEVICE_STATUSES.map((status) => (
                        <option key={status} value={status}>
                          {STATUS_LABELS[status]}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="actions">
                    <button type="button" onClick={() => setEditingDevice(device)}>
                      編集
                    </button>
                    <button type="button" onClick={() => handleDelete(device)}>
                      削除
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </section>
    </div>
  );
}

export default App;
