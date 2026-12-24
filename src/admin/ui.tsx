import type { ButtonHTMLAttributes, ReactNode } from "react";

const BUTTON = {
  primary: "bg-skin-fill text-white hover:brightness-90",
  secondary: "border border-line bg-bg-card text-text-main hover:border-skin",
};

export function Button({ variant = "secondary", className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof BUTTON }) {
  return (
    <button
      type="button"
      {...props}
      className={`inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md px-4 py-2 font-medium transition disabled:cursor-not-allowed disabled:opacity-50 ${BUTTON[variant]} ${className}`}
    />
  );
}

export const INPUT =
  "mt-1 block min-h-11 w-full rounded-md border border-line bg-bg-main px-3 py-2 text-base font-normal text-text-main aria-invalid:border-2 aria-invalid:border-text-main read-only:bg-bg-soft";

/** Avviso letto subito dagli screen reader. */
export function Alert({ children }: { children: ReactNode }) {
  return (
    <div role="alert" className="rounded-md border border-text-main bg-bg-soft p-4 text-text-main">
      {children}
    </div>
  );
}
