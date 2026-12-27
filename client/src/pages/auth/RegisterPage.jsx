import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  Heart,
  LoaderCircle,
  LockKeyhole,
  Mail,
  Package,
  ShieldCheck,
  User,
} from "lucide-react";

import { useRegister } from "../../features/auth/hooks/useAuth.js";
import useAuthStore from "../../stores/authStore.js";
import useToastStore from "../../stores/toastStore.js";
import routePaths from "../../routes/routePaths.js";
import BrandMark from "../../components/common/BrandMark.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Badge } from "@/components/ui/badge.jsx";

const memberBenefits = [
  {
    icon: Package,
    title: "Fast order history",
    description: "Revisit receipts and check delivery progress anytime",
  },
  {
    icon: Heart,
    title: "Personal wishlist",
    description: "Save favorite items and move them to cart when ready",
  },
  {
    icon: ShieldCheck,
    title: "Protected checkout",
    description: "Verified payment and address validation on every order",
  },
];

function RegisterPage() {
  const navigate = useNavigate();
  const setAuth = useAuthStore((state) => state.setAuth);
  const addToast = useToastStore((state) => state.addToast);

  const registerMutation = useRegister();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  function onSubmit(data) {
    registerMutation.mutate(data, {
      onSuccess: (response) => {
        const { user, accessToken } = response.data.data;

        setAuth({ user, accessToken });

        addToast({
          type: "success",
          message: "Account created successfully",
        });

        navigate(routePaths.home, { replace: true });
      },
      onError: (error) => {
        addToast({
          type: "error",
          message: error.message || "Registration failed",
        });
      },
    });
  }

  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-12">
      <section className="hidden flex-col justify-between border-r border-border bg-primary-tint p-10 lg:col-span-5 lg:flex xl:p-14">
        <BrandMark />

        <div className="max-w-md">
          <Badge variant="primary" className="bg-surface">
            Create Account
          </Badge>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-text xl:text-4xl">
            One account for a smoother buying experience.
          </h1>

          <p className="mt-3 text-sm leading-6 text-text-muted">
            Save products, manage delivery addresses, and track every order
            from checkout to doorstep.
          </p>

          <div className="mt-8 flex flex-col gap-3">
            {memberBenefits.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="flex items-start gap-3.5 rounded-xl border border-border bg-surface p-4 shadow-xs"
                >
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary-tint text-primary">
                    <Icon className="size-4" />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-text">
                      {item.title}
                    </h2>
                    <p className="mt-0.5 text-xs leading-5 text-text-muted">
                      {item.description}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <p className="text-xs text-text-muted">
          MarketFlow commerce platform
        </p>
      </section>

      <section className="flex flex-col justify-center px-4 py-8 sm:px-6 lg:col-span-7 lg:px-12">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-6 flex items-center justify-between lg:hidden">
            <BrandMark />
            <Badge variant="primary">Register</Badge>
          </div>

          <div className="rounded-xl border border-border bg-surface p-6 shadow-xs sm:p-8">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-text">
                Create your account
              </h2>
              <p className="mt-1.5 text-sm text-text-muted">
                Enter your details below to get started.
              </p>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="mt-6 flex flex-col gap-4"
              noValidate
            >
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="register-name"
                  className="text-[13px] font-medium text-text"
                >
                  Full name
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-soft" />
                  <Input
                    id="register-name"
                    type="text"
                    autoComplete="name"
                    placeholder="Alex Morgan"
                    disabled={registerMutation.isPending}
                    aria-invalid={Boolean(errors.name)}
                    className="pl-9"
                    {...register("name", {
                      required: "Full name is required",
                      minLength: {
                        value: 2,
                        message: "Name must contain at least 2 characters",
                      },
                    })}
                  />
                </div>
                {errors.name && (
                  <p className="text-xs font-medium text-danger" role="alert">
                    {errors.name.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="register-email"
                  className="text-[13px] font-medium text-text"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-soft" />
                  <Input
                    id="register-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    disabled={registerMutation.isPending}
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

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="register-password"
                  className="text-[13px] font-medium text-text"
                >
                  Password
                </label>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-soft" />
                  <Input
                    id="register-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    placeholder="Create a password"
                    disabled={registerMutation.isPending}
                    aria-invalid={Boolean(errors.password)}
                    className="pl-9 pr-10"
                    {...register("password", {
                      required: "Password is required",
                      minLength: {
                        value: 6,
                        message: "Password must contain at least 6 characters",
                      },
                    })}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((current) => !current)}
                    disabled={registerMutation.isPending}
                    className="absolute right-2 top-1/2 flex size-7 -translate-y-1/2 items-center justify-center rounded-md text-text-muted transition hover:bg-surface-subtle hover:text-text"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    aria-pressed={showPassword}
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

              <div className="grid gap-2 sm:grid-cols-2">
                <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2">
                  <CheckCircle2 className="size-3.5 shrink-0 text-primary" />
                  <span className="text-xs text-text-muted">
                    At least 6 characters
                  </span>
                </div>
                <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-3 py-2">
                  <CheckCircle2 className="size-3.5 shrink-0 text-primary" />
                  <span className="text-xs text-text-muted">
                    Use a unique password
                  </span>
                </div>
              </div>

              <Button
                type="submit"
                size="lg"
                disabled={registerMutation.isPending}
                className="mt-2 w-full"
              >
                {registerMutation.isPending ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" />
                    Creating account...
                  </>
                ) : (
                  <>
                    Create account
                    <ArrowRight className="size-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 border-t border-border pt-5 text-center">
              <p className="text-sm text-text-muted">
                Already have an account?{" "}
                <Link
                  to={routePaths.login}
                  className="font-medium text-primary hover:text-primary-hover hover:underline"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default RegisterPage;
