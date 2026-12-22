import { Suspense } from "react";
import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";
import {
  ProtectedRoute,
  PublicOnlyRoute,
} from "@/features/auth/components/RouteGuards";
import { ROUTES } from "./paths";

const loadLandingPage = async () => {
  const { LandingPage } = await import("@/features/landing/LandingPage");
  return { Component: LandingPage };
};

const loadLoginPage = async () => {
  const { LoginPage } = await import("@/features/auth/pages/LoginPage");
  return { Component: LoginPage };
};

const loadRegisterPage = async () => {
  const { RegisterPage } = await import("@/features/auth/pages/RegisterPage");
  return { Component: RegisterPage };
};

const loadDashboardPlaceholder = async () => {
  const { DashboardPlaceholder } =
    await import("@/features/dashboard/pages/DashboardPlaceholder");
  return { Component: DashboardPlaceholder };
};

const loadProfessionalsPage = async () => {
  const { ProfessionalsPage } =
    await import("@/features/professionals/pages/ProfessionalsPage");
  return { Component: ProfessionalsPage };
};

export const router = createBrowserRouter([
  {
    element: (
      <Suspense fallback={<div className="min-h-dvh bg-background" />}>
        <Outlet />
      </Suspense>
    ),
    children: [
      {
        path: ROUTES.home,
        lazy: loadLandingPage,
      },
      {
        element: <PublicOnlyRoute />,
        children: [
          {
            path: ROUTES.login,
            lazy: loadLoginPage,
          },
          {
            path: ROUTES.register,
            lazy: loadRegisterPage,
          },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          {
            path: ROUTES.dashboard,
            lazy: loadDashboardPlaceholder,
          },
          {
            path: ROUTES.professionals,
            lazy: loadProfessionalsPage,
          },
        ],
      },
      {
        path: "*",
        element: <Navigate to={ROUTES.home} replace />,
      },
    ],
  },
]);
