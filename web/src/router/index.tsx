import { Suspense } from "react";
import { createBrowserRouter, Navigate, Outlet } from "react-router-dom";
import {
  ProtectedRoute,
  PublicOnlyRoute,
} from "@/features/auth/components/RouteGuards";
import { ROUTES } from "./paths";
import { MainLayout } from "@/components/layout/MainLayout";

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

const loadResetPasswordPage = async () => {
  const { ResetPasswordPage } =
    await import("@/features/auth/pages/ResetPasswordPage");
  return { Component: ResetPasswordPage };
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

const loadPetsPage = async () => {
  const { PetsPage } = await import("@/features/pets/pages/PetsPage");
  return { Component: PetsPage };
};

const loadPetDetailPage = async () => {
  const { PetDetailPage } = await import("@/features/pets/pages/PetDetailPage");
  return { Component: PetDetailPage };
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
        path: ROUTES.resetPassword,
        lazy: loadResetPasswordPage,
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
            element: <MainLayout />,
            children: [
              {
                path: ROUTES.dashboard,
                lazy: loadDashboardPlaceholder,
              },
              {
                path: ROUTES.pets,
                lazy: loadPetsPage,
              },
              {
                path: ROUTES.petDetail,
                lazy: loadPetDetailPage,
              },
              {
                path: ROUTES.petDetail,
                element: (
                  <div className="rounded-2xl border border-dashed border-border bg-card p-8 text-center text-muted-foreground">
                    Detalle de Mascota (en construcción - FE-03.4)
                  </div>
                ),
              },
              {
                path: ROUTES.calendar,
                element: (
                  <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
                    Módulo de Calendario (en construcción)
                  </div>
                ),
              },
              {
                path: ROUTES.professionals,
                lazy: loadProfessionalsPage,
              },
            ],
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