"use client";

import { useMemo, useState } from "react";
import { Tag, Trash2 } from "lucide-react";
import { SpecializationDialog } from "@/components/admin/specialization-dialog";
import {
  AdminTBody,
  AdminTD,
  AdminTH,
  AdminTHead,
  AdminTR,
  AdminTable,
  ResetFilters,
  SearchField,
  TableCard,
  TableEmpty,
  TableError,
  TableSkeleton,
  TableToolbar,
  ToolbarGroup,
} from "@/components/admin/data-table";
import { AdminPageHeader } from "@/components/admin/page-header";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import {
  useAdminSpecializations,
  useDeleteSpecialization,
} from "@/hooks/use-admin";
import { ApiError } from "@/lib/api";

export default function AdminSpecializationsPage() {
  const specializationsQuery = useAdminSpecializations();
  const deleteMutation = useDeleteSpecialization();
  const toast = useToast();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const all = specializationsQuery.data ?? [];
    const term = search.trim().toLowerCase();
    if (!term) return all;
    return all.filter(
      (item) =>
        item.name.toLowerCase().includes(term) ||
        (item.description ?? "").toLowerCase().includes(term),
    );
  }, [search, specializationsQuery.data]);

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Directory taxonomy"
        title="Specializations"
        description="The categories that power doctor profiles and the public directory."
        actions={<SpecializationDialog />}
      />

      <TableCard>
        <TableToolbar>
          <ToolbarGroup>
            <SearchField
              value={search}
              onChange={setSearch}
              placeholder="Search specializations"
            />
          </ToolbarGroup>
          <ToolbarGroup>
            <ResetFilters
              visible={search.length > 0}
              onClick={() => setSearch("")}
            />
          </ToolbarGroup>
        </TableToolbar>

        <AdminTable>
          <AdminTHead>
            <AdminTR className="border-0 hover:bg-transparent">
              <AdminTH>Specialization</AdminTH>
              <AdminTH className="text-right">Actions</AdminTH>
            </AdminTR>
          </AdminTHead>
          {specializationsQuery.isPending ? (
            <TableSkeleton columns={2} />
          ) : specializationsQuery.isError ? (
            <TableError
              colSpan={2}
              onRetry={() => specializationsQuery.refetch()}
            />
          ) : filtered.length === 0 ? (
            <TableEmpty
              colSpan={2}
              icon={<Tag className="size-5" />}
              title={
                search
                  ? "No specializations match"
                  : "No specializations yet"
              }
              description={
                search
                  ? "Try a different search term or clear it to see them all."
                  : "Add your first category so doctors can choose where they practise."
              }
              action={!search ? <SpecializationDialog /> : undefined}
            />
          ) : (
            <AdminTBody>
              {filtered.map((specialization) => (
                <AdminTR key={specialization.id}>
                  <AdminTD>
                    <p className="text-[13px] font-medium">
                      {specialization.name}
                    </p>
                    <p className="mt-0.5 max-w-2xl text-[12px] text-muted-foreground">
                      {specialization.description || "No description added."}
                    </p>
                  </AdminTD>
                  <AdminTD>
                    <div className="flex items-center justify-end gap-1.5">
                      <SpecializationDialog specialization={specialization} />
                      <AlertDialog>
                        <AlertDialogTrigger
                          render={
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Delete ${specialization.name}`}
                              title="Delete specialization"
                              className="text-muted-foreground hover:text-destructive"
                            />
                          }
                        >
                          <Trash2 className="size-3.5" />
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>
                              Delete {specialization.name}?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              This cannot be undone. Specializations that still
                              have doctors cannot be deleted.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction
                              variant="destructive"
                              onClick={() =>
                                deleteMutation.mutate(specialization.id, {
                                  onSuccess: () =>
                                    toast.success(
                                      "Specialization deleted",
                                      specialization.name,
                                    ),
                                  onError: (error) =>
                                    toast.error(
                                      "Could not delete the specialization",
                                      error instanceof ApiError
                                        ? error.message
                                        : undefined,
                                    ),
                                })
                              }
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </AdminTD>
                </AdminTR>
              ))}
            </AdminTBody>
          )}
        </AdminTable>

        {filtered.length > 0 && (
          <div className="border-t border-border/70 px-5 py-3 text-[12px] text-muted-foreground">
            {filtered.length}{" "}
            {filtered.length === 1 ? "specialization" : "specializations"}
            {search && ` matching “${search}”`}
          </div>
        )}
      </TableCard>
    </div>
  );
}
