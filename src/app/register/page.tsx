
import type { Metadata } from "next";
import RegisterForm from "./register-form";

export const metadata: Metadata = {
  title: "Sign Up",
};

export default function SignupPage() {
  return <RegisterForm />;
}
