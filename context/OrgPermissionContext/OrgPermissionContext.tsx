"use client";
import { fetchUserPermissions, userPermissionsQueryKeys } from "@/hooks/api";
import { buildMongoQueryMatcher, createMongoAbility } from "@casl/ability";
import { useSuspenseQuery } from "@tanstack/react-query";
import picomatch from "picomatch";
import {
  FieldCondition,
  type FieldInstruction,
  type JsInterpreter,
} from "@ucast/mongo2js";
import {
  DashboardPermissionsActions,
  DashboardPermissionsSubjects,
} from "./types";
import { localStorageService } from "@/lib/localStorage";

const $glob: FieldInstruction<string> = {
  type: "field",
  validate(instruction, value) {
    if (typeof value !== "string") {
      throw new Error(`"${instruction.name}" expects value to be a string`);
    }
  },
};

const glob: JsInterpreter<FieldCondition<string>> = (node, object, context) => {
  const secretPath = context.get(object, node.field);
  const permissionSecretGlobPath = node.value;
  if (!secretPath) return false;
  return picomatch.isMatch(secretPath, permissionSecretGlobPath, {
    strictSlashes: false,
  });
};

export const conditionsMatcher = buildMongoQueryMatcher({ $glob }, { glob });

export const useOrgPermissions = () => {
  const ActiveWorkSpaceId = localStorageService.getActiveWorkspaceId();
  const UserId = localStorageService.getActiveUserId();

  const { data } = useSuspenseQuery({
    queryKey: userPermissionsQueryKeys.byUserAndCircle({
      circleId: ActiveWorkSpaceId,
      userId: UserId ?? "",
    }),
    queryFn: () =>
      fetchUserPermissions({
        circleId: ActiveWorkSpaceId ?? "",
        userId: UserId ?? "",
      }),
    select: (res) => {
      const permissions = res.permissions;

      if (
        permissions.length === 0 ||
        res.role_name.toLowerCase() === "no-access"
      ) {
        return createMongoAbility([]);
      }

      if (permissions.includes("*")) {
        return createMongoAbility([
          {
            action: DashboardPermissionsActions.Manage,
            subject: DashboardPermissionsSubjects.All,
          },
        ]);
      }

      if (
        permissions.length === 0 ||
        res.role_name.toLowerCase() === "no-access"
      ) {
        throw new Error(
          "Permission_Denied: User has no access to this workspace",
        );
      }

      const rules = permissions
        .map((permission: string) => {
          const [subject, action] = permission.split(".");

          const validAction = Object.values(
            DashboardPermissionsActions,
          ).includes(action as DashboardPermissionsActions);
          const validSubject = Object.values(
            DashboardPermissionsSubjects,
          ).includes(subject as DashboardPermissionsSubjects);

          if (!validAction || !validSubject) {
            console.warn(`Invalid permission: ${permission}`);
            return null;
          }

          return {
            action: action as DashboardPermissionsActions,
            subject: subject as DashboardPermissionsSubjects,
          };
        })
        .filter(
          (
            rule,
          ): rule is {
            action: DashboardPermissionsActions;
            subject: DashboardPermissionsSubjects;
          } => rule !== null,
        );

      return createMongoAbility(rules, { conditionsMatcher });
    },
    staleTime: Infinity,
  });

  return { permissions: data };
};
