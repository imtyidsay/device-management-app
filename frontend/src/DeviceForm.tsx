import { useState } from "react";
import type { FormEvent } from "react";
import { DEVICE_STATUSES, STATUS_LABELS } from "./types";
import type { Device, DeviceInput } from "./types";

interface Props {
  editingDevice: Device | null;
  onSubmit: (input: DeviceInput) => Promise<void>;
  onCancelEdit: () => void;
}

const EMPTY_FORM: DeviceInput = {
  name: "",
  serial_number: "",
  location: "",
  status: "available",
};

function toFormState(device: Device | null): DeviceInput {
  if (!device) return EMPTY_FORM;
  return {
    name: device.name,
    serial_number: device.serial_number ?? "",
    location: device.location ?? "",
    status: device.status,
  };
}

export default function DeviceForm({ editingDevice, onSubmit, onCancelEdit }: Props) {
  const [form, setForm] = useState<DeviceInput>(() => toFormState(editingDevice));
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEditing = editingDevice !== null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form.name.trim()) {
      setError("機器名は必須です");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      await onSubmit({
        name: form.name.trim(),
        serial_number: form.serial_number?.trim() || null,
        location: form.location?.trim() || null,
        status: form.status,
      });
      if (!isEditing) {
        setForm(EMPTY_FORM);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "保存に失敗しました");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="drawer-form" onSubmit={handleSubmit}>
      <div className="form-row">
        <label htmlFor="name">
          機器名<span className="required">*</span>
        </label>
        <input
          id="name"
          type="text"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          disabled={submitting}
          autoFocus
        />
      </div>

      <div className="form-row">
        <label htmlFor="serial_number">資産番号</label>
        <input
          id="serial_number"
          type="text"
          value={form.serial_number ?? ""}
          onChange={(e) => setForm({ ...form, serial_number: e.target.value })}
          disabled={submitting}
        />
      </div>

      <div className="form-row">
        <label htmlFor="location">設置場所</label>
        <input
          id="location"
          type="text"
          value={form.location ?? ""}
          onChange={(e) => setForm({ ...form, location: e.target.value })}
          disabled={submitting}
        />
      </div>

      <div className="form-row">
        <label htmlFor="status">ステータス</label>
        <select
          id="status"
          value={form.status}
          onChange={(e) => setForm({ ...form, status: e.target.value as DeviceInput["status"] })}
          disabled={submitting}
        >
          {DEVICE_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </div>

      {error && <p className="form-error">{error}</p>}

      <div className="form-actions">
        <button type="submit" disabled={submitting}>
          {submitting ? "保存中..." : isEditing ? "更新する" : "登録する"}
        </button>
        {isEditing && (
          <button type="button" onClick={onCancelEdit} disabled={submitting}>
            キャンセル
          </button>
        )}
      </div>
    </form>
  );
}
