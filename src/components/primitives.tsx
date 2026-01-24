import React from "react";

export function Card(props: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...props}
      className={[
        "rounded-xl border border-border bg-surface shadow-soft",
        props.className ?? "",
      ].join(" ")}
    />
  );
}

export function CardHeader(props: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...props}
      className={["p-4 md:p-6 border-b border-border", props.className ?? ""].join(" ")}
    />
  );
}

export function CardContent(props: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      {...props}
      className={["p-4 md:p-6", props.className ?? ""].join(" ")}
    />
  );
}

type ButtonVariant = "primary" | "secondary" | "danger";

export function Button({
  variant = "primary",
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: ButtonVariant }) {
  const base =
    "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold transition active:translate-y-[1px] disabled:opacity-50 disabled:cursor-not-allowed";
  const styles: Record<ButtonVariant, string> = {
    primary: "bg-brand text-ink shadow-soft hover:brightness-95 active:brightness-90",
    secondary: "bg-surface text-text border border-border hover:bg-bg",
    danger: "bg-danger text-white shadow-soft hover:brightness-95 active:brightness-90",
  };
  return (
    <button
      {...props}
      className={[base, styles[variant], props.className ?? ""].join(" ")}
    />
  );
}

type ChipTone = "ok" | "warn" | "danger" | "info" | "neutral";

export function Chip({
  tone = "neutral",
  children,
  className = "",
}: {
  tone?: ChipTone;
  children: React.ReactNode;
  className?: string;
}) {
  const styles: Record<ChipTone, string> = {
    ok: "border-ok/30 bg-ok/10 text-ok",
    warn: "border-warn/30 bg-warn/10 text-warn",
    danger: "border-danger/30 bg-danger/10 text-danger",
    info: "border-sky/30 bg-sky/10 text-sky",
    neutral: "border-border bg-bg text-muted",
  };
  return (
    <span
      className={[
        "inline-flex items-center rounded-full border px-2 py-0.5 text-xs font-medium",
        styles[tone],
        className,
      ].join(" ")}
    >
      {children}
    </span>
  );
}

export function Input(props: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={[
        "h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm",
        "placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-brand/40",
        props.className ?? "",
      ].join(" ")}
    />
  );
}

export function Select(props: React.SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={[
        "h-10 w-full rounded-lg border border-border bg-surface px-3 text-sm",
        "focus:outline-none focus:ring-2 focus:ring-brand/40",
        props.className ?? "",
      ].join(" ")}
    />
  );
}
