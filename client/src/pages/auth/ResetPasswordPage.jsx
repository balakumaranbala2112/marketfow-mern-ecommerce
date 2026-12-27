import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { useForm } from "react-hook-form";
import {
  ArrowLeft,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  ShieldCheck,
} from "lucide-react";

import { useResetPassword } from "../../features/auth/hooks/useAuth.js";
import useAuthStore from "../../stores/authStore.js";
import useToastStore from "../../stores/toastStore.js";
import routePaths from "../../routes/routePaths.js";
import BrandMark from "../../components/common/BrandMark.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";

function ResetPasswordPage() {
  const { resetToken } = useParams();
  const navigate = useNavigate();

  const setAuth = useAuthStore((state) => state.setAuth);
  const addToast = useToastStore((state) => state.addToast);
  const resetMutation = useResetPassword();

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    defaultValues: {
      password: "",
      confirmPassword: "",
    },
  });

  const password = watch("password");

  function onSubmit(data) {
    if (!resetToken) {
      addToast({
        type: "error",
        message: "The password reset link is invalid",
      });
      return;
    }

    resetMutation.mutate(
      {
        resetToken,
        password: data.password,
        confirmPassword: data.confirmPassword,
      },
      {
        onSuccess: (response) => {
          const { user, accessToken } = response.data.data;
          setAuth({ user, accessToken });
          addToast({
            type: "success",
            message: "Password reset successfully",
          });
          navigate(routePaths.home, { replace: true });
        },
        onError: (error) => {
          addToast({
            type: "error",
            message: error.message,
          });
        },
      },
    );
  }

  return (
    <main className="flex min-h-screen flex-col bg-background text-text">
      <header className="border-b border-border bg-surface">
        <div className="mx-auto flex h-16 max-w-[1440px] items-center px-4 sm:px-6 lg:px-8">
          <BrandMark />
        </div>
      </header>

      <section className="mx-auto flex flex-1 w-full max-w-[1440px] items-center justify-center px-4 py-12 sm:px-6 lg:px-8">
        <div className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-xs sm:p-8">
          {!resetToken ? (
            <div className="text-center">
              <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-danger-tint text-danger">
                <KeyRound className="size-6" />
              </span>

              <h1 className="mt-4 text-xl font-semibold tracking-tight text-text">
                Invalid reset link
              </h1>

              <p className="mt-2 text-sm text-text-muted">
                This password-reset link is missing its security token.
              </p>

              <Button asChild className="mt-6 w-full">
                <Link to={routePaths.forgotPassword}>Request a new link</Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="border-b border-border pb-5">
                <span className="flex size-11 items-center justify-center rounded-lg bg-primary-tint text-primary">
                  <ShieldCheck className="size-5" />
                </span>

                <h1 className="mt-4 text-2xl font-semibold tracking-tight text-text">
                  Set a new password
                </h1>

                <p className="mt-1.5 text-sm text-text-muted">
                  Choose a strong password for your MarketFlow account.
                </p>
              </div>

              <form
                onSubmit={handleSubmit(onSubmit)}
                className="mt-6 flex flex-col gap-4"
                noValidate
              >
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="reset-password"
                    className="text-[13px] font-medium text-text"
                  >
                    New password
                  </label>
                  <div className="relative">
                    <Input
                      id="reset-password"
                      type={showPassword ? "text" : "password"}
                      placeholder="At least 6 characters"
                      disabled={resetMutation.isPending}
                      aria-invalid={Boolean(errors.password)}
                      className="pr-10"
                      {...register("password", {
                        required: "Password is required",
                        minLength: {
                          value: 6,
                          message: "Password must be at least 6 characters",
                        },
                      })}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-text-muted hover:bg-surface-subtle hover:text-text"
                      aria-label={showPassword ? "Hide password" : "Show password"}
                    >
                      {showPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                  {errors.password && (
                    <p className="text-xs font-medium text-danger" role="alert">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="reset-confirm"
                    className="text-[13px] font-medium text-text"
                  >
                    Confirm password
                  </label>
                  <div className="relative">
                    <Input
                      id="reset-confirm"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Re-enter your password"
                      disabled={resetMutation.isPending}
                      aria-invalid={Boolean(errors.confirmPassword)}
                      className="pr-10"
                      {...register("confirmPassword", {
                        required: "Please confirm your password",
                        validate: (val) =>
                          val === password || "Passwords do not match",
                      })}
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword((prev) => !prev)}
                      className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-text-muted hover:bg-surface-subtle hover:text-text"
                      aria-label={
                        showConfirmPassword ? "Hide password" : "Show password"
                      }
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="size-4" />
                      ) : (
                        <Eye className="size-4" />
                      )}
                    </button>
                  </div>
                  {errors.confirmPassword && (
                    <p className="text-xs font-medium text-danger" role="alert">
                      {errors.confirmPassword.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  size="lg"
                  disabled={resetMutation.isPending}
                  className="mt-2 w-full"
                >
                  {resetMutation.isPending ? (
                    <>
                      <LoaderCircle className="size-4 animate-spin" />
                      Updating password...
                    </>
                  ) : (
                    "Reset password"
                  )}
                </Button>
              </form>

              <div className="mt-6 border-t border-border pt-5 text-center">
                <Link
                  to={routePaths.login}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:text-primary-hover hover:underline"
                >
                  <ArrowLeft className="size-4" />
                  Back to sign in
                </Link>
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

export default ResetPasswordPage;
