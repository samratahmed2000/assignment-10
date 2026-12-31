import { Input } from "@/components/ui/input";

export type AuthPageShellProps = {
  children: React.ReactNode;
};

export type WordmarkProps = {
  className?: string;
};

export type MarkProps = {
  className?: string;
};

export type FormAlert = {
  title: string;
  message: string;
  showRetry: boolean;
};

export type AuthErrorShape = {
  code?: string;
  message?: string;
  status?: number;
};

export type FieldName = "name" | "email" | "password" | "phone" | "address";

export type PasswordInputProps = React.ComponentProps<typeof Input> & {
  visible: boolean;
  onToggleVisibility: () => void;
  showLabel: string;
  hideLabel: string;
};
