import { CheckCircle2 } from 'lucide-react';
import { Button, Input, Modal } from '@/components/ui';
import { useForgotPasswordForm } from '../hooks/useForgotPasswordForm';

interface ForgotPasswordModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ForgotPasswordModal({ isOpen, onClose }: ForgotPasswordModalProps) {
  const {
    form: {
      register,
      formState: { errors, isSubmitting, isValid },
    },
    successMessage,
    serverError,
    onSubmit,
    resetAll
  } = useForgotPasswordForm();

  const handleClose = () => {
    resetAll();
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={handleClose}
      title="Recuperar contraseña"
      description={
        successMessage
          ? undefined
          : "Ingresa tu correo y te enviaremos un enlace para restablecerla."
      }
    >
      {successMessage ? (
        <div
          data-testid="forgot-password-success-message"
          className="space-y-4 py-2 text-center"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <CheckCircle2 className="h-6 w-6" />
          </div>
          <p className="text-sm leading-relaxed text-foreground">
            {successMessage}
          </p>
          <Button
            data-testid="forgot-password-back-button"
            type="button"
            className="w-full"
            onClick={handleClose}
          >
            Volver a Iniciar Sesión
          </Button>
        </div>
      ) : (
        <form
          data-testid="forgot-password-form"
          onSubmit={onSubmit}
          className="flex flex-col gap-4"
          noValidate
        >
          {serverError && (
            <div
              data-testid="forgot-password-error-message"
              role="alert"
              className="rounded-lg border border-destructive/30 bg-destructive/10 px-3.5 py-2.5 text-xs font-medium text-destructive"
            >
              {serverError}
            </div>
          )}

          <Input
            data-testid="forgot-password-email-input"
            label="Correo electrónico"
            type="email"
            autoComplete="email"
            placeholder="tu@correo.com"
            error={errors.email?.message}
            {...register("email")}
          />

          <div className="flex justify-end gap-2 pt-1">
            <Button
              data-testid="forgot-password-cancel-button"
              type="button"
              variant="ghost"
              onClick={handleClose}
            >
              Cancelar
            </Button>
            <Button
              data-testid="forgot-password-submit-button"
              type="submit"
              disabled={!isValid}
              isLoading={isSubmitting}
            >
              Enviar enlace
            </Button>
          </div>
        </form>
      )}
    </Modal>
  );
}
