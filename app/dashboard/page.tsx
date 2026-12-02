"use client";

import { useCallback, useEffect, useState, type SyntheticEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Eye,
  LogOut,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from "lucide-react";
import { useAuthGuard } from "@/hooks/useAuthGuard";
import { apiClient } from "@/lib/api";
import { clearTokens, getUserId } from "@/lib/auth";
import { CONFIG } from "@/lib/config";

type ActiveTab = "positions" | "membership-types" | "trainers";

interface Position {
  position_id: number;
  position_code: string;
  position_name: string;
  id?: number;
  created_at?: string;
  createdAt?: string;
}

interface MembershipType {
  membership_type_id: number;
  membership_code: string;
  membership_name: string;
  price: number;
  duration_days?: number;
  id?: number;
  created_at?: string;
  createdAt?: string;
}

interface Trainer {
  trainer_id: number;
  trainer_code: string;
  trainer_name: string;
  specialty?: string;
  position_id: number;
  position?: Position;
  id?: number;
  created_at?: string;
  createdAt?: string;
}

function formatCreatedAt(rawDate?: string): string {
  if (!rawDate) return "—";
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) return rawDate;
  return parsed.toLocaleDateString("en-US");
}

function unwrapList<T>(data: T[] | { data?: T[] }): T[] {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.data)) return data.data;
  return [];
}

function unwrapItem<T>(data: T | { data?: T }): T {
  if (data && typeof data === "object" && "data" in data && data.data) {
    return data.data;
  }
  return data as T;
}

export default function DashboardPage() {
  const router = useRouter();
  const { isChecking } = useAuthGuard({ requireAuth: true });

  // Active module tab
  const [activeTab, setActiveTab] = useState<ActiveTab>("positions");

  // Shared list & feedback states
  const [positions, setPositions] = useState<Position[]>([]);
  const [membershipTypes, setMembershipTypes] = useState<MembershipType[]>([]);
  const [trainers, setTrainers] = useState<Trainer[]>([]);

  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // Shared UI mode states
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [submittingCreate, setSubmittingCreate] = useState<boolean>(false);
  const [submittingUpdate, setSubmittingUpdate] = useState<boolean>(false);
  const [loadingDetailId, setLoadingDetailId] = useState<number | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // --- POSITIONS FORM STATES ---
  const [newPosCode, setNewPosCode] = useState("");
  const [newPosName, setNewPosName] = useState("");
  const [editingPosition, setEditingPosition] = useState<Position | null>(null);
  const [editPosCode, setEditPosCode] = useState("");
  const [editPosName, setEditPosName] = useState("");
  const [selectedPosition, setSelectedPosition] = useState<Position | null>(null);

  // --- MEMBERSHIP TYPES FORM STATES ---
  const [newMemCode, setNewMemCode] = useState("");
  const [newMemName, setNewMemName] = useState("");
  const [newMemPrice, setNewMemPrice] = useState("");
  const [newMemDuration, setNewMemDuration] = useState("30");
  const [editingMembership, setEditingMembership] =
    useState<MembershipType | null>(null);
  const [editMemCode, setEditMemCode] = useState("");
  const [editMemName, setEditMemName] = useState("");
  const [editMemPrice, setEditMemPrice] = useState("");
  const [editMemDuration, setEditMemDuration] = useState("");
  const [selectedMembership, setSelectedMembership] =
    useState<MembershipType | null>(null);

  // --- TRAINERS FORM STATES ---
  const [newTrnCode, setNewTrnCode] = useState("");
  const [newTrnName, setNewTrnName] = useState("");
  const [newTrnSpecialty, setNewTrnSpecialty] = useState("");
  const [newTrnPositionId, setNewTrnPositionId] = useState("");
  const [editingTrainer, setEditingTrainer] = useState<Trainer | null>(null);
  const [editTrnCode, setEditTrnCode] = useState("");
  const [editTrnName, setEditTrnName] = useState("");
  const [editTrnSpecialty, setEditTrnSpecialty] = useState("");
  const [editTrnPositionId, setEditTrnPositionId] = useState("");
  const [selectedTrainer, setSelectedTrainer] = useState<Trainer | null>(null);

  const resetPanels = () => {
    setError(null);
    setSuccess(null);
    setIsCreating(false);
    setEditingPosition(null);
    setSelectedPosition(null);
    setEditingMembership(null);
    setSelectedMembership(null);
    setEditingTrainer(null);
    setSelectedTrainer(null);
  };

  // READ ALL (GET /positions, /membership-types, /trainers)
  const fetchAllData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [posRes, memRes, trnRes] = await Promise.all([
        apiClient<Position[] | { data?: Position[] }>(
          CONFIG.ENDPOINTS.POSITIONS,
          { method: "GET", requiresAuth: true }
        ),
        apiClient<MembershipType[] | { data?: MembershipType[] }>(
          CONFIG.ENDPOINTS.MEMBERSHIP_TYPES,
          { method: "GET", requiresAuth: true }
        ),
        apiClient<Trainer[] | { data?: Trainer[] }>(
          CONFIG.ENDPOINTS.TRAINERS,
          { method: "GET", requiresAuth: true }
        ),
      ]);

      setPositions(unwrapList(posRes));
      setMembershipTypes(unwrapList(memRes));
      setTrainers(unwrapList(trnRes));
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load PulseFit operations data."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isChecking) {
      fetchAllData();
    }
  }, [isChecking, fetchAllData]);

  // ============================================================================
  // POSITIONS HANDLERS
  // ============================================================================
  const handleReadPosition = async (position: Position) => {
    resetPanels();
    setLoadingDetailId(position.position_id);
    try {
      const data = await apiClient<Position | { data?: Position }>(
        `${CONFIG.ENDPOINTS.POSITIONS}/${position.position_id}`,
        { method: "GET", requiresAuth: true }
      );
      const record = unwrapItem(data);
      setSelectedPosition(record?.position_id ? record : position);
    } catch {
      setSelectedPosition(position);
    } finally {
      setLoadingDetailId(null);
    }
  };

  const handleCreatePosition = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!newPosCode.trim() || !newPosName.trim()) {
      setError("Please fill in both Position Code and Position Name.");
      return;
    }
    const userId = getUserId();
    if (!userId) {
      setError("Unable to verify user session ID. Please log in again.");
      return;
    }

    setSubmittingCreate(true);
    try {
      await apiClient(CONFIG.ENDPOINTS.POSITIONS, {
        method: "POST",
        requiresAuth: true,
        body: JSON.stringify({
          position_code: newPosCode.trim(),
          position_name: newPosName.trim(),
          id: userId,
        }),
      });
      setNewPosCode("");
      setNewPosName("");
      setIsCreating(false);
      setSuccess("PulseFit club position created successfully.");
      await fetchAllData();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to create club position."
      );
    } finally {
      setSubmittingCreate(false);
    }
  };

  const startEditingPosition = (position: Position) => {
    resetPanels();
    setEditingPosition(position);
    setEditPosCode(position.position_code);
    setEditPosName(position.position_name);
  };

  const handleUpdatePosition = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingPosition) return;
    setError(null);
    setSuccess(null);

    setSubmittingUpdate(true);
    try {
      await apiClient(
        `${CONFIG.ENDPOINTS.POSITIONS}/${editingPosition.position_id}`,
        {
          method: "PUT",
          requiresAuth: true,
          body: JSON.stringify({
            position_code: editPosCode.trim(),
            position_name: editPosName.trim(),
          }),
        }
      );
      setSuccess(`Updated club position #${editingPosition.position_id}.`);
      setEditingPosition(null);
      await fetchAllData();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to update club position."
      );
    } finally {
      setSubmittingUpdate(false);
    }
  };

  const handleDeletePosition = async (positionId: number) => {
    setError(null);
    setSuccess(null);
    setDeletingId(positionId);
    try {
      await apiClient(`${CONFIG.ENDPOINTS.POSITIONS}/${positionId}`, {
        method: "DELETE",
        requiresAuth: true,
      });
      if (editingPosition?.position_id === positionId) setEditingPosition(null);
      if (selectedPosition?.position_id === positionId) setSelectedPosition(null);
      setSuccess(`Deleted club position #${positionId}.`);
      await fetchAllData();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to delete club position."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // ============================================================================
  // MEMBERSHIP TYPES HANDLERS
  // ============================================================================
  const handleReadMembership = async (item: MembershipType) => {
    resetPanels();
    setLoadingDetailId(item.membership_type_id);
    try {
      const data = await apiClient<MembershipType | { data?: MembershipType }>(
        `${CONFIG.ENDPOINTS.MEMBERSHIP_TYPES}/${item.membership_type_id}`,
        { method: "GET", requiresAuth: true }
      );
      const record = unwrapItem(data);
      setSelectedMembership(record?.membership_type_id ? record : item);
    } catch {
      setSelectedMembership(item);
    } finally {
      setLoadingDetailId(null);
    }
  };

  const handleCreateMembership = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!newMemCode.trim() || !newMemName.trim() || !newMemPrice) {
      setError("Please fill in Membership Code, Name, and Price.");
      return;
    }
    const userId = getUserId();
    if (!userId) {
      setError("Unable to verify user session ID. Please log in again.");
      return;
    }

    setSubmittingCreate(true);
    try {
      await apiClient(CONFIG.ENDPOINTS.MEMBERSHIP_TYPES, {
        method: "POST",
        requiresAuth: true,
        body: JSON.stringify({
          membership_code: newMemCode.trim(),
          membership_name: newMemName.trim(),
          price: Number(newMemPrice),
          duration_days: Number(newMemDuration) || 30,
          id: userId,
        }),
      });
      setNewMemCode("");
      setNewMemName("");
      setNewMemPrice("");
      setNewMemDuration("30");
      setIsCreating(false);
      setSuccess("PulseFit membership type created successfully.");
      await fetchAllData();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to create membership type."
      );
    } finally {
      setSubmittingCreate(false);
    }
  };

  const startEditingMembership = (item: MembershipType) => {
    resetPanels();
    setEditingMembership(item);
    setEditMemCode(item.membership_code);
    setEditMemName(item.membership_name);
    setEditMemPrice(String(item.price));
    setEditMemDuration(String(item.duration_days ?? 30));
  };

  const handleUpdateMembership = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingMembership) return;
    setError(null);
    setSuccess(null);

    setSubmittingUpdate(true);
    try {
      await apiClient(
        `${CONFIG.ENDPOINTS.MEMBERSHIP_TYPES}/${editingMembership.membership_type_id}`,
        {
          method: "PUT",
          requiresAuth: true,
          body: JSON.stringify({
            membership_code: editMemCode.trim(),
            membership_name: editMemName.trim(),
            price: Number(editMemPrice),
            duration_days: Number(editMemDuration) || 30,
          }),
        }
      );
      setSuccess(
        `Updated membership type #${editingMembership.membership_type_id}.`
      );
      setEditingMembership(null);
      await fetchAllData();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to update membership type."
      );
    } finally {
      setSubmittingUpdate(false);
    }
  };

  const handleDeleteMembership = async (membershipTypeId: number) => {
    setError(null);
    setSuccess(null);
    setDeletingId(membershipTypeId);
    try {
      await apiClient(
        `${CONFIG.ENDPOINTS.MEMBERSHIP_TYPES}/${membershipTypeId}`,
        { method: "DELETE", requiresAuth: true }
      );
      if (editingMembership?.membership_type_id === membershipTypeId) {
        setEditingMembership(null);
      }
      if (selectedMembership?.membership_type_id === membershipTypeId) {
        setSelectedMembership(null);
      }
      setSuccess(`Deleted membership type #${membershipTypeId}.`);
      await fetchAllData();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to delete membership type."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // ============================================================================
  // TRAINERS HANDLERS
  // ============================================================================
  const handleReadTrainer = async (item: Trainer) => {
    resetPanels();
    setLoadingDetailId(item.trainer_id);
    try {
      const data = await apiClient<Trainer | { data?: Trainer }>(
        `${CONFIG.ENDPOINTS.TRAINERS}/${item.trainer_id}`,
        { method: "GET", requiresAuth: true }
      );
      const record = unwrapItem(data);
      setSelectedTrainer(record?.trainer_id ? record : item);
    } catch {
      setSelectedTrainer(item);
    } finally {
      setLoadingDetailId(null);
    }
  };

  const handleCreateTrainer = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!newTrnCode.trim() || !newTrnName.trim() || !newTrnPositionId) {
      setError("Please fill in Trainer Code, Name, and Assigned Position.");
      return;
    }
    const userId = getUserId();
    if (!userId) {
      setError("Unable to verify user session ID. Please log in again.");
      return;
    }

    setSubmittingCreate(true);
    try {
      await apiClient(CONFIG.ENDPOINTS.TRAINERS, {
        method: "POST",
        requiresAuth: true,
        body: JSON.stringify({
          trainer_code: newTrnCode.trim(),
          trainer_name: newTrnName.trim(),
          specialty: newTrnSpecialty.trim(),
          position_id: Number(newTrnPositionId),
          id: userId,
        }),
      });
      setNewTrnCode("");
      setNewTrnName("");
      setNewTrnSpecialty("");
      setNewTrnPositionId("");
      setIsCreating(false);
      setSuccess("PulseFit trainer registered successfully.");
      await fetchAllData();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to register trainer."
      );
    } finally {
      setSubmittingCreate(false);
    }
  };

  const startEditingTrainer = (item: Trainer) => {
    resetPanels();
    setEditingTrainer(item);
    setEditTrnCode(item.trainer_code);
    setEditTrnName(item.trainer_name);
    setEditTrnSpecialty(item.specialty ?? "");
    setEditTrnPositionId(String(item.position_id));
  };

  const handleUpdateTrainer = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingTrainer) return;
    setError(null);
    setSuccess(null);

    setSubmittingUpdate(true);
    try {
      await apiClient(
        `${CONFIG.ENDPOINTS.TRAINERS}/${editingTrainer.trainer_id}`,
        {
          method: "PUT",
          requiresAuth: true,
          body: JSON.stringify({
            trainer_code: editTrnCode.trim(),
            trainer_name: editTrnName.trim(),
            specialty: editTrnSpecialty.trim(),
            position_id: Number(editTrnPositionId),
          }),
        }
      );
      setSuccess(`Updated trainer #${editingTrainer.trainer_id}.`);
      setEditingTrainer(null);
      await fetchAllData();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to update trainer."
      );
    } finally {
      setSubmittingUpdate(false);
    }
  };

  const handleDeleteTrainer = async (trainerId: number) => {
    setError(null);
    setSuccess(null);
    setDeletingId(trainerId);
    try {
      await apiClient(`${CONFIG.ENDPOINTS.TRAINERS}/${trainerId}`, {
        method: "DELETE",
        requiresAuth: true,
      });
      if (editingTrainer?.trainer_id === trainerId) setEditingTrainer(null);
      if (selectedTrainer?.trainer_id === trainerId) setSelectedTrainer(null);
      setSuccess(`Deleted trainer #${trainerId}.`);
      await fetchAllData();
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to delete trainer."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleLogout = () => {
    clearTokens();
    router.push(CONFIG.ROUTES.LOGIN);
  };

  const getPositionLabel = (trainer: Trainer) => {
    if (trainer.position) {
      return `${trainer.position.position_code} — ${trainer.position.position_name}`;
    }
    const found = positions.find((p) => p.position_id === trainer.position_id);
    return found
      ? `${found.position_code} — ${found.position_name}`
      : `#${trainer.position_id}`;
  };

  if (isChecking) return null;

  const newButtonLabel =
    activeTab === "positions"
      ? "New Position"
      : activeTab === "membership-types"
      ? "New Membership"
      : "New Trainer";

  return (
    <div className="flex-1 bg-[var(--bg-canvas)]">
      <div className="mx-auto max-w-6xl px-[var(--space-6)] py-[var(--space-12)]">
        {/* Page Header */}
        <div className="mb-[var(--space-6)] flex flex-wrap items-center justify-between gap-[var(--space-4)] border-b border-[var(--border-subtle)] pb-[var(--space-6)]">
          <div className="space-y-[var(--space-1)]">
            <p className="font-[family-name:var(--font-family-mono)] text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
              PulseFit — Fitness Club Operations
            </p>
            <h1 className="font-[family-name:var(--font-family-serif)] text-4xl font-normal tracking-[-0.02em] text-[var(--text-primary)] sm:text-5xl">
              Dashboard
            </h1>
            <p className="text-sm text-[var(--text-muted)]">
              Manage PulseFit coach, trainer, membership tier, and club staff
              operations
            </p>
          </div>

          <div className="flex items-center gap-[var(--space-3)]">
            <button
              type="button"
              onClick={() => {
                resetPanels();
                setIsCreating(true);
              }}
              className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center gap-[var(--space-2)] rounded-[var(--radius-md)] bg-[var(--btn-primary-bg)] px-[var(--space-4)] text-xs font-semibold text-[var(--btn-primary-fg)] transition-colors duration-[var(--duration-base)] ease-[var(--ease-out)] hover:bg-[var(--btn-primary-bg-hover)]"
            >
              <Plus className="h-3.5 w-3.5" />
              {newButtonLabel}
            </button>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center gap-[var(--space-2)] rounded-[var(--radius-md)] border border-[var(--color-status-err-border)] bg-[var(--color-status-err-bg)] px-[var(--space-4)] text-xs font-semibold text-[var(--color-status-err-fg)] transition-opacity duration-[var(--duration-base)] ease-[var(--ease-out)] hover:opacity-90"
            >
              <LogOut className="h-3.5 w-3.5" />
              Logout
            </button>
          </div>
        </div>

        {/* Module Navigation Tabs */}
        <div
          role="tablist"
          aria-label="Club Operations Modules"
          className="mb-[var(--space-8)] flex flex-wrap items-center gap-[var(--space-2)]"
        >
          {(
            [
              { key: "positions", label: "Club Positions", count: positions.length },
              {
                key: "membership-types",
                label: "Membership Types",
                count: membershipTypes.length,
              },
              { key: "trainers", label: "Trainers", count: trainers.length },
            ] as const
          ).map((tab) => {
            const isActive = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => {
                  resetPanels();
                  setActiveTab(tab.key);
                }}
                className={`inline-flex min-h-[var(--tap-target-min)] items-center gap-[var(--space-2)] rounded-[var(--radius-md)] border px-[var(--space-4)] font-[family-name:var(--font-family-mono)] text-xs uppercase tracking-wider transition-colors ${
                  isActive
                    ? "border-[var(--btn-primary-bg)] bg-[var(--btn-primary-bg)] font-semibold text-[var(--btn-primary-fg)]"
                    : "border-[var(--card-border)] bg-[var(--card-bg)] text-[var(--text-muted)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
                }`}
              >
                {tab.label}
                <span className="opacity-75">({tab.count})</span>
              </button>
            );
          })}
        </div>

        {/* Status & Error Banners */}
        {error && (
          <div
            role="alert"
            className="mb-[var(--space-6)] rounded-[var(--radius-md)] border border-[var(--color-status-err-border)] bg-[var(--color-status-err-bg)] p-[var(--space-4)] text-sm text-[var(--color-status-err-fg)]"
          >
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-[var(--space-6)] rounded-[var(--radius-md)] border border-[var(--color-status-ok-border)] bg-[var(--color-status-ok-bg)] p-[var(--space-4)] text-sm text-[var(--color-status-ok-fg)]"
          >
            {success}
          </div>
        )}

        {/* ====================================================================
            TAB 1: CLUB POSITIONS
        ==================================================================== */}
        {activeTab === "positions" && (
          <>
            {isCreating && (
              <section className="mb-[var(--space-8)] rounded-[var(--radius-md)] border border-[var(--card-border)] bg-[var(--card-bg)] p-[var(--space-6)]">
                <div className="mb-[var(--space-6)] flex items-start justify-between gap-[var(--space-4)]">
                  <div>
                    <h2 className="font-[family-name:var(--font-family-serif)] text-2xl text-[var(--text-primary)]">
                      Create New Club Position
                    </h2>
                    <p className="text-xs text-[var(--text-muted)]">
                      Fill in the details to register a new PulseFit staff or
                      coach role.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsCreating(false)}
                    className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] text-[var(--text-muted)] hover:bg-[var(--bg-surface-subtle)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form
                  onSubmit={handleCreatePosition}
                  className="space-y-[var(--space-6)]"
                >
                  <div className="grid gap-[var(--space-4)] sm:grid-cols-2">
                    <div className="space-y-[var(--space-2)]">
                      <label className="block text-xs font-medium text-[var(--text-primary)]">
                        Position Code
                      </label>
                      <input
                        type="text"
                        required
                        value={newPosCode}
                        onChange={(e) => setNewPosCode(e.target.value)}
                        placeholder="e.g. COACH-STR"
                        className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-[var(--space-3)] text-sm text-[var(--text-primary)]"
                      />
                    </div>
                    <div className="space-y-[var(--space-2)]">
                      <label className="block text-xs font-medium text-[var(--text-primary)]">
                        Position Name
                      </label>
                      <input
                        type="text"
                        required
                        value={newPosName}
                        onChange={(e) => setNewPosName(e.target.value)}
                        placeholder="e.g. Head Strength Coach"
                        className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-[var(--space-3)] text-sm text-[var(--text-primary)]"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-[var(--space-3)]">
                    <button
                      type="button"
                      onClick={() => setIsCreating(false)}
                      className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] border border-[var(--btn-secondary-border)] bg-[var(--bg-canvas)] px-[var(--space-4)] text-xs font-semibold text-[var(--text-primary)]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingCreate}
                      className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] bg-[var(--btn-primary-bg)] px-[var(--space-6)] text-xs font-semibold text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-bg-hover)] disabled:opacity-50"
                    >
                      {submittingCreate ? "Creating..." : "Create Position"}
                    </button>
                  </div>
                </form>
              </section>
            )}

            {editingPosition && (
              <section className="mb-[var(--space-8)] rounded-[var(--radius-md)] border border-[var(--color-primary)] bg-[var(--card-bg)] p-[var(--space-6)]">
                <div className="mb-[var(--space-6)] flex items-start justify-between gap-[var(--space-4)]">
                  <div>
                    <h2 className="font-[family-name:var(--font-family-serif)] text-2xl text-[var(--text-primary)]">
                      Update Club Position (#{editingPosition.position_id})
                    </h2>
                    <p className="font-[family-name:var(--font-family-mono)] text-xs text-[var(--text-muted)]">
                      PUT {CONFIG.ENDPOINTS.POSITIONS}/
                      {editingPosition.position_id}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingPosition(null)}
                    className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] text-[var(--text-muted)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form
                  onSubmit={handleUpdatePosition}
                  className="space-y-[var(--space-6)]"
                >
                  <div className="grid gap-[var(--space-4)] sm:grid-cols-2">
                    <div className="space-y-[var(--space-2)]">
                      <label className="block text-xs font-medium text-[var(--text-primary)]">
                        Position Code
                      </label>
                      <input
                        type="text"
                        required
                        value={editPosCode}
                        onChange={(e) => setEditPosCode(e.target.value)}
                        className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-[var(--space-3)] text-sm text-[var(--text-primary)]"
                      />
                    </div>
                    <div className="space-y-[var(--space-2)]">
                      <label className="block text-xs font-medium text-[var(--text-primary)]">
                        Position Name
                      </label>
                      <input
                        type="text"
                        required
                        value={editPosName}
                        onChange={(e) => setEditPosName(e.target.value)}
                        className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-[var(--space-3)] text-sm text-[var(--text-primary)]"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-[var(--space-3)]">
                    <button
                      type="button"
                      onClick={() => setEditingPosition(null)}
                      className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] border border-[var(--btn-secondary-border)] bg-[var(--bg-canvas)] px-[var(--space-4)] text-xs font-semibold text-[var(--text-primary)]"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingUpdate}
                      className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] bg-[var(--btn-primary-bg)] px-[var(--space-6)] text-xs font-semibold text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-bg-hover)] disabled:opacity-50"
                    >
                      {submittingUpdate ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              </section>
            )}

            {selectedPosition && (
              <section className="mb-[var(--space-8)] rounded-[var(--radius-md)] border border-[var(--card-border)] bg-[var(--card-bg)] p-[var(--space-6)]">
                <div className="mb-[var(--space-4)] flex items-start justify-between">
                  <h2 className="font-[family-name:var(--font-family-serif)] text-2xl text-[var(--text-primary)]">
                    Position Details (#{selectedPosition.position_id})
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSelectedPosition(null)}
                    className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] text-[var(--text-muted)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <dl className="grid gap-[var(--space-4)] sm:grid-cols-4">
                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">ID</dt>
                    <dd className="font-[family-name:var(--font-family-mono)] text-sm font-medium">
                      #{selectedPosition.position_id}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">Code</dt>
                    <dd className="font-[family-name:var(--font-family-mono)] text-sm font-medium">
                      {selectedPosition.position_code}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">Name</dt>
                    <dd className="text-sm font-medium">
                      {selectedPosition.position_name}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">Created</dt>
                    <dd className="text-sm">
                      {formatCreatedAt(
                        selectedPosition.created_at ??
                          selectedPosition.createdAt
                      )}
                    </dd>
                  </div>
                </dl>
              </section>
            )}

            <section className="rounded-[var(--radius-md)] border border-[var(--card-border)] bg-[var(--card-bg)]">
              <div className="flex flex-wrap items-center justify-between gap-[var(--space-4)] border-b border-[var(--border-subtle)] p-[var(--space-6)]">
                <div>
                  <h2 className="font-[family-name:var(--font-family-serif)] text-2xl text-[var(--text-primary)]">
                    Club Positions
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    {loading
                      ? "Loading records..."
                      : `${positions.length} position${
                          positions.length === 1 ? "" : "s"
                        } found`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={fetchAllData}
                  disabled={loading}
                  className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center gap-[var(--space-2)] rounded-[var(--radius-md)] border border-[var(--btn-secondary-border)] bg-[var(--bg-canvas)] px-[var(--space-4)] text-xs font-semibold text-[var(--text-primary)]"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                  />
                  Refresh
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                      <th className="px-[var(--space-6)] py-[var(--space-3)]">ID</th>
                      <th className="px-[var(--space-6)] py-[var(--space-3)]">Code</th>
                      <th className="px-[var(--space-6)] py-[var(--space-3)]">
                        Position Name
                      </th>
                      <th className="px-[var(--space-6)] py-[var(--space-3)]">Created</th>
                      <th className="px-[var(--space-6)] py-[var(--space-3)] text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {positions.map((pos) => (
                      <tr
                        key={pos.position_id}
                        className="hover:bg-[var(--bg-surface-subtle)]/50"
                      >
                        <td className="px-[var(--space-6)] py-[var(--space-4)] font-[family-name:var(--font-family-mono)] text-xs text-[var(--text-muted)]">
                          #{pos.position_id}
                        </td>
                        <td className="px-[var(--space-6)] py-[var(--space-4)] font-[family-name:var(--font-family-mono)] text-xs font-medium">
                          {pos.position_code}
                        </td>
                        <td className="px-[var(--space-6)] py-[var(--space-4)] font-medium">
                          {pos.position_name}
                        </td>
                        <td className="px-[var(--space-6)] py-[var(--space-4)] text-xs text-[var(--text-muted)]">
                          {formatCreatedAt(pos.created_at ?? pos.createdAt)}
                        </td>
                        <td className="px-[var(--space-6)] py-[var(--space-4)] text-right">
                          <div className="inline-flex items-center justify-end gap-[var(--space-2)]">
                            <button
                              type="button"
                              onClick={() => handleReadPosition(pos)}
                              disabled={loadingDetailId === pos.position_id}
                              className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] border border-[var(--btn-secondary-border)] bg-[var(--bg-canvas)]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => startEditingPosition(pos)}
                              className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] border border-[var(--btn-secondary-border)] bg-[var(--bg-canvas)]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleDeletePosition(pos.position_id)
                              }
                              disabled={deletingId === pos.position_id}
                              className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-status-err-border)] bg-[var(--color-status-err-bg)] text-[var(--color-status-err-fg)]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {/* ====================================================================
            TAB 2: MEMBERSHIP TYPES
        ==================================================================== */}
        {activeTab === "membership-types" && (
          <>
            {isCreating && (
              <section className="mb-[var(--space-8)] rounded-[var(--radius-md)] border border-[var(--card-border)] bg-[var(--card-bg)] p-[var(--space-6)]">
                <div className="mb-[var(--space-6)] flex items-start justify-between gap-[var(--space-4)]">
                  <div>
                    <h2 className="font-[family-name:var(--font-family-serif)] text-2xl text-[var(--text-primary)]">
                      Create Membership Type
                    </h2>
                    <p className="text-xs text-[var(--text-muted)]">
                      Register a new PulseFit membership tier and pricing plan.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsCreating(false)}
                    className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] text-[var(--text-muted)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form
                  onSubmit={handleCreateMembership}
                  className="space-y-[var(--space-6)]"
                >
                  <div className="grid gap-[var(--space-4)] sm:grid-cols-4">
                    <div className="space-y-[var(--space-2)]">
                      <label className="block text-xs font-medium">
                        Membership Code
                      </label>
                      <input
                        type="text"
                        required
                        value={newMemCode}
                        onChange={(e) => setNewMemCode(e.target.value)}
                        placeholder="e.g. MEM-PRO"
                        className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-[var(--space-3)] text-sm"
                      />
                    </div>
                    <div className="space-y-[var(--space-2)]">
                      <label className="block text-xs font-medium">
                        Membership Name
                      </label>
                      <input
                        type="text"
                        required
                        value={newMemName}
                        onChange={(e) => setNewMemName(e.target.value)}
                        placeholder="e.g. All-Access Pro"
                        className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-[var(--space-3)] text-sm"
                      />
                    </div>
                    <div className="space-y-[var(--space-2)]">
                      <label className="block text-xs font-medium">Price</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={newMemPrice}
                        onChange={(e) => setNewMemPrice(e.target.value)}
                        placeholder="e.g. 99.00"
                        className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-[var(--space-3)] text-sm"
                      />
                    </div>
                    <div className="space-y-[var(--space-2)]">
                      <label className="block text-xs font-medium">
                        Duration (Days)
                      </label>
                      <input
                        type="number"
                        required
                        value={newMemDuration}
                        onChange={(e) => setNewMemDuration(e.target.value)}
                        placeholder="30"
                        className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-[var(--space-3)] text-sm"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-[var(--space-3)]">
                    <button
                      type="button"
                      onClick={() => setIsCreating(false)}
                      className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] border border-[var(--btn-secondary-border)] bg-[var(--bg-canvas)] px-[var(--space-4)] text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingCreate}
                      className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] bg-[var(--btn-primary-bg)] px-[var(--space-6)] text-xs font-semibold text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-bg-hover)] disabled:opacity-50"
                    >
                      {submittingCreate ? "Creating..." : "Create Membership"}
                    </button>
                  </div>
                </form>
              </section>
            )}

            {editingMembership && (
              <section className="mb-[var(--space-8)] rounded-[var(--radius-md)] border border-[var(--color-primary)] bg-[var(--card-bg)] p-[var(--space-6)]">
                <div className="mb-[var(--space-6)] flex items-start justify-between">
                  <div>
                    <h2 className="font-[family-name:var(--font-family-serif)] text-2xl">
                      Update Membership Type (#
                      {editingMembership.membership_type_id})
                    </h2>
                    <p className="font-[family-name:var(--font-family-mono)] text-xs text-[var(--text-muted)]">
                      PUT {CONFIG.ENDPOINTS.MEMBERSHIP_TYPES}/
                      {editingMembership.membership_type_id}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingMembership(null)}
                    className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] text-[var(--text-muted)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form
                  onSubmit={handleUpdateMembership}
                  className="space-y-[var(--space-6)]"
                >
                  <div className="grid gap-[var(--space-4)] sm:grid-cols-4">
                    <div className="space-y-[var(--space-2)]">
                      <label className="block text-xs font-medium">
                        Membership Code
                      </label>
                      <input
                        type="text"
                        required
                        value={editMemCode}
                        onChange={(e) => setEditMemCode(e.target.value)}
                        className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-[var(--space-3)] text-sm"
                      />
                    </div>
                    <div className="space-y-[var(--space-2)]">
                      <label className="block text-xs font-medium">
                        Membership Name
                      </label>
                      <input
                        type="text"
                        required
                        value={editMemName}
                        onChange={(e) => setEditMemName(e.target.value)}
                        className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-[var(--space-3)] text-sm"
                      />
                    </div>
                    <div className="space-y-[var(--space-2)]">
                      <label className="block text-xs font-medium">Price</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={editMemPrice}
                        onChange={(e) => setEditMemPrice(e.target.value)}
                        className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-[var(--space-3)] text-sm"
                      />
                    </div>
                    <div className="space-y-[var(--space-2)]">
                      <label className="block text-xs font-medium">
                        Duration (Days)
                      </label>
                      <input
                        type="number"
                        required
                        value={editMemDuration}
                        onChange={(e) => setEditMemDuration(e.target.value)}
                        className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-[var(--space-3)] text-sm"
                      />
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-[var(--space-3)]">
                    <button
                      type="button"
                      onClick={() => setEditingMembership(null)}
                      className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] border border-[var(--btn-secondary-border)] bg-[var(--bg-canvas)] px-[var(--space-4)] text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingUpdate}
                      className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] bg-[var(--btn-primary-bg)] px-[var(--space-6)] text-xs font-semibold text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-bg-hover)] disabled:opacity-50"
                    >
                      {submittingUpdate ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              </section>
            )}

            {selectedMembership && (
              <section className="mb-[var(--space-8)] rounded-[var(--radius-md)] border border-[var(--card-border)] bg-[var(--card-bg)] p-[var(--space-6)]">
                <div className="mb-[var(--space-4)] flex items-start justify-between">
                  <h2 className="font-[family-name:var(--font-family-serif)] text-2xl">
                    Membership Details (#
                    {selectedMembership.membership_type_id})
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSelectedMembership(null)}
                    className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] text-[var(--text-muted)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <dl className="grid gap-[var(--space-4)] sm:grid-cols-4">
                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">Code</dt>
                    <dd className="font-[family-name:var(--font-family-mono)] text-sm font-medium">
                      {selectedMembership.membership_code}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">Name</dt>
                    <dd className="text-sm font-medium">
                      {selectedMembership.membership_name}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">Price</dt>
                    <dd className="text-sm font-medium">
                      ₱{Number(selectedMembership.price).toFixed(2)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">
                      Duration
                    </dt>
                    <dd className="text-sm">
                      {selectedMembership.duration_days ?? 30} days
                    </dd>
                  </div>
                </dl>
              </section>
            )}

            <section className="rounded-[var(--radius-md)] border border-[var(--card-border)] bg-[var(--card-bg)]">
              <div className="flex flex-wrap items-center justify-between gap-[var(--space-4)] border-b border-[var(--border-subtle)] p-[var(--space-6)]">
                <div>
                  <h2 className="font-[family-name:var(--font-family-serif)] text-2xl text-[var(--text-primary)]">
                    Membership Types
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    {loading
                      ? "Loading records..."
                      : `${membershipTypes.length} tier${
                          membershipTypes.length === 1 ? "" : "s"
                        } found`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={fetchAllData}
                  disabled={loading}
                  className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center gap-[var(--space-2)] rounded-[var(--radius-md)] border border-[var(--btn-secondary-border)] bg-[var(--bg-canvas)] px-[var(--space-4)] text-xs font-semibold"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                  />
                  Refresh
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                      <th className="px-[var(--space-6)] py-[var(--space-3)]">ID</th>
                      <th className="px-[var(--space-6)] py-[var(--space-3)]">Code</th>
                      <th className="px-[var(--space-6)] py-[var(--space-3)]">
                        Membership Name
                      </th>
                      <th className="px-[var(--space-6)] py-[var(--space-3)]">Price</th>
                      <th className="px-[var(--space-6)] py-[var(--space-3)]">
                        Duration
                      </th>
                      <th className="px-[var(--space-6)] py-[var(--space-3)] text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {membershipTypes.map((item) => (
                      <tr
                        key={item.membership_type_id}
                        className="hover:bg-[var(--bg-surface-subtle)]/50"
                      >
                        <td className="px-[var(--space-6)] py-[var(--space-4)] font-[family-name:var(--font-family-mono)] text-xs text-[var(--text-muted)]">
                          #{item.membership_type_id}
                        </td>
                        <td className="px-[var(--space-6)] py-[var(--space-4)] font-[family-name:var(--font-family-mono)] text-xs font-medium">
                          {item.membership_code}
                        </td>
                        <td className="px-[var(--space-6)] py-[var(--space-4)] font-medium">
                          {item.membership_name}
                        </td>
                        <td className="px-[var(--space-6)] py-[var(--space-4)] text-xs">
                          ₱{Number(item.price).toFixed(2)}
                        </td>
                        <td className="px-[var(--space-6)] py-[var(--space-4)] text-xs text-[var(--text-muted)]">
                          {item.duration_days ?? 30} days
                        </td>
                        <td className="px-[var(--space-6)] py-[var(--space-4)] text-right">
                          <div className="inline-flex items-center justify-end gap-[var(--space-2)]">
                            <button
                              type="button"
                              onClick={() => handleReadMembership(item)}
                              disabled={
                                loadingDetailId === item.membership_type_id
                              }
                              className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] border border-[var(--btn-secondary-border)] bg-[var(--bg-canvas)]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => startEditingMembership(item)}
                              className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] border border-[var(--btn-secondary-border)] bg-[var(--bg-canvas)]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteMembership(item.membership_type_id)
                              }
                              disabled={deletingId === item.membership_type_id}
                              className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-status-err-border)] bg-[var(--color-status-err-bg)] text-[var(--color-status-err-fg)]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}

        {/* ====================================================================
            TAB 3: TRAINERS
        ==================================================================== */}
        {activeTab === "trainers" && (
          <>
            {isCreating && (
              <section className="mb-[var(--space-8)] rounded-[var(--radius-md)] border border-[var(--card-border)] bg-[var(--card-bg)] p-[var(--space-6)]">
                <div className="mb-[var(--space-6)] flex items-start justify-between">
                  <div>
                    <h2 className="font-[family-name:var(--font-family-serif)] text-2xl">
                      Register New Trainer
                    </h2>
                    <p className="text-xs text-[var(--text-muted)]">
                      Assign a trainer profile to an active PulseFit club
                      position.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsCreating(false)}
                    className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] text-[var(--text-muted)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form
                  onSubmit={handleCreateTrainer}
                  className="space-y-[var(--space-6)]"
                >
                  <div className="grid gap-[var(--space-4)] sm:grid-cols-4">
                    <div className="space-y-[var(--space-2)]">
                      <label className="block text-xs font-medium">
                        Trainer Code
                      </label>
                      <input
                        type="text"
                        required
                        value={newTrnCode}
                        onChange={(e) => setNewTrnCode(e.target.value)}
                        placeholder="e.g. TRN-001"
                        className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-[var(--space-3)] text-sm"
                      />
                    </div>
                    <div className="space-y-[var(--space-2)]">
                      <label className="block text-xs font-medium">
                        Trainer Name
                      </label>
                      <input
                        type="text"
                        required
                        value={newTrnName}
                        onChange={(e) => setNewTrnName(e.target.value)}
                        placeholder="e.g. Jordan Reyes"
                        className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-[var(--space-3)] text-sm"
                      />
                    </div>
                    <div className="space-y-[var(--space-2)]">
                      <label className="block text-xs font-medium">
                        Specialty
                      </label>
                      <input
                        type="text"
                        value={newTrnSpecialty}
                        onChange={(e) => setNewTrnSpecialty(e.target.value)}
                        placeholder="e.g. Strength & Conditioning"
                        className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-[var(--space-3)] text-sm"
                      />
                    </div>
                    <div className="space-y-[var(--space-2)]">
                      <label className="block text-xs font-medium">
                        Club Position
                      </label>
                      <select
                        required
                        value={newTrnPositionId}
                        onChange={(e) => setNewTrnPositionId(e.target.value)}
                        className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-[var(--space-3)] text-sm"
                      >
                        <option value="">Select position...</option>
                        {positions.map((pos) => (
                          <option key={pos.position_id} value={pos.position_id}>
                            {pos.position_code} — {pos.position_name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-[var(--space-3)]">
                    <button
                      type="button"
                      onClick={() => setIsCreating(false)}
                      className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] border border-[var(--btn-secondary-border)] bg-[var(--bg-canvas)] px-[var(--space-4)] text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingCreate}
                      className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] bg-[var(--btn-primary-bg)] px-[var(--space-6)] text-xs font-semibold text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-bg-hover)] disabled:opacity-50"
                    >
                      {submittingCreate ? "Creating..." : "Create Trainer"}
                    </button>
                  </div>
                </form>
              </section>
            )}

            {editingTrainer && (
              <section className="mb-[var(--space-8)] rounded-[var(--radius-md)] border border-[var(--color-primary)] bg-[var(--card-bg)] p-[var(--space-6)]">
                <div className="mb-[var(--space-6)] flex items-start justify-between">
                  <div>
                    <h2 className="font-[family-name:var(--font-family-serif)] text-2xl">
                      Update Trainer (#{editingTrainer.trainer_id})
                    </h2>
                    <p className="font-[family-name:var(--font-family-mono)] text-xs text-[var(--text-muted)]">
                      PUT {CONFIG.ENDPOINTS.TRAINERS}/{editingTrainer.trainer_id}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setEditingTrainer(null)}
                    className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] text-[var(--text-muted)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <form
                  onSubmit={handleUpdateTrainer}
                  className="space-y-[var(--space-6)]"
                >
                  <div className="grid gap-[var(--space-4)] sm:grid-cols-4">
                    <div className="space-y-[var(--space-2)]">
                      <label className="block text-xs font-medium">
                        Trainer Code
                      </label>
                      <input
                        type="text"
                        required
                        value={editTrnCode}
                        onChange={(e) => setEditTrnCode(e.target.value)}
                        className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-[var(--space-3)] text-sm"
                      />
                    </div>
                    <div className="space-y-[var(--space-2)]">
                      <label className="block text-xs font-medium">
                        Trainer Name
                      </label>
                      <input
                        type="text"
                        required
                        value={editTrnName}
                        onChange={(e) => setEditTrnName(e.target.value)}
                        className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-[var(--space-3)] text-sm"
                      />
                    </div>
                    <div className="space-y-[var(--space-2)]">
                      <label className="block text-xs font-medium">
                        Specialty
                      </label>
                      <input
                        type="text"
                        value={editTrnSpecialty}
                        onChange={(e) => setEditTrnSpecialty(e.target.value)}
                        className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-[var(--space-3)] text-sm"
                      />
                    </div>
                    <div className="space-y-[var(--space-2)]">
                      <label className="block text-xs font-medium">
                        Club Position
                      </label>
                      <select
                        required
                        value={editTrnPositionId}
                        onChange={(e) => setEditTrnPositionId(e.target.value)}
                        className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-[var(--space-3)] text-sm"
                      >
                        {positions.map((pos) => (
                          <option key={pos.position_id} value={pos.position_id}>
                            {pos.position_code} — {pos.position_name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div className="flex items-center justify-end gap-[var(--space-3)]">
                    <button
                      type="button"
                      onClick={() => setEditingTrainer(null)}
                      className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] border border-[var(--btn-secondary-border)] bg-[var(--bg-canvas)] px-[var(--space-4)] text-xs font-semibold"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={submittingUpdate}
                      className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] bg-[var(--btn-primary-bg)] px-[var(--space-6)] text-xs font-semibold text-[var(--btn-primary-fg)] hover:bg-[var(--btn-primary-bg-hover)] disabled:opacity-50"
                    >
                      {submittingUpdate ? "Saving..." : "Save Changes"}
                    </button>
                  </div>
                </form>
              </section>
            )}

            {selectedTrainer && (
              <section className="mb-[var(--space-8)] rounded-[var(--radius-md)] border border-[var(--card-border)] bg-[var(--card-bg)] p-[var(--space-6)]">
                <div className="mb-[var(--space-4)] flex items-start justify-between">
                  <h2 className="font-[family-name:var(--font-family-serif)] text-2xl">
                    Trainer Details (#{selectedTrainer.trainer_id})
                  </h2>
                  <button
                    type="button"
                    onClick={() => setSelectedTrainer(null)}
                    className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] text-[var(--text-muted)]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <dl className="grid gap-[var(--space-4)] sm:grid-cols-4">
                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">Code</dt>
                    <dd className="font-[family-name:var(--font-family-mono)] text-sm font-medium">
                      {selectedTrainer.trainer_code}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">Name</dt>
                    <dd className="text-sm font-medium">
                      {selectedTrainer.trainer_name}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">
                      Specialty
                    </dt>
                    <dd className="text-sm">
                      {selectedTrainer.specialty || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--text-muted)]">
                      Position
                    </dt>
                    <dd className="font-[family-name:var(--font-family-mono)] text-sm">
                      {getPositionLabel(selectedTrainer)}
                    </dd>
                  </div>
                </dl>
              </section>
            )}

            <section className="rounded-[var(--radius-md)] border border-[var(--card-border)] bg-[var(--card-bg)]">
              <div className="flex flex-wrap items-center justify-between gap-[var(--space-4)] border-b border-[var(--border-subtle)] p-[var(--space-6)]">
                <div>
                  <h2 className="font-[family-name:var(--font-family-serif)] text-2xl text-[var(--text-primary)]">
                    Club Trainers
                  </h2>
                  <p className="text-xs text-[var(--text-muted)]">
                    {loading
                      ? "Loading records..."
                      : `${trainers.length} trainer${
                          trainers.length === 1 ? "" : "s"
                        } found`}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={fetchAllData}
                  disabled={loading}
                  className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center gap-[var(--space-2)] rounded-[var(--radius-md)] border border-[var(--btn-secondary-border)] bg-[var(--bg-canvas)] px-[var(--space-4)] text-xs font-semibold"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`}
                  />
                  Refresh
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface-subtle)] text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
                      <th className="px-[var(--space-6)] py-[var(--space-3)]">ID</th>
                      <th className="px-[var(--space-6)] py-[var(--space-3)]">Code</th>
                      <th className="px-[var(--space-6)] py-[var(--space-3)]">
                        Trainer Name
                      </th>
                      <th className="px-[var(--space-6)] py-[var(--space-3)]">
                        Specialty
                      </th>
                      <th className="px-[var(--space-6)] py-[var(--space-3)]">
                        Position
                      </th>
                      <th className="px-[var(--space-6)] py-[var(--space-3)] text-right">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[var(--border-subtle)]">
                    {trainers.map((item) => (
                      <tr
                        key={item.trainer_id}
                        className="hover:bg-[var(--bg-surface-subtle)]/50"
                      >
                        <td className="px-[var(--space-6)] py-[var(--space-4)] font-[family-name:var(--font-family-mono)] text-xs text-[var(--text-muted)]">
                          #{item.trainer_id}
                        </td>
                        <td className="px-[var(--space-6)] py-[var(--space-4)] font-[family-name:var(--font-family-mono)] text-xs font-medium">
                          {item.trainer_code}
                        </td>
                        <td className="px-[var(--space-6)] py-[var(--space-4)] font-medium">
                          {item.trainer_name}
                        </td>
                        <td className="px-[var(--space-6)] py-[var(--space-4)] text-xs">
                          {item.specialty || "—"}
                        </td>
                        <td className="px-[var(--space-6)] py-[var(--space-4)] font-[family-name:var(--font-family-mono)] text-xs">
                          {getPositionLabel(item)}
                        </td>
                        <td className="px-[var(--space-6)] py-[var(--space-4)] text-right">
                          <div className="inline-flex items-center justify-end gap-[var(--space-2)]">
                            <button
                              type="button"
                              onClick={() => handleReadTrainer(item)}
                              disabled={loadingDetailId === item.trainer_id}
                              className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] border border-[var(--btn-secondary-border)] bg-[var(--bg-canvas)]"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => startEditingTrainer(item)}
                              className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] border border-[var(--btn-secondary-border)] bg-[var(--bg-canvas)]"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                handleDeleteTrainer(item.trainer_id)
                              }
                              disabled={deletingId === item.trainer_id}
                              className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-status-err-border)] bg-[var(--color-status-err-bg)] text-[var(--color-status-err-fg)]"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          </>
        )}
      </div>
    </div>
  );
}