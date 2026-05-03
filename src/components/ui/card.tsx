import type { ComponentProps } from "react";

export function Card({ className = "", ...props }: ComponentProps<"div">) {
  return (
    <div
      className={`rounded-[var(--radius-lg)] border border-border bg-surface shadow-[var(--shadow-sm)] ${className}`}
      {...props}
    />
  );
}

export function CardHeader({
  className = "",
  ...props
}: ComponentProps<"div">) {
  return <div className={`px-6 pt-6 ${className}`} {...props} />;
}

export function CardBody({
  className = "",
  ...props
}: ComponentProps<"div">) {
  return <div className={`px-6 pb-6 ${className}`} {...props} />;
}

