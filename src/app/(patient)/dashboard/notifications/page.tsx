"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Bell, BellRing, CheckCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  useMarkAllNotificationsRead,
  useMarkNotificationRead,
  useNotifications,
} from "@/hooks/use-patient";
import type { AppNotification } from "@/lib/api";
import { formatRelativeTime } from "@/lib/format";
import { cn } from "@/lib/utils";

type TabValue = "all" | "unread";

function NotificationRow({ notification }: { notification: AppNotification }) {
  const markRead = useMarkNotificationRead();
  const content = (
    <>
      <span
        className={cn(
          "mt-1.5 size-2.5 shrink-0 rounded-full",
          notification.is_read ? "bg-border" : "bg-primary",
        )}
      />
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-baseline justify-between gap-2">
          <span
            className={cn(
              "text-sm",
              notification.is_read ? "font-medium" : "font-semibold",
            )}
          >
            {notification.title}
          </span>
          <span className="text-xs text-muted-foreground">
            {formatRelativeTime(notification.created_at)}
          </span>
        </span>
        <span className="mt-0.5 block text-sm text-muted-foreground">
          {notification.message}
        </span>
      </span>
    </>
  );

  const className = cn(
    "flex w-full gap-3 px-4 py-4 text-left transition-colors hover:bg-muted/50 sm:px-5",
    !notification.is_read && "bg-blue-50/40",
  );

  function handleClick() {
    if (!notification.is_read) markRead.mutate(notification.id);
  }

  if (notification.appointment_id) {
    return (
      <Link
        href={`/dashboard/appointments/${notification.appointment_id}`}
        onClick={handleClick}
        className={className}
      >
        {content}
      </Link>
    );
  }

  return (
    <button type="button" onClick={handleClick} className={className}>
      {content}
    </button>
  );
}

export default function NotificationsPage() {
  const [tab, setTab] = useState<TabValue>("all");
  const query = useNotifications();
  const markAll = useMarkAllNotificationsRead();

  const notifications = useMemo(
    () => query.data ?? [],
    [query.data],
  );
  const unread = notifications.filter((item) => !item.is_read);
  const visible = tab === "unread" ? unread : notifications;

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-medium text-primary">Updates</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">
            Notifications
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Status changes and reminders for your appointments.
          </p>
        </div>
        <Button
          variant="outline"
          onClick={() => markAll.mutate()}
          disabled={markAll.isPending || unread.length === 0}
        >
          {markAll.isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : (
            <CheckCheck className="size-4" />
          )}
          Mark all read
        </Button>
      </div>

      <Tabs value={tab} onValueChange={(value) => setTab(value as TabValue)}>
        <TabsList>
          <TabsTrigger value="all">
            All
            {notifications.length > 0 && (
              <span className="text-xs text-muted-foreground">
                {notifications.length}
              </span>
            )}
          </TabsTrigger>
          <TabsTrigger value="unread">
            Unread
            {unread.length > 0 && (
              <span className="rounded-full bg-blue-100 px-1.5 text-[10px] font-semibold text-blue-700">
                {unread.length}
              </span>
            )}
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {query.isError ? (
        <div className="rounded-2xl bg-destructive/10 px-5 py-8 text-center">
          <p className="font-medium text-destructive">
            Could not load notifications
          </p>
          <Button
            variant="outline"
            className="mt-4"
            onClick={() => query.refetch()}
          >
            Try again
          </Button>
        </div>
      ) : query.isPending ? (
        <div className="space-y-2">
          <Skeleton className="h-20 rounded-xl" />
          <Skeleton className="h-20 rounded-xl" />
          <Skeleton className="h-20 rounded-xl" />
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-2xl bg-card px-6 py-14 text-center ring-1 ring-foreground/8">
          <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
            {tab === "unread" ? (
              <CheckCheck className="size-6" />
            ) : (
              <Bell className="size-6" />
            )}
          </span>
          <h2 className="mt-4 font-semibold">
            {tab === "unread" ? "You are all caught up" : "No notifications yet"}
          </h2>
          <p className="mx-auto mt-1 max-w-sm text-sm text-muted-foreground">
            {tab === "unread"
              ? "Every notification has been read."
              : "Booking confirmations and reminders will appear here."}
          </p>
        </div>
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-2xl bg-card ring-1 ring-foreground/8">
          {visible.map((notification) => (
            <NotificationRow
              key={notification.id}
              notification={notification}
            />
          ))}
        </div>
      )}

      {unread.length > 0 && tab === "all" && (
        <p className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <BellRing className="size-3.5 text-primary" />
          {unread.length} unread notification{unread.length === 1 ? "" : "s"}
        </p>
      )}
    </div>
  );
}
