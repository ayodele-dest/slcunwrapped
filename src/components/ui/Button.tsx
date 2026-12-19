import type { ButtonHTMLAttributes, ReactNode } from "react";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: "primary" | "secondary" | "text";
  wide?: boolean;
}

export function Button({children,variant="primary",wide=false,className="",...props}:Readonly<ButtonProps>) {
  return <button className={`button ${variant}${wide?" button-wide":""} ${className}`.trim()} {...props}>{children}</button>;
}
