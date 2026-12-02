// components/dashboard/membership-types-manager.tsx
"use client";

import { useState } from "react";
import { RefreshCw, Eye, Pencil, Trash2, X } from "lucide-react";
import { MembershipType, membershipTypesApi } from "@/lib/api";

interface Props {
  items: MembershipType[];
  isFormOpen: boolean;
  loading: boolean;
  onCloseForm: () => void;
  onRefresh: () => Promise<void>;
  onError: (msg: string | null) => void;
}

export function MembershipTypesManager({
  items,
  isFormOpen,
  loading,
  onCloseForm,
  onRefresh,
  onError,
}: Props) {
  const [form, setForm] = useState({
    code: "",
    name: "",
    price: "",
    billingCycle: "Monthly",
  });
  const [modalMode, setModalMode] = useState<"view" | "edit" | null>(null);
  const [selected, setSelected] = useState<MembershipType | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    onError(null);
    try {
      await membershipTypesApi.create({
        code: form.code,
        name: form.name,
        price: Number(form.price),
        billingCycle: form.billingCycle,
      });
      setForm({ code: "", name: "", price: "", billingCycle: "Monthly" });
      await onRefresh();
    } catch (err: any) {
      onError(err.message || "Failed to create membership type.");
    }
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    onError(null);
    try {
      await membershipTypesApi.update(selected.id, {
        code: selected.code,
        name: selected.name,
        price: Number(selected.price),
        billingCycle: selected.billingCycle,
      });
      setModalMode(null);
      setSelected(null);
      await onRefresh();
    } catch (err: any) {
      onError(err.message || "Failed to update membership type.");
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this membership type?")) return;
    onError(null);
    try {
      await membershipTypesApi.remove(id);
      await onRefresh();
    } catch (err: any) {
      onError(err.message || "Failed to delete membership type.");
    }
  };

  return (
    <>
      {isFormOpen && (
        <section className="mt-8 bg-white dark:bg-[#1B1815] border border-[#E6E1D8] dark:border-[#2A2521] rounded-xl p-8 shadow-xs">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="font-serif text-xl font-normal">
                Create Membership Type
              </h2>
              <p className="text-xs text-[#6E675F] mt-1">
                Configure a new PulseFit membership tier and billing rate.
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
                  Tier Code
                </label>
                <input
                  required
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  placeholder="e.g. MEM-PRO"
                  className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#D8D2C7] dark:border-[#332D28] bg-transparent focus:outline-none focus:border-[#C04A26]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-2">
                  Membership Name
                </label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. All-Access Pro"
                  className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#D8D2C7] dark:border-[#332D28] bg-transparent focus:outline-none focus:border-[#C04A26]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-2">Price</label>
                <input
                  required
                  type="number"
                  step="0.01"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  placeholder="e.g. 99.00"
                  className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#D8D2C7] dark:border-[#332D28] bg-transparent focus:outline-none focus:border-[#C04A26]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium mb-2">
                  Billing Cycle
                </label>
                <select
                  value={form.billingCycle}
                  onChange={(e) =>
                    setForm({ ...form, billingCycle: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 text-sm rounded-md border border-[#D8D2C7] dark:border-[#332D28] bg-white dark:bg-[#1B1815] focus:outline-none focus:border-[#C04A26]"
                >
                  <option value="Monthly">Monthly</option>
                  <option value="Quarterly">Quarterly</option>
                  <option value="Annual">Annual</option>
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
                Create Membership
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="mt-8 bg-white dark:bg-[#1B1815] border border-[#E6E1D8] dark:border-[#2A2521] rounded-xl overflow-hidden shadow-xs">
        <div className="p-8 flex items-center justify-between">
          <div>
            <h2 className="font-serif text-xl font-normal">Membership Types</h2>
            <p className="text-xs text-[#6E675F] mt-1">
              {items.length} {items.length === 1 ? "tier" : "tiers"} found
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
                <th className="py-3.5 px-6">TIER NAME</th>
                <th className="py-3.5 px-6">PRICE / CYCLE</th>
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
                  <td className="py-4 px-6 text-xs">
                    ${Number(item.price).toFixed(2)} / {item.billingCycle}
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
                    colSpan={6}
                    className="py-10 text-center text-xs text-[#6E675F]"
                  >
                    No membership types found.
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
                {modalMode === "view"
                  ? "Membership Details"
                  : "Edit Membership"}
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
                <p>
                  <strong>Rate:</strong> ${Number(selected.price).toFixed(2)} (
                  {selected.billingCycle})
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
                    Tier Name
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
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Price
                    </label>
                    <input
                      required
                      type="number"
                      step="0.01"
                      value={selected.price}
                      onChange={(e) =>
                        setSelected({
                          ...selected,
                          price: Number(e.target.value),
                        })
                      }
                      className="w-full px-3 py-2 text-sm rounded-md border border-[#D8D2C7] dark:border-[#332D28] bg-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1">
                      Billing Cycle
                    </label>
                    <select
                      value={selected.billingCycle}
                      onChange={(e) =>
                        setSelected({
                          ...selected,
                          billingCycle: e.target.value,
                        })
                      }
                      className="w-full px-3 py-2 text-sm rounded-md border border-[#D8D2C7] dark:border-[#332D28] bg-white dark:bg-[#1B1815]"
                    >
                      <option value="Monthly">Monthly</option>
                      <option value="Quarterly">Quarterly</option>
                      <option value="Annual">Annual</option>
                    </select>
                  </div>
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