"use client";

import { useEffect, useState } from "react";
import { Users } from "lucide-react";
import { ManageUserDialog } from "@/components/admin/manage-user-dialog";
import {
  AdminTBody,
  AdminTD,
  AdminTH,
  AdminTHead,
  AdminTR,
  AdminTable,
  FilterSelect,
  ResetFilters,
  SearchField,
  SegmentedFilter,
  TableCard,
  TableEmpty,
  TableError,
  TableFooter,
  TableSkeleton,
  TableToolbar,
  ToolbarGroup,
} from "@/components/admin/data-table";
import { IdentityCell } from "@/components/admin/identity-cell";
import { AdminPageHeader } from "@/components/admin/page-header";
import { ActivePill, RolePill } from "@/components/admin/status-pill";
import { useAdminUsers } from "@/hooks/use-admin";
import { formatDateShort } from "@/lib/format";

const ROLE_OPTIONS = [
  { value: "ALL", label: "All roles" },
  { value: "PATIENT", label: "Patients" },
  { value: "DOCTOR", label: "Doctors" },
  { value: "ADMIN", label: "Admins" },
];

type StatusFilter = "ALL" | "active" | "inactive";

export default function AdminUsersPage() {
  const [role, setRole] = useState("ALL");
  const [status, setStatus] = useState<StatusFilter>("ALL");
  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  useEffect(() => {
    const timeout = setTimeout(() => setSearch(searchInput.trim()), 300);
    return () => clearTimeout(timeout);
  }, [searchInput]);

  const usersQuery = useAdminUsers({
    q: search || undefined,
    role: role === "ALL" ? undefined : role,
    is_active: status === "ALL" ? undefined : status === "active",
    page,
    limit,
  });

  const users = usersQuery.data?.items ?? [];
  const meta = usersQuery.data?.meta;
  const filtersActive = role !== "ALL" || status !== "ALL" || search.length > 0;

  const resetFilters = () => {
    setRole("ALL");
    setStatus("ALL");
    setSearchInput("");
    setSearch("");
    setPage(1);
  };

  return (
    <div className="space-y-5">
      <AdminPageHeader
        eyebrow="Access control"
        title="Users"
        description="Every account on the platform, with roles and sign-in access you can change instantly."
      />

      <TableCard>
        <TableToolbar>
          <ToolbarGroup>
            <SearchField
              value={searchInput}
              onChange={(value) => {
                setSearchInput(value);
                setPage(1);
              }}
              placeholder="Search name, email or phone"
            />
            <SegmentedFilter
              value={status}
              onChange={(value) => {
                setStatus(value);
                setPage(1);
              }}
              options={[
                { value: "ALL", label: "All" },
                { value: "active", label: "Active" },
                { value: "inactive", label: "Inactive" },
              ]}
            />
          </ToolbarGroup>
          <ToolbarGroup>
            <FilterSelect
              value={role}
              onChange={(value) => {
                setRole(value);
                setPage(1);
              }}
              items={ROLE_OPTIONS}
            />
            <ResetFilters visible={filtersActive} onClick={resetFilters} />
          </ToolbarGroup>
        </TableToolbar>

        <AdminTable>
          <AdminTHead>
            <AdminTR className="border-0 hover:bg-transparent">
              <AdminTH>User</AdminTH>
              <AdminTH>Role</AdminTH>
              <AdminTH>Status</AdminTH>
              <AdminTH className="hidden md:table-cell">Joined</AdminTH>
              <AdminTH className="text-right">Actions</AdminTH>
            </AdminTR>
          </AdminTHead>
          {usersQuery.isPending ? (
            <TableSkeleton columns={5} />
          ) : usersQuery.isError ? (
            <TableError colSpan={5} onRetry={() => usersQuery.refetch()} />
          ) : users.length === 0 ? (
            <TableEmpty
              colSpan={5}
              icon={<Users className="size-5" />}
              title="No users found"
              description="No account matches this search and filter combination. Try widening your filters."
            />
          ) : (
            <AdminTBody>
              {users.map((user) => (
                <AdminTR key={user.id}>
                  <AdminTD>
                    <IdentityCell
                      name={user.name}
                      email={user.email}
                      src={user.avatar_url}
                      meta={user.phone}
                    />
                  </AdminTD>
                  <AdminTD>
                    <RolePill role={user.role} />
                    {user.doctor_profile && (
                      <p className="mt-1 text-[12px] text-muted-foreground">
                        {user.doctor_profile.specialization.name}
                      </p>
                    )}
                  </AdminTD>
                  <AdminTD>
                    <ActivePill active={user.is_active} />
                  </AdminTD>
                  <AdminTD className="hidden text-muted-foreground md:table-cell">
                    {formatDateShort(user.created_at)}
                  </AdminTD>
                  <AdminTD>
                    <div className="flex justify-end">
                      <ManageUserDialog user={user} />
                    </div>
                  </AdminTD>
                </AdminTR>
              ))}
            </AdminTBody>
          )}
        </AdminTable>

        {meta && meta.total > 0 && (
          <TableFooter
            page={meta.page}
            limit={meta.limit}
            total={meta.total}
            totalPages={meta.totalPages}
            itemLabel="user"
            onPageChange={setPage}
            onLimitChange={(next) => {
              setLimit(next);
              setPage(1);
            }}
          />
        )}
      </TableCard>
    </div>
  );
}
