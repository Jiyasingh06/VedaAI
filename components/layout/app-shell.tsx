"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ChevronLeft,
  ChevronRight,
  HelpCircle,
  Sparkles,
  Bell,
  ChevronDown,
  PanelLeftClose,
  X,
  LogOut,
  Settings,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils/cn";
import { useShell } from "@/lib/context/shell-context";
import { useUser } from "@/lib/context/user-context";
import { isNavActive, navItems } from "@/lib/navigation/routes";
import {
  Dropdown,
  DropdownItem,
  DropdownLink,
  DropdownLabel,
} from "@/components/ui/dropdown";
import { HelpDialog } from "@/components/layout/help-dialog";

const NOTIFICATIONS = [
  {
    id: "1",
    title: "Answer mapping complete",
    body: "Class VIII Science exam is ready for review.",
    time: "2m ago",
    unread: true,
    href: "/exams/review",
  },
  {
    id: "2",
    title: "New assignment draft",
    body: "Photosynthesis worksheet saved to library.",
    time: "1h ago",
    unread: true,
    href: "/assignments",
  },
  {
    id: "3",
    title: "System update",
    body: "Gemini grading insights are now enabled.",
    time: "Yesterday",
    unread: false,
    href: "/toolkit",
  },
];

function SidebarNav({
  collapsed,
  onNavigate,
}: {
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();

  if (collapsed) {
    return (
      <nav className="flex flex-1 flex-col items-center gap-3">
        <Link
          href="/toolkit"
          onClick={onNavigate}
          title="AI Teacher's Toolkit"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-coral text-white transition-transform hover:scale-105"
        >
          <Sparkles className="h-4 w-4" />
        </Link>
        {navItems.map((item) => {
          const active = isNavActive(pathname, item.href);
          return (
            <Link
              key={item.label}
              href={item.href}
              title={item.label}
              onClick={onNavigate}
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-xl text-white/70 transition-colors hover:bg-white/10 hover:text-white",
                active && "bg-white/10 text-white",
              )}
            >
              <item.icon className="h-5 w-5" />
            </Link>
          );
        })}
      </nav>
    );
  }

  return (
    <>
      <Link
        href="/toolkit"
        onClick={onNavigate}
        className="mb-6 flex items-center justify-center gap-2 rounded-full border border-coral/30 bg-charcoal px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-charcoal/90"
      >
        <Sparkles className="h-4 w-4 text-coral" />
        AI Teacher&apos;s Toolkit
      </Link>

      <nav className="flex flex-1 flex-col gap-1">
        {navItems.map((item) => {
          const active = isNavActive(pathname, item.href);
          return (
            <Link
              key={item.label}
              href={item.href}
              onClick={onNavigate}
              className={cn(
                "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-charcoal",
                active && "bg-muted text-charcoal",
              )}
            >
              <item.icon className="h-5 w-5" />
              {item.label}
            </Link>
          );
        })}
      </nav>
    </>
  );
}

interface SidebarProps {
  className?: string;
  onNavigate?: () => void;
}

export function Sidebar({ className, onNavigate }: SidebarProps) {
  const { sidebarCollapsed, toggleSidebar } = useShell();
  const { user } = useUser();

  if (sidebarCollapsed) {
    return (
      <aside
        className={cn(
          "hidden lg:flex w-[72px] flex-col items-center bg-charcoal py-4 text-white shrink-0 rounded-2xl",
          className,
        )}
      >
        <Link
          href="/home"
          onClick={onNavigate}
          className="mb-6 flex h-10 w-10 items-center justify-center rounded-lg bg-white/10 transition-colors hover:bg-white/20"
          title="VedaAI Home"
        >
          <span className="text-lg font-bold">V</span>
        </Link>
        <SidebarNav collapsed onNavigate={onNavigate} />
        <button
          type="button"
          onClick={toggleSidebar}
          title="Expand sidebar"
          className="mt-auto flex h-8 w-8 items-center justify-center rounded-lg text-white/60 transition-colors hover:bg-white/10"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </aside>
    );
  }

  return (
    <aside
      className={cn(
        "hidden lg:flex w-[260px] flex-col rounded-2xl border border-border bg-white p-4 shrink-0",
        className,
      )}
    >
      <div className="mb-6 flex items-center justify-between px-2">
        <Link
          href="/home"
          onClick={onNavigate}
          className="flex items-center gap-2 rounded-lg transition-opacity hover:opacity-80"
        >
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-charcoal text-white">
            <span className="text-sm font-bold">V</span>
          </div>
          <span className="text-lg font-semibold text-charcoal">VedaAI</span>
        </Link>
        <button
          type="button"
          onClick={toggleSidebar}
          title="Collapse sidebar"
          className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted"
        >
          <PanelLeftClose className="h-4 w-4" />
        </button>
      </div>

      <SidebarNav collapsed={false} onNavigate={onNavigate} />

      <Link
        href="/profile"
        onClick={onNavigate}
        className="mt-6 flex items-center gap-3 rounded-xl border border-border p-3 transition-colors hover:border-coral/30 hover:bg-muted/30"
      >
        <div className="flex h-10 w-10 items-center justify-center rounded-full bg-green-50 text-xs font-bold text-green-700">
          DPS
        </div>
        <div className="min-w-0">
          <p className="truncate text-xs font-medium text-charcoal">
            {user.school},
          </p>
          <p className="truncate text-xs text-muted-foreground">
            {user.schoolLocation}
          </p>
        </div>
      </Link>
    </aside>
  );
}

function MobileNavDrawer({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) return;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-[90] lg:hidden">
      <button
        type="button"
        className="absolute inset-0 bg-charcoal/40"
        onClick={onClose}
        aria-label="Close menu"
      />
      <aside className="absolute left-0 top-0 flex h-full w-[280px] flex-col bg-white p-4 shadow-xl">
        <div className="mb-4 flex items-center justify-between">
          <Link
            href="/home"
            onClick={onClose}
            className="flex items-center gap-2"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-charcoal text-white">
              <span className="text-sm font-bold">V</span>
            </div>
            <span className="text-lg font-semibold text-charcoal">VedaAI</span>
          </Link>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <SidebarNav collapsed={false} onNavigate={onClose} />
        <Link
          href="/profile"
          onClick={onClose}
          className="mt-4 rounded-xl border border-border p-3 text-sm font-medium text-charcoal hover:bg-muted"
        >
          View profile
        </Link>
      </aside>
    </div>
  );
}

function NotificationList({
  notifications,
  onMarkAllRead,
  onMarkRead,
}: {
  notifications: typeof NOTIFICATIONS;
  onMarkAllRead: () => void;
  onMarkRead: (id: string) => void;
}) {
  return (
    <>
      <DropdownLabel>Notifications</DropdownLabel>
      {notifications.map((n) => (
        <Link
          key={n.id}
          href={n.href}
          onClick={() => onMarkRead(n.id)}
          className={cn(
            "block border-b border-border px-4 py-3 last:border-0 hover:bg-muted",
            n.unread && "bg-coral/5",
          )}
        >
          <p className="text-sm font-medium text-charcoal">{n.title}</p>
          <p className="mt-0.5 text-xs text-muted-foreground">{n.body}</p>
          <p className="mt-1 text-[10px] text-muted-foreground">{n.time}</p>
        </Link>
      ))}
      <DropdownItem onClick={onMarkAllRead}>Mark all as read</DropdownItem>
    </>
  );
}

interface HeaderProps {
  title?: string;
  showBack?: boolean;
  backHref?: string;
  mobile?: boolean;
  className?: string;
}

export function AppHeader({
  title = "Exams",
  showBack = true,
  backHref = "/home",
  mobile = false,
  className,
}: HeaderProps) {
  const pathname = usePathname();
  const { setMobileNavOpen } = useShell();
  const { user, signOut } = useUser();
  const [helpOpen, setHelpOpen] = useState(false);
  const [notifications, setNotifications] = useState(NOTIFICATIONS);

  const unreadCount = notifications.filter((n) => n.unread).length;

  const markAllRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, unread: false })));
  };

  const markRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, unread: false } : n)),
    );
  };

  const headerActions = (
    <>
      <button
        type="button"
        title="Help"
        onClick={() => setHelpOpen(true)}
        className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted"
      >
        <HelpCircle className="h-5 w-5" />
      </button>

      <Dropdown
        align="right"
        trigger={
          <button
            type="button"
            title="Notifications"
            className="relative flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted"
          >
            <Bell className="h-5 w-5" />
            {unreadCount > 0 && (
              <span className="absolute right-2 top-2 flex h-2 w-2 rounded-full bg-coral" />
            )}
          </button>
        }
      >
        <NotificationList
          notifications={notifications}
          onMarkAllRead={markAllRead}
          onMarkRead={markRead}
        />
      </Dropdown>

      <Link
        href="/toolkit"
        title="AI Teacher's Toolkit"
        className="flex h-9 w-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted"
      >
        <Sparkles className="h-5 w-5" />
      </Link>

      <Dropdown
        align="right"
        trigger={
          <button
            type="button"
            className="flex items-center gap-2 rounded-xl border border-border bg-white px-3 py-1.5 transition-colors hover:bg-muted/50"
          >
            <div className="h-8 w-8 rounded-lg bg-gradient-to-br from-orange-200 to-rose-300" />
            <span className="hidden text-sm font-medium text-charcoal sm:inline">
              {user.name}
            </span>
            <ChevronDown className="h-4 w-4 text-muted-foreground" />
          </button>
        }
      >
        <DropdownLabel>Account</DropdownLabel>
        <DropdownLink href="/profile">
          <User className="h-4 w-4 text-muted-foreground" />
          Profile
        </DropdownLink>
        <DropdownLink href="/settings">
          <Settings className="h-4 w-4 text-muted-foreground" />
          Settings
        </DropdownLink>
        <DropdownItem onClick={signOut}>
          <LogOut className="h-4 w-4 text-muted-foreground" />
          Sign out
        </DropdownItem>
      </Dropdown>
    </>
  );

  if (mobile) {
    return (
      <>
        <header
          className={cn(
            "flex items-center justify-between border-b border-border bg-white px-4 py-3",
            className,
          )}
        >
          <div className="flex items-center gap-3">
            {showBack && (
              <Link href={backHref} className="text-charcoal">
                <ChevronLeft className="h-5 w-5" />
              </Link>
            )}
            <Link href="/home" className="text-base font-semibold text-charcoal">
              VedaAI
            </Link>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              title="Help"
              onClick={() => setHelpOpen(true)}
              className="rounded-lg p-2 text-charcoal hover:bg-muted"
            >
              <HelpCircle className="h-5 w-5" />
            </button>
            <Dropdown
              align="right"
              trigger={
                <button
                  type="button"
                  title="Notifications"
                  className="relative rounded-lg p-2 text-charcoal hover:bg-muted"
                >
                  <Bell className="h-5 w-5" />
                  {unreadCount > 0 && (
                    <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-coral" />
                  )}
                </button>
              }
            >
              <NotificationList
                notifications={notifications}
                onMarkAllRead={markAllRead}
                onMarkRead={markRead}
              />
            </Dropdown>
            <Link
              href="/profile"
              title="Profile"
              className="rounded-lg p-2 hover:bg-muted"
            >
              <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-orange-200 to-rose-300" />
            </Link>
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              className="rounded-lg p-2 text-charcoal hover:bg-muted"
              aria-label="Open menu"
            >
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path
                  d="M3 5h14M3 10h14M3 15h14"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </header>
        <HelpDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
      </>
    );
  }

  const resolvedBackHref =
    pathname.startsWith("/exams") && pathname !== "/exams/upload"
      ? "/exams/upload"
      : backHref;

  return (
    <>
      <header
        className={cn("mb-6 flex items-center justify-between", className)}
      >
        <div className="flex items-center gap-3">
          {showBack && (
            <Link
              href={resolvedBackHref}
              title="Go back"
              className="flex h-9 w-9 items-center justify-center rounded-lg text-charcoal transition-colors hover:bg-muted"
            >
              <ChevronLeft className="h-5 w-5" />
            </Link>
          )}
          <h1 className="text-lg font-semibold text-charcoal">{title}</h1>
        </div>
        <div className="flex items-center gap-3">{headerActions}</div>
      </header>
      <HelpDialog open={helpOpen} onClose={() => setHelpOpen(false)} />
    </>
  );
}

export function AppShell({
  children,
  headerTitle,
  showBack = true,
  backHref,
}: {
  children: React.ReactNode;
  headerTitle?: string;
  showBack?: boolean;
  backHref?: string;
}) {
  const { mobileNavOpen, setMobileNavOpen } = useShell();

  return (
    <div className="min-h-screen bg-surface">
      <AppHeader
        title={headerTitle}
        mobile
        showBack={showBack}
        backHref={backHref}
        className="lg:hidden"
      />
      <MobileNavDrawer
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
      />
      <div className="mx-auto flex min-h-screen max-w-[1600px] gap-4 p-3 lg:p-4">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <AppHeader
            title={headerTitle}
            showBack={showBack}
            backHref={backHref}
            className="hidden lg:flex"
          />
          <main className="flex-1">{children}</main>
        </div>
      </div>
    </div>
  );
}
