function AuthCard({ icon: Icon, iconTone = "primary", title, subtitle, children, footer }) {
  const iconTones = {
    primary: "bg-primary-tint text-primary",
    amber: "bg-warning-tint text-warning",
  };

  return (
    <main className="flex min-h-[80vh] items-center justify-center bg-background px-4 py-12 sm:px-6">
      <div className="animate-fade-in w-full max-w-md">
        <div className="rounded-xl border border-border bg-surface p-6 shadow-xs sm:p-8">
          <div className="mb-6">
            {Icon ? (
              <div
                className={`mb-4 flex size-11 items-center justify-center rounded-lg ${iconTones[iconTone] || iconTones.primary}`}
              >
                <Icon className="size-5" />
              </div>
            ) : null}
            <h1 className="text-2xl font-semibold tracking-tight text-text">{title}</h1>
            {subtitle ? (
              <p className="mt-1.5 text-sm text-text-muted">{subtitle}</p>
            ) : null}
          </div>

          {children}

          {footer ? <div className="mt-6">{footer}</div> : null}
        </div>
      </div>
    </main>
  );
}

export default AuthCard;
