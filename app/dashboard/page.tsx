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

interface Position {
  position_id: number;
  position_code: string;
  position_name: string;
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

export default function DashboardPage() {
  const router = useRouter();
  const { isChecking } = useAuthGuard({ requireAuth: true });

  // Positions list & feedback states
  const [positions, setPositions] = useState<Position[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  // POST — Create New Club Position states
  const [isCreating, setIsCreating] = useState<boolean>(false);
  const [newCode, setNewCode] = useState<string>("");
  const [newName, setNewName] = useState<string>("");
  const [submittingCreate, setSubmittingCreate] = useState<boolean>(false);

  // PUT — Update Club Position states
  const [editingPosition, setEditingPosition] = useState<Position | null>(null);
  const [editCode, setEditCode] = useState<string>("");
  const [editName, setEditName] = useState<string>("");
  const [submittingUpdate, setSubmittingUpdate] = useState<boolean>(false);

  // GET ONE — Single Position Details states
  const [selectedPosition, setSelectedPosition] = useState<Position | null>(
    null
  );
  const [loadingDetailId, setLoadingDetailId] = useState<number | null>(null);

  // DELETE — Deleting state
  const [deletingId, setDeletingId] = useState<number | null>(null);

  // 1. READ ALL (GET /positions)
  const fetchPositions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiClient<Position[] | { data?: Position[] }>(
        CONFIG.ENDPOINTS.POSITIONS,
        {
          method: "GET",
          requiresAuth: true,
        }
      );

      const records = Array.isArray(data)
        ? data
        : Array.isArray(data?.data)
        ? data.data
        : [];

      setPositions(records);
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to load PulseFit club positions."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!isChecking) {
      fetchPositions();
    }
  }, [isChecking, fetchPositions]);

  // 2. READ ONE (GET /positions/:id)
  const handleReadPosition = async (position: Position) => {
    setError(null);
    setSuccess(null);
    setIsCreating(false);
    setEditingPosition(null);
    setLoadingDetailId(position.position_id);

    try {
      const data = await apiClient<Position | { data?: Position }>(
        `${CONFIG.ENDPOINTS.POSITIONS}/${position.position_id}`,
        {
          method: "GET",
          requiresAuth: true,
        }
      );

      const record =
        data && typeof data === "object" && "data" in data && data.data
          ? data.data
          : (data as Position);

      setSelectedPosition(record?.position_id ? record : position);
    } catch {
      setSelectedPosition(position);
    } finally {
      setLoadingDetailId(null);
    }
  };

  // 3. CREATE (POST /positions)
  const handleCreatePosition = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!newCode.trim() || !newName.trim()) {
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
          position_code: newCode.trim(),
          position_name: newName.trim(),
          id: userId,
        }),
      });

      setNewCode("");
      setNewName("");
      setIsCreating(false);
      setSuccess("PulseFit club position created successfully.");
      await fetchPositions();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to create club position."
      );
    } finally {
      setSubmittingCreate(false);
    }
  };

  // Start editing a row
  const startEditing = (position: Position) => {
    setError(null);
    setSuccess(null);
    setIsCreating(false);
    setSelectedPosition(null);
    setEditingPosition(position);
    setEditCode(position.position_code);
    setEditName(position.position_name);
  };

  const cancelEditing = () => {
    setEditingPosition(null);
    setEditCode("");
    setEditName("");
  };

  // 4. UPDATE (PUT /positions/:id)
  const handleUpdatePosition = async (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingPosition) return;

    setError(null);
    setSuccess(null);

    if (!editCode.trim() || !editName.trim()) {
      setError("Position Code and Position Name are required.");
      return;
    }

    setSubmittingUpdate(true);
    try {
      await apiClient(
        `${CONFIG.ENDPOINTS.POSITIONS}/${editingPosition.position_id}`,
        {
          method: "PUT",
          requiresAuth: true,
          body: JSON.stringify({
            position_code: editCode.trim(),
            position_name: editName.trim(),
          }),
        }
      );

      setSuccess(`Updated club position #${editingPosition.position_id}.`);
      cancelEditing();
      await fetchPositions();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to update club position."
      );
    } finally {
      setSubmittingUpdate(false);
    }
  };

  // 5. DELETE (DELETE /positions/:id)
  const handleDeletePosition = async (positionId: number) => {
    setError(null);
    setSuccess(null);
    setDeletingId(positionId);

    try {
      await apiClient(`${CONFIG.ENDPOINTS.POSITIONS}/${positionId}`, {
        method: "DELETE",
        requiresAuth: true,
      });

      if (editingPosition?.position_id === positionId) {
        cancelEditing();
      }
      if (selectedPosition?.position_id === positionId) {
        setSelectedPosition(null);
      }

      setSuccess(`Deleted club position #${positionId}.`);
      await fetchPositions();
    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Failed to delete club position."
      );
    } finally {
      setDeletingId(null);
    }
  };

  const handleLogout = () => {
    clearTokens();
    router.push(CONFIG.ROUTES.LOGIN);
  };

  if (isChecking) return null;

  return (
    <div className="flex-1 bg-[var(--bg-canvas)]">
      <div className="mx-auto max-w-6xl px-[var(--space-6)] py-[var(--space-12)]">
        {/* Page Header */}
        <div className="mb-[var(--space-8)] flex flex-wrap items-center justify-between gap-[var(--space-4)] border-b border-[var(--border-subtle)] pb-[var(--space-6)]">
          <div className="space-y-[var(--space-1)]">
            <p className="font-[family-name:var(--font-family-mono)] text-[11px] uppercase tracking-[0.14em] text-[var(--text-muted)]">
              PulseFit — Fitness Club Operations
            </p>
            <h1 className="font-[family-name:var(--font-family-serif)] text-4xl font-normal tracking-[-0.02em] text-[var(--text-primary)] sm:text-5xl">
              Dashboard
            </h1>
            <p className="text-sm text-[var(--text-muted)]">
              Manage PulseFit coach, trainer, and club staff positions
            </p>
          </div>

          <div className="flex items-center gap-[var(--space-3)]">
            <button
              type="button"
              onClick={() => {
                setError(null);
                setSuccess(null);
                cancelEditing();
                setSelectedPosition(null);
                setIsCreating(true);
              }}
              className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center gap-[var(--space-2)] rounded-[var(--radius-md)] bg-[var(--btn-primary-bg)] px-[var(--space-4)] text-xs font-semibold text-[var(--btn-primary-fg)] transition-colors duration-[var(--duration-base)] ease-[var(--ease-out)] hover:bg-[var(--btn-primary-bg-hover)]"
            >
              <Plus className="h-3.5 w-3.5" />
              New Position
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

        {/* CREATE NEW POSITION CARD (POST /positions) */}
        {isCreating && (
          <section
            aria-labelledby="create-position-heading"
            className="mb-[var(--space-8)] rounded-[var(--radius-md)] border border-[var(--card-border)] bg-[var(--card-bg)] p-[var(--space-6)]"
          >
            <div className="mb-[var(--space-6)] flex items-start justify-between gap-[var(--space-4)]">
              <div>
                <h2
                  id="create-position-heading"
                  className="font-[family-name:var(--font-family-serif)] text-2xl text-[var(--text-primary)]"
                >
                  Create New Club Position
                </h2>
                <p className="text-xs text-[var(--text-muted)]">
                  Fill in the details to register a new PulseFit staff or coach
                  role.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close create position form"
                onClick={() => setIsCreating(false)}
                className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] text-[var(--text-muted)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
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
                  <label
                    htmlFor="newCode"
                    className="block text-xs font-medium text-[var(--text-primary)]"
                  >
                    Position Code
                  </label>
                  <input
                    id="newCode"
                    type="text"
                    required
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    placeholder="e.g. COACH-STR"
                    className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-[var(--space-3)] text-sm text-[var(--text-primary)]"
                  />
                </div>

                <div className="space-y-[var(--space-2)]">
                  <label
                    htmlFor="newName"
                    className="block text-xs font-medium text-[var(--text-primary)]"
                  >
                    Position Name
                  </label>
                  <input
                    id="newName"
                    type="text"
                    required
                    value={newName}
                    onChange={(e) => setNewName(e.target.value)}
                    placeholder="e.g. Head Strength Coach"
                    className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-[var(--space-3)] text-sm text-[var(--text-primary)]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-[var(--space-3)]">
                <button
                  type="button"
                  onClick={() => setIsCreating(false)}
                  className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] border border-[var(--btn-secondary-border)] bg-[var(--bg-canvas)] px-[var(--space-4)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingCreate}
                  className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] bg-[var(--btn-primary-bg)] px-[var(--space-6)] text-xs font-semibold text-[var(--btn-primary-fg)] transition-colors duration-[var(--duration-base)] ease-[var(--ease-out)] hover:bg-[var(--btn-primary-bg-hover)] disabled:opacity-50"
                >
                  {submittingCreate ? "Creating..." : "Create Position"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* UPDATE POSITION CARD (PUT /positions/:id) */}
        {editingPosition && (
          <section
            aria-labelledby="update-position-heading"
            className="mb-[var(--space-8)] rounded-[var(--radius-md)] border border-[var(--color-primary)] bg-[var(--card-bg)] p-[var(--space-6)]"
          >
            <div className="mb-[var(--space-6)] flex items-start justify-between gap-[var(--space-4)]">
              <div>
                <h2
                  id="update-position-heading"
                  className="font-[family-name:var(--font-family-serif)] text-2xl text-[var(--text-primary)]"
                >
                  Update Club Position (#{editingPosition.position_id})
                </h2>
                <p className="font-[family-name:var(--font-family-mono)] text-xs text-[var(--text-muted)]">
                  Editing role via PUT {CONFIG.ENDPOINTS.POSITIONS}/
                  {editingPosition.position_id}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close update position form"
                onClick={cancelEditing}
                className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] text-[var(--text-muted)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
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
                  <label
                    htmlFor="editCode"
                    className="block text-xs font-medium text-[var(--text-primary)]"
                  >
                    Position Code
                  </label>
                  <input
                    id="editCode"
                    type="text"
                    required
                    value={editCode}
                    onChange={(e) => setEditCode(e.target.value)}
                    className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-[var(--space-3)] text-sm text-[var(--text-primary)]"
                  />
                </div>

                <div className="space-y-[var(--space-2)]">
                  <label
                    htmlFor="editName"
                    className="block text-xs font-medium text-[var(--text-primary)]"
                  >
                    Position Name
                  </label>
                  <input
                    id="editName"
                    type="text"
                    required
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="min-h-[var(--tap-target-min)] w-full rounded-[var(--radius-md)] border border-[var(--border-control)] bg-[var(--bg-canvas)] px-[var(--space-3)] text-sm text-[var(--text-primary)]"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-[var(--space-3)]">
                <button
                  type="button"
                  onClick={cancelEditing}
                  className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] border border-[var(--btn-secondary-border)] bg-[var(--bg-canvas)] px-[var(--space-4)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submittingUpdate}
                  className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] bg-[var(--btn-primary-bg)] px-[var(--space-6)] text-xs font-semibold text-[var(--btn-primary-fg)] transition-colors duration-[var(--duration-base)] ease-[var(--ease-out)] hover:bg-[var(--btn-primary-bg-hover)] disabled:opacity-50"
                >
                  {submittingUpdate ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </section>
        )}

        {/* SINGLE POSITION DETAILS CARD (GET /positions/:id) */}
        {selectedPosition && (
          <section
            aria-labelledby="detail-position-heading"
            className="mb-[var(--space-8)] rounded-[var(--radius-md)] border border-[var(--card-border)] bg-[var(--card-bg)] p-[var(--space-6)]"
          >
            <div className="mb-[var(--space-4)] flex items-start justify-between gap-[var(--space-4)]">
              <div>
                <h2
                  id="detail-position-heading"
                  className="font-[family-name:var(--font-family-serif)] text-2xl text-[var(--text-primary)]"
                >
                  Position Details (#{selectedPosition.position_id})
                </h2>
                <p className="font-[family-name:var(--font-family-mono)] text-xs text-[var(--text-muted)]">
                  GET {CONFIG.ENDPOINTS.POSITIONS}/{selectedPosition.position_id}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close position details"
                onClick={() => setSelectedPosition(null)}
                className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] text-[var(--text-muted)] hover:bg-[var(--bg-surface-subtle)] hover:text-[var(--text-primary)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <dl className="grid gap-[var(--space-4)] sm:grid-cols-4">
              <div>
                <dt className="text-xs text-[var(--text-muted)]">ID</dt>
                <dd className="font-[family-name:var(--font-family-mono)] text-sm font-medium text-[var(--text-primary)]">
                  #{selectedPosition.position_id}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">Code</dt>
                <dd className="font-[family-name:var(--font-family-mono)] text-sm font-medium text-[var(--text-primary)]">
                  {selectedPosition.position_code}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">Name</dt>
                <dd className="text-sm font-medium text-[var(--text-primary)]">
                  {selectedPosition.position_name}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-[var(--text-muted)]">Created</dt>
                <dd className="text-sm text-[var(--text-primary)]">
                  {formatCreatedAt(
                    selectedPosition.created_at ?? selectedPosition.createdAt
                  )}
                </dd>
              </div>
            </dl>
          </section>
        )}

        {/* POSITIONS TABLE (GET /positions) */}
        <section
          aria-labelledby="positions-table-heading"
          className="rounded-[var(--radius-md)] border border-[var(--card-border)] bg-[var(--card-bg)]"
        >
          <div className="flex flex-wrap items-center justify-between gap-[var(--space-4)] border-b border-[var(--border-subtle)] p-[var(--space-6)]">
            <div>
              <h2
                id="positions-table-heading"
                className="font-[family-name:var(--font-family-serif)] text-2xl text-[var(--text-primary)]"
              >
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
              onClick={fetchPositions}
              disabled={loading}
              className="inline-flex min-h-[var(--tap-target-min)] items-center justify-center gap-[var(--space-2)] rounded-[var(--radius-md)] border border-[var(--btn-secondary-border)] bg-[var(--bg-canvas)] px-[var(--space-4)] text-xs font-semibold text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] disabled:opacity-50"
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
                  <th className="px-[var(--space-6)] py-[var(--space-3)]">
                    ID
                  </th>
                  <th className="px-[var(--space-6)] py-[var(--space-3)]">
                    Code
                  </th>
                  <th className="px-[var(--space-6)] py-[var(--space-3)]">
                    Position Name
                  </th>
                  <th className="px-[var(--space-6)] py-[var(--space-3)]">
                    Created
                  </th>
                  <th className="px-[var(--space-6)] py-[var(--space-3)] text-right">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {loading ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-[var(--space-6)] py-[var(--space-8)] text-center text-sm text-[var(--text-muted)]"
                    >
                      Loading club positions...
                    </td>
                  </tr>
                ) : positions.length === 0 ? (
                  <tr>
                    <td
                      colSpan={5}
                      className="px-[var(--space-6)] py-[var(--space-8)] text-center text-sm text-[var(--text-muted)]"
                    >
                      No club positions found. Click &ldquo;New Position&rdquo; to
                      create one.
                    </td>
                  </tr>
                ) : (
                  positions.map((pos) => (
                    <tr
                      key={pos.position_id}
                      className="hover:bg-[var(--bg-surface-subtle)]/50"
                    >
                      <td className="px-[var(--space-6)] py-[var(--space-4)] font-[family-name:var(--font-family-mono)] text-xs text-[var(--text-muted)]">
                        #{pos.position_id}
                      </td>
                      <td className="px-[var(--space-6)] py-[var(--space-4)] font-[family-name:var(--font-family-mono)] text-xs font-medium text-[var(--text-primary)]">
                        {pos.position_code}
                      </td>
                      <td className="px-[var(--space-6)] py-[var(--space-4)] font-medium text-[var(--text-primary)]">
                        {pos.position_name}
                      </td>
                      <td className="px-[var(--space-6)] py-[var(--space-4)] text-xs text-[var(--text-muted)]">
                        {formatCreatedAt(pos.created_at ?? pos.createdAt)}
                      </td>
                      <td className="px-[var(--space-6)] py-[var(--space-4)] text-right">
                        <div className="inline-flex items-center justify-end gap-[var(--space-2)]">
                          <button
                            type="button"
                            aria-label={`View ${pos.position_name}`}
                            onClick={() => handleReadPosition(pos)}
                            disabled={loadingDetailId === pos.position_id}
                            className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] border border-[var(--btn-secondary-border)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)] disabled:opacity-50"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Edit ${pos.position_name}`}
                            onClick={() => startEditing(pos)}
                            className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] border border-[var(--btn-secondary-border)] bg-[var(--bg-canvas)] text-[var(--text-primary)] hover:bg-[var(--bg-surface-subtle)]"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            aria-label={`Delete ${pos.position_name}`}
                            onClick={() =>
                              handleDeletePosition(pos.position_id)
                            }
                            disabled={deletingId === pos.position_id}
                            className="inline-flex min-h-[var(--tap-target-min)] min-w-[var(--tap-target-min)] items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-status-err-border)] bg-[var(--color-status-err-bg)] text-[var(--color-status-err-fg)] hover:opacity-90 disabled:opacity-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}