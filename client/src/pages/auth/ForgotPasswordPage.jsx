import { useState } from "react";
import { Link } from "react-router";
import { useForm } from "react-hook-form";
import {
  ArrowLeft,
  CheckCircle2,
  KeyRound,
  LoaderCircle,
  Mail,
} from "lucide-react";

import { useForgotPassword } from "../../features/auth/hooks/useAuth.js";
import useToastStore from "../../stores/toastStore.js";
import routePaths from "../../routes/routePaths.js";
import BrandMark from "../../components/common/BrandMark.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";

function ForgotPasswordPage() {
  const addToast = useToastStore((state) => state.addToast);
  const forgotMutation = useForgotPassword();
  const [submittedEmail, setSubmittedEmail] = useState("");

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: { email: "" },
  });

  function onSubmit(data) {
    const normalizedEmail = data.email.trim().toLowerCase();

    forgotMutation.mutate(
      { email: normalizedEmail },
      {
        onSuccess: (response) => {
          addToast({
            type: "success",
            message: response.data.message,
          });
          setSubmittedEmail(normalizedEmail);
          reset();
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
          {submittedEmail ? (
            <div className="text-center">
              <div className="mx-auto flex size-12 items-center justify-center rounded-xl bg-success-tint text-success">
                <CheckCircle2 className="size-6" />
              </div>

              <h1 className="mt-4 text-xl font-semibold tracking-tight text-text">
                Check your inbox
              </h1>

              <p className="mt-2 text-sm leading-6 text-text-muted">
                If an account exists for{" "}
                <span className="font-medium text-text">{submittedEmail}</span>,
                we sent a password reset link.
              </p>

              <div className="mt-6 flex flex-col gap-2.5">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSubmittedEmail("")}
                  className="w-full"
                >
                  Try another email
                </Button>

                <Button variant="ghost" asChild className="w-full">
                  <Link to={routePaths.login}>
                    <ArrowLeft className="size-4" />
                    Back to sign in
                  </Link>
                </Button>
              </div>
            </div>
          ) : (
            <>
              <div className="border-b border-border pb-5">
                <span className="flex size-11 items-center justify-center rounded-lg bg-primary-tint text-primary">
                  <KeyRound className="size-5" />
                </span>

                <h1 className="mt-4 text-2xl font-semibold tracking-tight text-text">
                  Forgot your password?
                </h1>

                <p className="mt-1.5 text-sm text-text-muted">
                  Enter the email address connected to your MarketFlow account.
                </p>
              </div>

              <form
                onSubmit={handleSubmit(onSubmit)}
                className="mt-6 flex flex-col gap-4"
                noValidate
              >
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="forgot-email"
                    className="text-[13px] font-medium text-text"
                  >
                    Email address
                  </label>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-soft" />
                    <Input
                      id="forgot-email"
                      type="email"
                      inputMode="email"
                      autoComplete="email"
                      placeholder="you@example.com"
                      disabled={forgotMutation.isPending}
                      aria-invalid={Boolean(errors.email)}
                      className="pl-9"
                      {...register("email", {
                        required: "Email is required",
                        pattern: {
                          value: /^\S+@\S+\.\S+$/i,
                          message: "Enter a valid email address",
                        },
                      })}
                    />
                  </div>
                  {errors.email && (
                    <p className="text-xs font-medium text-danger" role="alert">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                <Button
                  type="submit"
                  size="lg"
                  disabled={forgotMutation.isPending}
                  className="w-full"
                >
                  {forgotMutation.isPending ? (
                    <>
                      <LoaderCircle className="size-4 animate-spin" />
                      Sending link...
                    </>
                  ) : (
                    "Send reset link"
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

export default ForgotPasswordPage;
