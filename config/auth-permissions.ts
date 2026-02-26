import {
  AbilityBuilder,
  createMongoAbility,
  MongoAbility,
} from "@casl/ability";
import pm from "picomatch";

export type PermissionAction =
  | "create"
  | "read"
  | "update"
  | "delete"
  | "manage";

export type PermissionSubject =
  | "dashboard"
  | "product"
  | "blog"
  | "orders"
  | "refund"
  | "user"
  | "coupons"
  | "settings"
  | "all";

export type AppAbility = MongoAbility<[PermissionAction, PermissionSubject]>;

/**
 * Builds a CASL Ability from raw permission strings
 */
export function buildAbility(permissions: string[] = []): AppAbility {
  const { can, build } = new AbilityBuilder<AppAbility>(createMongoAbility);

  if (permissions.includes("*")) {
    can("manage", "all");
    return build();
  }

  permissions.forEach((perm) => {
    const [subject, action] = perm.split(".") as [
      PermissionSubject,
      PermissionAction,
    ];

    if (subject && action) {
      can(action, subject);
    }
  });

  return build();
}

/**
 * Matches permission using glob pattern
 */
export function matchesPermission(
  permission: string,
  pattern: string,
): boolean {
  return pm(pattern)(permission);
}
