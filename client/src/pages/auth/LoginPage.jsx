import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useForm } from "react-hook-form";
import {
  ArrowRight,
  Eye,
  EyeOff,
  LoaderCircle,
  LockKeyhole,
  Mail,
  PackageCheck,
  ShieldCheck,
  Truck,
} from "lucide-react";

import { useLogin } from "../../features/auth/hooks/useAuth.js";
import useAuthStore from "../../stores/authStore.js";
import useToastStore from "../../stores/toastStore.js";
import routePaths from "../../routes/routePaths.js";
import BrandMark from "../../components/common/BrandMark.jsx";
import { Button } from "@/components/ui/button.jsx";
import { Input } from "@/components/ui/input.jsx";
import { Badge } from "@/components/ui/badge.jsx";

const trustItems = [
  {
    icon: ShieldCheck,
    title: "Protected access",
    description: "Secure JWT authentication with role-based permissions",
  },
  {
    icon: Truck,
    title: "Order tracking",
    description: "Follow every purchase from checkout to delivery",
  },
  {
    icon: PackageCheck,
    title: "Saved shopping",
    description: "Keep carts and wishlists synced across sessions",
  },
];

const demoAccounts = [
  {
    label: "Demo Customer",
    role: "Customer",
    email: "demo.customer@marketflow.com",
    password: "DemoUser@123",
  },
  {
    label: "Demo Admin",
    role: "Admin (read-only)",
    email: "demo.admin@marketflow.com",
    password: "DemoAdmin@123",
  },
];

function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();

  const from = location.state?.from?.pathname || routePaths.home;

  const setAuth = useAuthStore((state) => state.setAuth);
  const addToast = useToastStore((state) => state.addToast);

  const loginMutation = useLogin();
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
  });

  function onSubmit(data) {
    loginMutation.mutate(data, {
      onSuccess: (response) => {
        const { user, accessToken } = response.data.data;

        setAuth({ user, accessToken });

        addToast({
          type: "success",
          message: `Welcome back, ${user.name}!`,
        });

        navigate(from, { replace: true });
      },
      onError: (error) => {
        addToast({
          type: "error",
          message: error.message || "Login failed",
        });
      },
    });
  }

  function handleDemoLogin(account) {
    setValue("email", account.email, { shouldValidate: true });
    setValue("password", account.password, { shouldValidate: true });
    onSubmit({ email: account.email, password: account.password });
  }

  return (
    <main className="grid min-h-screen bg-background lg:grid-cols-12">
      <section className="hidden flex-col justify-between border-r border-border bg-primary-tint p-10 lg:col-span-5 lg:flex xl:p-14">
        <BrandMark />

        <div className="max-w-md">
          <Badge variant="primary" className="bg-surface">
            MarketFlow Account
          </Badge>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight text-text xl:text-4xl">
            Sign in to manage orders and saved items.
          </h1>

          <p className="mt-3 text-sm leading-6 text-text-muted">
            Access your shopping cart, track deliveries, and manage your
            account in one place.
          </p>

          <div className="mt-8 flex flex-col gap-3">
            {trustItems.map((item) => {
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
            <Badge variant="primary">Sign in</Badge>
          </div>

          <div className="rounded-xl border border-border bg-surface p-6 shadow-xs sm:p-8">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-text">
                Welcome back
              </h2>
              <p className="mt-1.5 text-sm text-text-muted">
                Enter your email and password to continue.
              </p>
            </div>

            <form
              onSubmit={handleSubmit(onSubmit)}
              className="mt-6 flex flex-col gap-4"
              noValidate
            >
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="login-email"
                  className="text-[13px] font-medium text-text"
                >
                  Email address
                </label>
                <div className="relative">
                  <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-soft" />
                  <Input
                    id="login-email"
                    type="email"
                    inputMode="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    disabled={loginMutation.isPending}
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
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="login-password"
                    className="text-[13px] font-medium text-text"
                  >
                    Password
                  </label>
                  <Link
                    to={routePaths.forgotPassword}
                    className="text-xs font-medium text-primary hover:text-primary-hover hover:underline"
                  >
                    Forgot password?
                  </Link>
                </div>
                <div className="relative">
                  <LockKeyhole className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-text-soft" />
                  <Input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    disabled={loginMutation.isPending}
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
                    disabled={loginMutation.isPending}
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

              <Button
                type="submit"
                size="lg"
                disabled={loginMutation.isPending}
                className="mt-2 w-full"
              >
                {loginMutation.isPending ? (
                  <>
                    <LoaderCircle className="size-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign in
                    <ArrowRight className="size-4" />
                  </>
                )}
              </Button>
            </form>

            <div className="mt-6 rounded-xl border border-border bg-background p-4">
              <p className="text-xs font-semibold text-text">
                Recruiter demo accounts
              </p>

              <div className="mt-3 grid gap-3 sm:grid-cols-2">
                {demoAccounts.map((account) => (
                  <div
                    key={account.email}
                    className="flex flex-col justify-between rounded-lg border border-border bg-surface p-3"
                  >
                    <div>
                      <p className="text-xs font-semibold text-text">
                        {account.role}
                      </p>
                      <p className="mt-1 break-all text-xs text-text-muted">
                        {account.email}
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-text">
                        {account.password}
                      </p>
                    </div>

                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={loginMutation.isPending}
                      onClick={() => handleDemoLogin(account)}
                      className="mt-3 w-full"
                    >
                      Fill &amp; sign in
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 border-t border-border pt-5 text-center">
              <p className="text-sm text-text-muted">
                New to MarketFlow?{" "}
                <Link
                  to={routePaths.register}
                  className="font-medium text-primary hover:text-primary-hover hover:underline"
                >
                  Create an account
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default LoginPage;
