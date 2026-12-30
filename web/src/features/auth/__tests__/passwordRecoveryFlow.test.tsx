import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { LoginPage } from "../pages/LoginPage";
import { ResetPasswordPage } from "../pages/ResetPasswordPage";
import { authService } from "../services/authService";

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

function renderResetPassword(initialEntry: string) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/reset-password" element={<ResetPasswordPage />} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

function renderLogin() {
  return render(
    <MemoryRouter initialEntries={["/login"]}>
      <Routes>
        <Route
          path="/login"
          element={<LoginPage />}
        />
        <Route
          path="/dashboard"
          element={<div data-testid="dashboard-page">Dashboard</div>}
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe("flujo completo de recuperación de contraseña", () => {
  it("recupera, restablece, inicia sesión y rechaza reutilización o expiración", async () => {
    const user = userEvent.setup();
    const email = "aracely@example.com";
    const newPassword = "NuevaClave123";

    renderLogin();

    await user.click(screen.getByTestId("forgot-password-trigger"));
    await user.type(
      screen.getByTestId("forgot-password-email-input"),
      email,
    );

    const requestSpy = vi.spyOn(authService, "requestPasswordReset");
    await user.click(screen.getByTestId("forgot-password-submit-button"));

    expect(requestSpy).toHaveBeenCalledWith(email);
    expect(await screen.findByTestId("forgot-password-success")).toHaveTextContent(
      "Si el correo está registrado",
    );

    cleanup();

    renderResetPassword("/reset-password");
    expect(
      await screen.findByTestId("reset-password-missing-token"),
    ).toBeInTheDocument();

    cleanup();

    renderResetPassword("/reset-password?token=valid-token-123");
    const newPasswordInput = screen.getByTestId("reset-password-new-input");
    const confirmPasswordInput = screen.getByTestId(
      "reset-password-confirm-input",
    );

    await user.type(newPasswordInput, "weak");
    await user.type(confirmPasswordInput, "different");

    expect(
      await screen.findByTestId("reset-password-confirm-input-error"),
    ).toHaveTextContent("Las contraseñas no coinciden");

    await user.clear(newPasswordInput);
    await user.clear(confirmPasswordInput);
    await user.type(newPasswordInput, newPassword);
    await user.type(confirmPasswordInput, newPassword);

    const resetSpy = vi.spyOn(authService, "resetPassword");
    await user.click(screen.getByTestId("reset-password-submit-button"));

    expect(resetSpy).toHaveBeenCalledWith("valid-token-123", newPassword);
    expect(
      await screen.findByTestId("reset-password-success"),
    ).toBeInTheDocument();

    const loginLink = screen.getByTestId("reset-password-login-link");
    expect(loginLink).toHaveAttribute("href", "/login");

    cleanup();

    renderLogin();
    await user.type(screen.getByTestId("login-email-input"), email);
    await user.type(screen.getByTestId("login-password-input"), newPassword);
    await user.click(screen.getByTestId("login-submit-button"));

    expect(await screen.findByTestId("dashboard-page")).toBeInTheDocument();

    cleanup();

    renderResetPassword("/reset-password?token=valid-token-123");
    await user.type(screen.getByTestId("reset-password-new-input"), newPassword);
    await user.type(
      screen.getByTestId("reset-password-confirm-input"),
      newPassword,
    );
    await user.click(screen.getByTestId("reset-password-submit-button"));

    expect(
      await screen.findByTestId("reset-password-error"),
    ).toHaveTextContent("inválido");

    cleanup();

    renderResetPassword("/reset-password?token=expired");
    await user.type(screen.getByTestId("reset-password-new-input"), newPassword);
    await user.type(
      screen.getByTestId("reset-password-confirm-input"),
      newPassword,
    );
    await user.click(screen.getByTestId("reset-password-submit-button"));

    await waitFor(() => {
      expect(screen.getByTestId("reset-password-error")).toHaveTextContent(
        "inválido",
      );
    });
  });
});
