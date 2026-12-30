import type { ReactNode } from "react";
import { Redirect } from "expo-router";
import { useAppSelector } from "../../store";
import { catalogRouteAccess } from "./account-access";

export function RequireCatalogSession({ children }: { children: ReactNode }) {
  const access = useAppSelector((state) => catalogRouteAccess(state.account));
  if (access === "allow") return children;
  if (access === "pending") return null;
  return <Redirect href={access} />;
}
