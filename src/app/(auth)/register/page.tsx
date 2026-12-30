"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, Eye, EyeOff, LockKeyhole, Mail, Sprout, User } from "lucide-react";
import { useToast } from "@/components/ToastProvider";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [banner, setBanner] = useState("");
  const [loading, setLoading] = useState(false);
  const { notify } = useToast();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBanner("");

    const nextErrors: Record<string, string> = {};
    if (!name.trim()) nextErrors.name = "Enter your name.";
    if (!/^\S+@\S+\.\S+$/.test(email)) nextErrors.email = "Enter a valid email address.";
    if (password.length < 6) nextErrors.password = "Password must be at least 6 characters.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setLoading(true);
    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), email: email.trim(), password }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        const message = data.error || "Unable to create your account. Please try again.";
        setBanner(message);
        notify(message, "error");
        return;
      }

      notify("Account created. Welcome to your garden!", "success");
      router.replace("/dashboard");
      router.refresh();
    } catch {
      const message = "Unable to reach the server. Please try again.";
      setBanner(message);
      notify(message, "error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-10">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_right,_rgba(167,243,208,.55),_transparent_32%),radial-gradient(circle_at_bottom_left,_rgba(214,211,209,.55),_transparent_30%)]" />
      <section className="w-full max-w-md rounded-lg border border-emerald-100 bg-white p-6 shadow-xl shadow-emerald-950/5 sm:p-8" aria-labelledby="register-title">
        <Link href="/" className="mb-6 flex items-center justify-center gap-2 text-emerald-950">
          <span className="grid size-10 place-items-center rounded-full bg-emerald-700 text-white"><Sprout size={21} aria-hidden="true" /></span>
          <span className="font-semibold">Habit Garden</span>
        </Link>
        <h1 id="register-title" className="text-center text-2xl font-semibold tracking-tight text-stone-950">Plant your first habit</h1>
        <p className="mt-2 text-center text-sm text-stone-500">Create an account and grow a little every day.</p>

        {banner && (
          <div role="alert" className="mt-6 flex gap-2 rounded-md border border-rose-200 bg-rose-50 px-3 py-3 text-sm text-rose-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span>{banner}</span>
          </div>
        )}

        <a
          href="/api/auth/google"
          className="mt-6 flex h-11 w-full items-center justify-center gap-3 rounded-md border border-stone-300 bg-white text-sm font-semibold text-stone-800 outline-none transition hover:bg-stone-50 focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2"
        >
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
            <path fill="#4285F4" d="M21.35 12.21c0-.71-.06-1.24-.19-1.78H12v3.4h5.38a4.6 4.6 0 0 1-1.98 3.02v2.49h3.19c1.86-1.72 2.76-4.25 2.76-7.13Z" />
            <path fill="#34A853" d="M12 21.75c2.66 0 4.89-.88 6.52-2.41l-3.19-2.49c-.88.59-2.01.95-3.33.95-2.56 0-4.73-1.73-5.51-4.06H3.2v2.57A9.75 9.75 0 0 0 12 21.75Z" />
            <path fill="#FBBC05" d="M6.49 13.74A5.85 5.85 0 0 1 6.18 12c0-.6.11-1.19.31-1.74V7.69H3.2A9.75 9.75 0 0 0 2.25 12c0 1.55.37 3.02 1.02 4.31l3.22-2.57Z" />
            <path fill="#EA4335" d="M12 6.2c1.45 0 2.75.5 3.77 1.48l2.83-2.83A9.38 9.38 0 0 0 12 2.25a9.75 9.75 0 0 0-8.8 5.44l3.29 2.57C7.27 7.93 9.44 6.2 12 6.2Z" />
          </svg>
          Continue with Google
        </a>

        <div className="my-5 flex items-center gap-3" aria-label="Or continue with email">
          <span className="h-px flex-1 bg-stone-200" />
          <span className="text-xs font-medium text-stone-500">or</span>
          <span className="h-px flex-1 bg-stone-200" />
        </div>

        <form onSubmit={submit} noValidate className="space-y-4">
          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-stone-700">Name</label>
            <div className="relative"><User size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" aria-hidden="true" /><input id="name" name="name" type="text" autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? "name-error" : undefined} className="h-11 w-full rounded-md border border-stone-200 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-3 focus:ring-emerald-100" placeholder="Your name" /></div>
            {errors.name && <p id="name-error" className="mt-1 text-sm text-rose-600">{errors.name}</p>}
          </div>

          <div>
            <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-stone-700">Email</label>
            <div className="relative"><Mail size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" aria-hidden="true" /><input id="email" name="email" type="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? "email-error" : undefined} className="h-11 w-full rounded-md border border-stone-200 bg-white pl-10 pr-3 text-sm outline-none transition focus:border-emerald-600 focus:ring-3 focus:ring-emerald-100" placeholder="you@example.com" /></div>
            {errors.email && <p id="email-error" className="mt-1 text-sm text-rose-600">{errors.email}</p>}
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-stone-700">Password</label>
            <div className="relative"><LockKeyhole size={17} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" aria-hidden="true" /><input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" value={password} onChange={(event) => setPassword(event.target.value)} aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "password-error" : "password-help"} className="h-11 w-full rounded-md border border-stone-200 bg-white pl-10 pr-11 text-sm outline-none transition focus:border-emerald-600 focus:ring-3 focus:ring-emerald-100" placeholder="At least 6 characters" /><button type="button" onClick={() => setShowPassword((visible) => !visible)} className="absolute right-2 top-1/2 grid size-11 -translate-y-1/2 place-items-center rounded-md text-stone-500 outline-none hover:bg-stone-100 hover:text-stone-700 focus-visible:ring-2 focus-visible:ring-emerald-600" aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></div>
            {errors.password ? <p id="password-error" className="mt-1 text-sm text-rose-600">{errors.password}</p> : <p id="password-help" className="mt-1 text-xs text-stone-400">Use 6 or more characters.</p>}
          </div>

          <button type="submit" disabled={loading} className="flex h-11 w-full items-center justify-center gap-2 rounded-md bg-emerald-700 text-sm font-semibold text-white transition hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-70">{loading && <span className="size-4 animate-spin rounded-full border-2 border-white/40 border-t-white" aria-hidden="true" />}{loading ? "Creating account..." : "Create account"}</button>
        </form>

        <p className="mt-6 text-center text-sm text-stone-500">Already growing? <Link href="/login" className="font-semibold text-emerald-700 hover:text-emerald-900">Log in</Link></p>
      </section>
    </div>
  );
}
