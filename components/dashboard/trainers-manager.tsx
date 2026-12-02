// components/dashboard/trainers-manager.tsx
"use client";

import { useState } from "react";
import { RefreshCw, Eye, Pencil, Trash2, X } from "lucide-react";
import { Position, Trainer, trainersApi } from "@/lib/api";

interface Props {
  items: Trainer[];
  positions: Position[];
  isFormOpen: boolean;
  loading: boolean;
  onCloseForm: () => void;
  onRefresh: () => Promise<void>;
  onError: (msg: string | null) => void;
}

export function TrainersManager({
  items,
  positions,
  isFormOpen,
  loading,
  onCloseForm,
  onRefresh,
  onError,
}: Props) {
  const [form, setForm] = useState({
    code: "",
    fullName: "",
    specialty: "",
    positionId: "",
  });
  const [modalMode, setModalMode] = useState<"view" | "edit" | null>(null);
  const [selected, setSelected] = useState<Trainer | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    onError(null);
    try {
      await trainersApi.create({
        code: form.code,
        fullName: form.fullName,
        specialty: form.specialty,
        positionId: Number(form.positionId),
      });
      setForm({ code: "", fullName: "", specialty: "", positionId: "" });
      await onRefresh();
    } catch (err: any) {
      onError(err.message || "Failed to register trainer.");
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    onError(null);
    try {
      await trainersApi.update(selected.id, {
        code: selected.code,
        fullName: selected.fullName,
        specialty: selected.specialty,
        positionId: Number(selected.positionId),
      });
      setModalMode(null);
      setSelected(null);
      await onRefresh();
    } catch (err: any) {
      onError(err.message || "Failed to update trainer.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Remove this trainer?")) return;
    onError(null);
    try {
      await trainersApi.remove(id);
      await onRefresh();
    } catch (err: any) {
      onError(err.message || "Failed to remove trainer.");
    }
  };

  const getPositionLabel = (trainer: Trainer) => {
    if (trainer.position) {
      return `${trainer.position.code} — ${trainer.position.name}`;
    }
    const found = positions.find((p) => p.id === trainer.positionId);
    return found ? `${found.code} — ${found.name}` : `#${trainer.positionId}`;
  };

  return (
    <>
      {isFormOpen && (
        <section className="mt-8 bg-white dark:bg-[#1B1815] border border-[#E6E1D8] dark:border-[#2A2521] rounded-xl p-8 shadow-xs">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-serif text-xl font-normal">
                Register New Trainer
              </h2>
              <p className="text-xs text-[#6E675F] mt-1">
                Assign a trainer profile to an active PulseFit club position.
              </p>
            </div>
            <button
              onClick={onCloseForm}
              className="text-[#7A7267] hover:text-[#1A1715] p-1 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <form onSubmit={handleCreate} className="mt-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
              <div>
                <label className="block text-xs font-medium mb-2">
                  Trainer Code
                </label>
                <input
                  required
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  placeholder="e.g. TRN-001"
                  className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#D8D2C7] dark:border-[#332D28] bg-transparent focus:outline-none focus:border-[#C04A26]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-2">
                  Full Name
                </label>
                <input
                  required
                  value={form.fullName}
                  onChange={(e) =>
                    setForm({ ...form, fullName: e.target.value })
                  }
                  placeholder="e.g. Jordan Reyes"
                  className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#D8D2C7] dark:border-[#332D28] bg-transparent focus:outline-none focus:border-[#C04A26]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-2">
                  Specialty
                </label>
                <input
                  required
                  value={form.specialty}
                  onChange={(e) =>
                    setForm({ ...form, specialty: e.target.value })
                  }
                  placeholder="e.g. Strength & Conditioning"
                  className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#D8D2C7] dark:border-[#332D28] bg-transparent focus:outline-none focus:border-[#C04A26]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-2">
                  Club Position
                </label>
                <select
                  required
                  value={form.positionId}
                  onChange={(e) =>
                    setForm({ ...form, positionId: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#D8D2C7] dark:border-[#332D28] bg-white dark:bg-[#1B1815] focus:outline-none focus:border-[#C04A26]"
                >
                  <option value="">Select position...</option>
                  {positions.map((pos) => (
                    <option key={pos.id} value={pos.id}>
                      {pos.code} — {pos.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={onCloseForm}
                className="px-4 py-2 rounded-md border border-[#D8D2C7] dark:border-[#332D28] text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-md bg-[#C04A26] hover:bg-[#A63D1D] text-white text-xs font-medium transition cursor-pointer"
              >
                Create Trainer
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="mt-8 bg-white dark:bg-[#1B1815] border border-[#E6E1D8] dark:border-[#2A2521] rounded-xl overflow-hidden shadow-xs">
        <div className="p-8 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-normal">Club Trainers</h2>
            <p className="text-xs text-[#6E675F] mt-1">
              {items.length} {items.length === 1 ? "trainer" : "trainers"} found
            </p>
          </div>
          <button
            onClick={onRefresh}
            disabled={loading}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded-md border border-[#D8D2C7] dark:border-[#332D28] text-xs font-medium cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
            />
            Refresh
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#F5F2EC] dark:bg-[#221E1A] border-y border-[#E6E1D8] dark:border-[#2A2521] font-mono text-[11px] uppercase tracking-wider text-[#6E675F]">
                <th className="py-3.5 px-6">ID</th>
                <th className="py-3.5 px-6">CODE</th>
                <th className="py-3.5 px-6">FULL NAME</th>
                <th className="py-3.5 px-6">SPECIALTY</th>
                <th className="py-3.5 px-6">POSITION</th>
                <th className="py-3.5 px-6">CREATED</th>
                <th className="py-3.5 px-6 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E6E1D8] dark:divide-[#2A2521] text-sm">
              {items.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-[#FAF8F5]/60 dark:hover:bg-[#221E1A]/60"
                >
                  <td className="py-4 px-6 font-mono text-xs text-[#6E675F]">
                    #{item.id}
                  </td>
                  <td className="py-4 px-6 font-mono text-xs font-semibold">
                    {item.code}
                  </td>
                  <td className="py-4 px-6 font-medium">{item.fullName}</td>
                  <td className="py-4 px-6 text-xs">{item.specialty}</td>
                  <td className="py-4 px-6 font-mono text-xs">
                    {getPositionLabel(item)}
                  </td>
                  <td className="py-4 px-6 text-xs text-[#6E675F]">
                    {item.createdAt
                      ? new Date(item.createdAt).toLocaleDateString()
                      : "—"}
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center justify-end gap-2">
                      <button
                        onClick={() => {
                          setSelected({ ...item });
                          setModalMode("view");
                        }}
                        className="p-2 rounded-md border border-[#D8D2C7] dark:border-[#332D28] cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setSelected({ ...item });
                          setModalMode("edit");
                        }}
                        className="p-2 rounded-md border border-[#D8D2C7] dark:border-[#332D28] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-2 rounded-md border border-[#C04A26]/40 text-[#C04A26] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {items.length === 0 && !loading && (
                <tr>
                  <td
                    colSpan={7}
                    className="py-10 text-center text-xs text-[#6E675F]"
                  >
                    No trainers registered yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {modalMode && selected && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1B1815] border border-[#E6E1D8] dark:border-[#2A2521] rounded-xl max-w-md w-full p-6 shadow-lg">
            <div className="flex items-center justify-between pb-4 border-b border-[#E6E1D8] dark:border-[#2A2521]">
              <h3 className="font-serif text-lg">
                {modalMode === "view" ? "Trainer Details" : "Edit Trainer"}
              </h3>
              <button
                onClick={() => setModalMode(null)}
                className="text-[#7A7267] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalMode === "view" ? (
              <div className="mt-4 space-y-3 text-xs">
                <p>
                  <strong>Code:</strong> {selected.code}
                </p>
                <p>
                  <strong>Name:</strong> {selected.fullName}
                </p>
                <p>
                  <strong>Specialty:</strong> {selected.specialty}
                </p>
                <p>
                  <strong>Position:</strong> {getPositionLabel(selected)}
                </p>
                <div className="flex justify-end pt-2">
                  <button
                    onClick={() => setModalMode(null)}
                    className="px-4 py-2 rounded-md bg-[#14110F] text-white cursor-pointer"
                  >
                    Close
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleUpdate} className="mt-4 space-y-4">
                <div>
                  <label className="block text-xs font-medium mb-1">Code</label>
                  <input
                    required
                    value={selected.code}
                    onChange={(e) =>
                      setSelected({ ...selected, code: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-[#D8D2C7] dark:border-[#332D28] bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Full Name
                  </label>
                  <input
                    required
                    value={selected.fullName}
                    onChange={(e) =>
                      setSelected({ ...selected, fullName: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-[#D8D2C7] dark:border-[#332D28] bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Specialty
                  </label>
                  <input
                    required
                    value={selected.specialty}
                    onChange={(e) =>
                      setSelected({ ...selected, specialty: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-[#D8D2C7] dark:border-[#332D28] bg-transparent"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1">
                    Club Position
                  </label>
                  <select
                    required
                    value={selected.positionId}
                    onChange={(e) =>
                      setSelected({
                        ...selected,
                        positionId: Number(e.target.value),
                      })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-[#D8D2C7] dark:border-[#332D28] bg-white dark:bg-[#1B1815]"
                  >
                    {positions.map((pos) => (
                      <option key={pos.id} value={pos.id}>
                        {pos.code} — {pos.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setModalMode(null)}
                    className="px-4 py-2 rounded-md border border-[#D8D2C7] text-xs cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-md bg-[#C04A26] text-white text-xs cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}