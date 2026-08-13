import { useEffect, useMemo, useRef, useState } from "react";
import {
  createDevice,
  deleteDevice,
  fetchDevices,
  updateDevice,
  updateDeviceStatus,
} from "./api";
import DeviceForm from "./DeviceForm";
import { DEVICE_STATUSES, STATUS_LABELS } from "./types";
import type { Device, DeviceInput, DeviceStatus } from "./types";
import "./App.css";

function SearchIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <circle cx="7" cy="7" r="5" stroke="currentColor" strokeWidth="1.5" />
      <path d="M11 11L14.5 14.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
    </svg>
  );
}

function CaretIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden="true" className="status-caret">
      <path d="M2.5 4L5 6.5L7.5 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function EditIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M11.3 2.3a1.5 1.5 0 0 1 2.1 2.1L5.6 12.2l-2.9.7.7-2.9 7.9-7.7Z"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TrashIcon() {
  return (
    <svg width="15" height="15" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path
        d="M3 4.5h10M6.5 4.5V3a1 1 0 0 1 1-1h1a1 1 0 0 1 1 1v1.5M4.5 4.5v8.5a1 1 0 0 0 1 1h5a1 1 0 0 0 1-1V4.5"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3 3L13 13M13 3L3 13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
    </svg>
  );
}

function App() {
  const [devices, setDevices] = useState<Device[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rowError, setRowError] = useState<string | null>(null);

  const [editingDevice, setEditingDevice] = useState<Device | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const drawerRef = useRef<HTMLDivElement>(null);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<DeviceStatus | "all">("all");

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

  useEffect(() => {
    if (!drawerOpen) return;
    drawerRef.current?.focus();
    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") closeDrawer();
    }
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [drawerOpen]);

  function openCreateDrawer() {
    setEditingDevice(null);
    setDrawerOpen(true);
  }

  function openEditDrawer(device: Device) {
    setEditingDevice(device);
    setDrawerOpen(true);
  }

  function closeDrawer() {
    setDrawerOpen(false);
    setEditingDevice(null);
  }

  async function handleFormSubmit(input: DeviceInput) {
    if (editingDevice) {
      const updated = await updateDevice(editingDevice.id, input);
      setDevices((prev) => prev.map((d) => (d.id === updated.id ? updated : d)));
    } else {
      const created = await createDevice(input);
      setDevices((prev) => [...prev, created]);
    }
    closeDrawer();
  }

  async function handleStatusChange(device: Device, status: DeviceStatus) {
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
      if (editingDevice?.id === device.id) closeDrawer();
    } catch (err) {
      setRowError(err instanceof Error ? err.message : "削除に失敗しました");
    }
  }

  const filteredDevices = useMemo(() => {
    const q = search.trim().toLowerCase();
    return devices.filter((d) => {
      const matchesStatus = statusFilter === "all" || d.status === statusFilter;
      if (!matchesStatus) return false;
      if (!q) return true;
      return [d.name, d.serial_number, d.location].some((field) =>
        field?.toLowerCase().includes(q)
      );
    });
  }, [devices, search, statusFilter]);

  const isFiltering = search.trim() !== "" || statusFilter !== "all";

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="topbar-inner">
          <div className="title-group">
            <span className="title-eyebrow">DEVICE LEDGER</span>
            <h1>機器管理台帳</h1>
            <p className="title-sub">
              資産番号・設置場所・稼働状況を一元管理 —{" "}
              <strong>{devices.length}件</strong>登録済み
            </p>
          </div>
          <button type="button" className="btn btn-primary" onClick={openCreateDrawer}>
            + 機器を登録
          </button>
        </div>
      </header>

      <div className="toolbar">
        <div className="search-field">
          <SearchIcon />
          <input
            type="search"
            placeholder="機器名・資産番号・設置場所で検索"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="機器を検索"
          />
        </div>
        <select
          className="filter-select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as DeviceStatus | "all")}
          aria-label="ステータスで絞り込み"
        >
          <option value="all">すべてのステータス</option>
          {DEVICE_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
        {!loading && !error && (
          <span className="result-count">
            {isFiltering ? `${filteredDevices.length} / ${devices.length}件表示` : `${devices.length}件`}
          </span>
        )}
      </div>

      <main className="content">
        {error && <p className="banner banner-error">{error}</p>}
        {rowError && <p className="banner banner-error">{rowError}</p>}

        <div className="table-card">
          {loading &&
            [0, 1, 2].map((i) => (
              <div className="skeleton-row" key={i}>
                <div className="skeleton-bar" style={{ width: "18%" }} />
                <div className="skeleton-bar" style={{ width: "16%" }} />
                <div className="skeleton-bar" style={{ width: "22%" }} />
                <div className="skeleton-bar" style={{ width: "12%" }} />
              </div>
            ))}

          {!loading && !error && devices.length === 0 && (
            <div className="empty-state">
              <p>登録されている機器はまだありません。</p>
              <button type="button" className="btn btn-primary" onClick={openCreateDrawer}>
                + 最初の機器を登録
              </button>
            </div>
          )}

          {!loading && !error && devices.length > 0 && filteredDevices.length === 0 && (
            <div className="empty-state">
              <p>条件に一致する機器が見つかりません。</p>
              <button
                type="button"
                className="btn btn-ghost"
                onClick={() => {
                  setSearch("");
                  setStatusFilter("all");
                }}
              >
                検索条件をクリア
              </button>
            </div>
          )}

          {!loading && !error && filteredDevices.length > 0 && (
            <div className="table-scroll">
            <table className="device-table">
              <thead>
                <tr>
                  <th>機器名</th>
                  <th>資産番号</th>
                  <th>設置場所</th>
                  <th>ステータス</th>
                  <th className="col-actions">操作</th>
                </tr>
              </thead>
              <tbody>
                {filteredDevices.map((device) => (
                  <tr key={device.id}>
                    <td className="cell-name">{device.name}</td>
                    <td className="cell-serial">{device.serial_number || "—"}</td>
                    <td className="cell-muted">{device.location || "—"}</td>
                    <td>
                      <span className="status-cell">
                        <select
                          className={`status-select status-${device.status}`}
                          value={device.status}
                          onChange={(e) =>
                            handleStatusChange(device, e.target.value as DeviceStatus)
                          }
                          aria-label={`${device.name}のステータス`}
                        >
                          {DEVICE_STATUSES.map((status) => (
                            <option key={status} value={status}>
                              {STATUS_LABELS[status]}
                            </option>
                          ))}
                        </select>
                        <CaretIcon />
                      </span>
                    </td>
                    <td className="col-actions">
                      <div className="row-actions">
                        <button
                          type="button"
                          className="icon-btn"
                          onClick={() => openEditDrawer(device)}
                          aria-label={`${device.name}を編集`}
                        >
                          <EditIcon />
                        </button>
                        <button
                          type="button"
                          className="icon-btn danger"
                          onClick={() => handleDelete(device)}
                          aria-label={`${device.name}を削除`}
                        >
                          <TrashIcon />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            </div>
          )}
        </div>
      </main>

      <div
        className={`drawer-backdrop ${drawerOpen ? "open" : ""}`}
        onClick={closeDrawer}
        aria-hidden="true"
      />
      <div
        className={`drawer-panel ${drawerOpen ? "open" : ""}`}
        role="dialog"
        aria-modal="true"
        aria-label={editingDevice ? "機器を編集" : "機器を登録"}
        ref={drawerRef}
        tabIndex={-1}
      >
        <div className="drawer-header">
          <div>
            <h2>{editingDevice ? "機器を編集" : "機器を登録"}</h2>
            <p>{editingDevice ? editingDevice.name : "新規レコード"}</p>
          </div>
          <button type="button" className="icon-btn" onClick={closeDrawer} aria-label="閉じる">
            <CloseIcon />
          </button>
        </div>
        <div className="drawer-body">
          {drawerOpen && (
            <DeviceForm
              key={editingDevice?.id ?? "new"}
              editingDevice={editingDevice}
              onSubmit={handleFormSubmit}
              onCancelEdit={closeDrawer}
            />
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
