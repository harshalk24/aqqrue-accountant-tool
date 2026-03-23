"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signIn } from "next-auth/react";

const schema = z.object({
  name: z.string().min(2, "At least 2 characters"),
  firm: z.string().min(2, "At least 2 characters"),
  email: z.string().email("Invalid email"),
  password: z.string().min(6, "At least 6 characters"),
  role: z.enum(["PARTNER", "MANAGER", "STAFF"]),
});
type FormData = z.infer<typeof schema>;

export default function SignupPage() {
  const router = useRouter();
  const [error, setError] = useState("");
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: { role: "MANAGER" },
  });

  const onSubmit = async (data: FormData) => {
    setError("");
    const res = await fetch("/api/auth/signup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) {
      const json = await res.json();
      setError(json.error || "Something went wrong");
      return;
    }
    // Sign in after signup
    await signIn("credentials", {
      email: data.email,
      password: data.password,
      redirect: false,
    });
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen flex">
      {/* Left green panel */}
      <div className="hidden lg:flex lg:w-1/2 bg-accent flex-col justify-between p-12">
        <div>
          <Image src="/aqqrue-logo.png" alt="Aqqrue" width={120} height={25} className="h-6 w-auto brightness-0 invert" />
        </div>
        <div>
          <blockquote className="font-display text-3xl text-white leading-snug mb-4">
            "One accountant. An entire team&apos;s capacity."
          </blockquote>
          <p className="text-white/60 text-sm">The AI accounting co-pilot built for public accounting firms.</p>
        </div>
        <p className="text-white/30 text-xs">© 2025 Aqqrue</p>
      </div>

      {/* Right form */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 bg-surface">
        <div className="w-full max-w-sm">
          <div className="mb-8">
            <h1 className="font-display text-3xl text-ink mb-2">Create your account</h1>
            <p className="text-ink-3 text-sm">Start your 14-day free trial</p>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Your name" placeholder="Jane Smith" {...register("name")} error={errors.name?.message} />
            <Input label="Firm name" placeholder="Smith & Associates LLP" {...register("firm")} error={errors.firm?.message} />
            <Input label="Work email" type="email" placeholder="jane@smithcpa.com" {...register("email")} error={errors.email?.message} />
            <Input label="Password" type="password" placeholder="••••••••" {...register("password")} error={errors.password?.message} />

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-medium text-ink-2">Your role</label>
              <select
                {...register("role")}
                className="w-full px-3 py-2 bg-white border border-[#0f111720] rounded-[10px] text-sm text-ink focus:outline-none focus:ring-2 focus:ring-accent"
              >
                <option value="PARTNER">Partner</option>
                <option value="MANAGER">Manager</option>
                <option value="STAFF">Staff</option>
              </select>
              {errors.role && <p className="text-xs text-red-500">{errors.role.message}</p>}
            </div>

            {error && <p className="text-sm text-red-500 bg-red-50 p-3 rounded-[8px]">{error}</p>}

            <Button type="submit" className="w-full" size="lg" loading={isSubmitting}>
              Create account
            </Button>
          </form>

          <p className="text-center text-xs text-ink-3 mt-4">
            By signing up you agree to our{" "}
            <Link href="#" className="text-accent hover:underline">Terms</Link> and{" "}
            <Link href="#" className="text-accent hover:underline">Privacy Policy</Link>
          </p>

          <p className="text-center text-sm text-ink-3 mt-6">
            Already have an account?{" "}
            <Link href="/login" className="text-accent hover:underline font-medium">Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
