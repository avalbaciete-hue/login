// components/dashboard/positions-manager.tsx
"use client";

import { useState } from "react";
import { RefreshCw, Eye, Pencil, Trash2, X } from "lucide-react";
import { Position, positionsApi } from "@/lib/api";

interface Props {
  items: Position[];
  isFormOpen: boolean;
  loading: boolean;
  onCloseForm: () => void;
  onRefresh: () => Promise<void>;
  onError: (msg: string | null) => void;
}

export function PositionsManager({
  items,
  isFormOpen,
  loading,
  onCloseForm,
  onRefresh,
  onError,
}: Props) {
  const [form, setForm] = useState({ code: "", name: "" });
  const [modalMode, setModalMode] = useState<"view" | "edit" | null>(null);
  const [selected, setSelected] = useState<Position | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    onError(null);
    try {
      await positionsApi.create(form);
      setForm({ code: "", name: "" });
      await onRefresh();
    } catch (err: any) {
      onError(err.message || "Failed to create position.");
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    onError(null);
    try {
      await positionsApi.update(selected.id, {
        code: selected.code,
        name: selected.name,
      });
      setModalMode(null);
      setSelected(null);
      await onRefresh();
    } catch (err: any) {
      onError(err.message || "Failed to update position.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this club position?")) return;
    onError(null);
    try {
      await positionsApi.remove(id);
      await onRefresh();
    } catch (err: any) {
      onError(err.message || "Failed to delete position.");
    }
  };

  return (
    <>
      {isFormOpen && (
        <section className="mt-8 bg-white dark:bg-[#1B1815] border border-[#E6E1D8] dark:border-[#2A2521] rounded-xl p-8 shadow-xs">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-serif text-xl font-normal">
                Create New Club Position
              </h2>
              <p className="text-xs text-[#6E675F] mt-1">
                Fill in the details to register a new PulseFit staff or coach
                role.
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
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-xs font-medium mb-2">
                  Position Code
                </label>
                <input
                  required
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  placeholder="e.g. COACH-STR"
                  className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#D8D2C7] dark:border-[#332D28] bg-transparent focus:outline-none focus:border-[#C04A26]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-2">
                  Position Name
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Head Strength Coach"
                  className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#D8D2C7] dark:border-[#332D28] bg-transparent focus:outline-none focus:border-[#C04A26]"
                />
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
                Create Position
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="mt-8 bg-white dark:bg-[#1B1815] border border-[#E6E1D8] dark:border-[#2A2521] rounded-xl overflow-hidden shadow-xs">
        <div className="p-8 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-normal">Club Positions</h2>
            <p className="text-xs text-[#6E675F] mt-1">
              {items.length} {items.length === 1 ? "position" : "positions"}{" "}
              found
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
                <th className="py-3.5 px-6">POSITION NAME</th>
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
                  <td className="py-4 px-6 font-medium">{item.name}</td>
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
                    colSpan={5}
                    className="py-10 text-center text-xs text-[#6E675F]"
                  >
                    No club positions found.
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
                {modalMode === "view" ? "Position Details" : "Edit Position"}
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
                  <strong>Name:</strong> {selected.name}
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
                    Position Name
                  </label>
                  <input
                    required
                    value={selected.name}
                    onChange={(e) =>
                      setSelected({ ...selected, name: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm rounded-md border border-[#D8D2C7] dark:border-[#332D28] bg-transparent"
                  />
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