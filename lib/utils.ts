import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import {
  differenceInMinutes,
  format,
  formatDistance,
  formatISO,
  isAfter,
  isBefore,
  parse,
  parseISO,
  startOfToday,
  subDays,
  subHours,
} from "date-fns";
import { useWorkspaceStore } from "@/hooks/store/store";
import {
  DashboardPermissionsActions,
  DashboardPermissionsSubjects,
} from "@/context/OrgPermissionContext/types";
import { localStorageService } from "./localStorage";
import { fetchFollowersList } from "@/hooks/api";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const focusRing = [
  "outline outline-offset-2 outline-0 focus-visible:outline-2",
  "outline-primary dark:outline-primary",
];

export function getPercentageChange(current: number, previous: number): number {
  if (!previous) return 0;
  return ((current - previous) / previous) * 100;
}

export function getChartType(change: number): "up" | "down" | "neutral" {
  if (change > 0) return "up";
  if (change < 0) return "down";
  return "neutral";
}

export const generateFallback = (
  name: string,
  type: "initials" | "identicon" = "initials",
) => {
  const seed = encodeURIComponent(name || "User");

  if (type === "identicon") {
    return `https://api.dicebear.com/9.x/identicon/svg?seed=${seed}`;
  }

  return `https://api.dicebear.com/9.x/initials/svg?seed=${seed}&fontSize=32`;
};

export function slugify(text: string): string {
  return text
    .toString()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function capitalize(text: string): string {
  if (!text) return "";
  return text.charAt(0).toUpperCase() + text.slice(1).toLowerCase();
}

export function formatMoney(amount: number, locale: string = "en-US"): string {
  const currency =
    useWorkspaceStore.getState().getActiveWorkspace()?.currency?.trim() ||
    "INR";
  return new Intl.NumberFormat(locale, {
    style: "currency",
    currency,
  }).format(amount);
}

export function formatNumber(
  value: number,
  locale: string = "en-US",
  options: Intl.NumberFormatOptions = {},
): string {
  return new Intl.NumberFormat(locale, {
    maximumFractionDigits: 2,
    ...options,
  }).format(value);
}

export function truncate(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + "…";
}

export function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + " " + sizes[i];
}

export function secureId(length = 16): string {
  const array = new Uint8Array(length / 2);
  crypto.getRandomValues(array);
  return Array.from(array, (b) => b.toString(16).padStart(2, "0")).join("");
}

export function clamp(num: number, min: number, max: number): number {
  return Math.min(Math.max(num, min), max);
}

export function formatDate(
  dateString?: string | null,
  showYear = false,
  shortDate = false,
) {
  if (!dateString || typeof dateString !== "string") return "";

  const zeroDates = [
    "0001-01-01T00:00:00Z",
    "0001-01-01T00:00:00.000Z",
    "0001-01-01T00:00:00",
  ];

  if (zeroDates.includes(dateString)) {
    return "";
  }

  let d = dateString.endsWith("Z") ? dateString : dateString + "Z";

  if (/Z$/.test(d) && !/\.\d+Z$/.test(d)) {
    d = d.replace("Z", ".000Z");
  }

  d = d.replace(/\.(\d{1,2})Z$/, (_, ms) => `.${ms.padEnd(3, "0")}Z`);

  d = d.replace(/\.(\d{4,})Z$/, (_, ms) => `.${ms.substring(0, 3)}Z`);

  const parsed = parseISO(d);
  if (isNaN(parsed.getTime())) return "";

  return format(
    parsed,
    showYear
      ? "dd LLL yyyy 'at' hh:mm a"
      : shortDate
        ? "dd LLL yyyy"
        : "dd LLL 'at' hh:mm a",
  );
}

export function formatDateDistanceToNow(dateString: string) {
  return formatDistance(parseISO(dateString), new Date(), { addSuffix: true });
}

export const formatWeight = (weight: number, unit: string) => {
  return `${weight} ${unit}`;
};

export const formatDiscount = (discount: number) => {
  return discount > 0 ? `${discount}%` : "-";
};

export type OrderStatusCode =
  | "0" // Order Placed
  | "1" // In Packaging
  | "2" // Ready to Ship
  | "3" // Ready to Ship
  | "5" // In Transit
  | "7" // Refunded to Account
  | "8" // Return Initiated
  | "9" // Cancelled by Admin
  | "12" // Delivered
  | "51" // Returned to Warehouse
  | "52" // Received at Warehouse for Cancel
  | "53" // Ready for Refund
  | "81" // Return Request Raised by Customer
  | "82" // Return Request Rejected
  | "101" // Order Confirmed/Created
  | "107" // Refund Initiated
  | "108" // Cancelled
  | "109" // Cancelled by Customer
  | "110" // Cancel Approved by Admin
  | "pending" // Legacy status
  | "83"
  | "40";

export const orderStatusLabelMap: Record<OrderStatusCode, string> = {
  "0": "Order Placed",
  "1": "In Packaging",
  "2": "Ready to Ship",
  "3": "Ready to Ship",
  "5": "In Transit",
  "7": "Refunded to Account",
  "8": "Return Initiated",
  "9": "Cancelled by Admin",
  "12": "Delivered",
  "51": "Returned to Warehouse",
  "52": "Received at Warehouse for Cancel",
  "53": "Ready for Refund",
  "81": "Return Request Raised by Customer",
  "82": "Return Request Rejected",
  "83": "Return Request Approved",
  "101": "Order Confirmed/Created",
  "107": "Refund Initiated",
  "108": "Cancelled",
  "109": "Cancelled by Customer",
  "110": "Cancel Approved by Admin",
  "40": "Delivery Partner Assigned",
  pending: "Legacy Status",
};

export const orderStatusValues: OrderStatusCode[] = [
  "0",
  "1",
  "2",
  "3",
  "5",
  "7",
  "8",
  "9",
  "12",
  "51",
  "52",
  "53",
  "81",
  "82",
  "101",
  "107",
  "108",
  "109",
  "110",
  "83",
  "pending",
] as const;

export function getOrderStatusLabel(statusCode: OrderStatusCode): string {
  return orderStatusLabelMap[statusCode] ?? "Unknown Status";
}

export function getStatusKey(description: string): OrderStatusCode | null {
  const entry = Object.entries(orderStatusLabelMap).find(
    ([, value]) => value === description,
  );
  return entry ? (entry[0] as OrderStatusCode) : null;
}

const actionMeta: Record<
  DashboardPermissionsActions,
  { label: string; description: (subject: string) => string }
> = {
  read: {
    label: "View",
    description: (s) => `Can view and read data for ${s}`,
  },
  create: {
    label: "Create",
    description: (s) => `Can create new entries for ${s}`,
  },
  update: {
    label: "Edit",
    description: (s) => `Can modify existing data for ${s}`,
  },
  delete: {
    label: "Delete",
    description: (s) => `Can remove entries for ${s}`,
  },
  manage: {
    label: "Full Access",
    description: (s) => `Complete control over the resource for ${s}`,
  },
};

export const buildPermissionKey = (
  subject: DashboardPermissionsSubjects,
  action: DashboardPermissionsActions,
) => `${subject}.${action}`;

const ACTIONS = Object.values(DashboardPermissionsActions);
const SUBJECTS = Object.values(DashboardPermissionsSubjects);

export const buildPermissionGroups = () => {
  return SUBJECTS.filter((s) => s !== DashboardPermissionsSubjects.All).map(
    (subject) => {
      const subjectLabel = subject.toLowerCase();

      const children = [
        DashboardPermissionsActions.Read,
        DashboardPermissionsActions.Create,
        DashboardPermissionsActions.Update,
        DashboardPermissionsActions.Delete,
      ].map((action) => ({
        id: buildPermissionKey(subject, action),
        action,
        name: actionMeta[action].label,
        description: actionMeta[action].description(subjectLabel),
      }));

      return {
        subject,
        parent: {
          id: buildPermissionKey(subject, DashboardPermissionsActions.Manage),
          name: capitalize(subjectLabel),
          description: actionMeta.manage.description(subjectLabel),
        },
        children,
      };
    },
  );
};

export const generateAllPermissions = (activePermissions: string[]) => {
  const groups = buildPermissionGroups();
  const isStar = activePermissions.includes("*");

  return groups.map((g) => {
    const childIds = g.children.map((c) => c.id);

    const hasManage = isStar || activePermissions.includes(g.parent.id);

    return {
      ...g,
      selectedParent: hasManage,
      selectedChildren: hasManage
        ? childIds
        : activePermissions.filter((p) => childIds.includes(p)),
    };
  });
};

export type BadgeVariant =
  | "info"
  | "error"
  | "status"
  | "default"
  | "destructive"
  | "outline"
  | "secondary"
  | "success"
  | "warning"
  | "lightWarning";

export const getRoleBadgeProps = (
  hierarchy: number,
): { varient: BadgeVariant; groupName: string } => {
  if (hierarchy <= 2) {
    return { varient: "info", groupName: "Executive Leadership" };
  } else if (hierarchy <= 4) {
    return { varient: "success" as const, groupName: "Senior Leadership" };
  } else if (hierarchy <= 6) {
    return { varient: "lightWarning" as const, groupName: "Management" };
  } else if (hierarchy <= 8) {
    return { varient: "warning" as const, groupName: "Team Leadership" };
  } else if (hierarchy <= 10) {
    return { varient: "error" as const, groupName: "Senior Staff" };
  } else if (hierarchy <= 12) {
    return { varient: "secondary" as const, groupName: "Team Members" };
  } else if (hierarchy <= 14) {
    return { varient: "outline" as const, groupName: "Junior Staff" };
  } else if (hierarchy <= 16) {
    return { varient: "status" as const, groupName: "Associates" };
  } else if (hierarchy <= 18) {
    return { varient: "destructive" as const, groupName: "Trainees" };
  } else {
    return { varient: "error" as const, groupName: "Other Roles" };
  }
};

export function isItMyCtx(id: string) {
  const autherId = localStorageService.getActiveUserId() ?? "";
  return autherId === id;
}

export function isItMyCircleCtx(id: string) {
  const activeCircleId = localStorageService.getActiveWorkspaceId() ?? "";
  return activeCircleId === id;
}

export function generateUUID(): string {
  return "xxxxxxxxxxxxxx4x".replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === "x" ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}