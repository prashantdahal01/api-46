"use client";

import { FormEvent, useState } from "react";

export default function Home() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);

  const handleLogin = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Fake submit for now; replace with real auth later.
    console.log({ email, password, rememberMe });
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
      <div className="flex min-h-screen flex-col">
        <header className="border-b border-slate-200 bg-white">
          <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-4">
            <div className="text-xl font-semibold tracking-tight">
              NovaCMS
            </div>
            <nav className="hidden gap-6 text-sm font-medium sm:flex">
              <a className="hover:text-indigo-600" href="#features">
                Features
              </a>
              <a className="hover:text-indigo-600" href="#solutions">
                Solutions
              </a>
              <a className="hover:text-indigo-600" href="#login">
                Login
              </a>
            </nav>
            <button className="rounded-full border border-indigo-200 px-4 py-2 text-sm font-semibold text-indigo-600 transition hover:border-indigo-300 hover:bg-indigo-50">
              Get Started
            </button>
          </div>
        </header>

        <main className="flex flex-1 flex-col gap-16 px-6 py-12">
          <section className="mx-auto grid w-full max-w-6xl gap-12 rounded-3xl bg-white p-10 shadow-lg lg:grid-cols-2">
            <div className="flex flex-col gap-6">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-500">
                CMS For Modern Brands
              </p>
              <h1 className="text-4xl font-bold leading-tight text-slate-900 md:text-5xl">
                Design, publish, and iterate content in one sleek workspace.
              </h1>
              <p className="text-lg text-slate-600">
                Build beautiful pages, sync marketing assets, and collaborate with your entire team
                using flexible building blocks and analytics baked right in.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <button className="rounded-full bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700">
                  Explore Platform
                </button>
                <button className="rounded-full border border-slate-200 px-6 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-100">
                  Book a Demo
                </button>
              </div>
              <div className="flex items-center gap-4 text-sm text-slate-500">
                <div className="font-semibold text-slate-900">4.9/5</div>
                <div>Rated by 2,000+ product teams</div>
              </div>
            </div>
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-500 via-purple-500 to-fuchsia-500 p-1">
              <div className="h-full rounded-3xl bg-slate-900/90 p-8 text-slate-200">
                <p className="text-sm font-semibold text-indigo-200">Realtime Content Overview</p>
                <div className="mt-6 space-y-4">
                  {[
                    { title: "Launch Campaign", status: "In QA", color: "bg-amber-400" },
                    { title: "Product Tour", status: "Design", color: "bg-sky-400" },
                    { title: "Blog Refresh", status: "Live", color: "bg-emerald-400" },
                  ].map((item) => (
                    <div
                      key={item.title}
                      className="flex items-center justify-between rounded-2xl bg-white/5 px-4 py-3 backdrop-blur"
                    >
                      <div>
                        <p className="text-base font-semibold text-white">{item.title}</p>
                        <p className="text-xs text-slate-300">Updated 2h ago</p>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold text-slate-900 ${item.color}`}>
                        {item.status}
                      </span>
                    </div>
                  ))}
                </div>
                <div className="mt-8 rounded-2xl bg-white/5 p-5 backdrop-blur">
                  <p className="text-sm font-semibold text-white">Engagement Snapshot</p>
                  <div className="mt-4 grid grid-cols-3 gap-3 text-center">
                    {["+62%", "+28%", "1.6m"].map((stat) => (
                      <div key={stat} className="rounded-xl bg-black/30 px-3 py-4 text-lg font-bold text-white">
                        {stat}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section id="login" className="mx-auto grid w-full max-w-6xl gap-10 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
              <p className="text-sm font-semibold uppercase tracking-[0.2em] text-indigo-500">
                Trusted Platform
              </p>
              <h2 className="mt-4 text-3xl font-bold text-slate-900">
                Login and pick up your work where you left off.
              </h2>
              <p className="mt-3 text-base text-slate-600">
                Access every workspace, manage assets, and collaborate with your teammates in real time.
              </p>
              <ul className="mt-6 grid gap-4 text-sm text-slate-600 sm:grid-cols-2">
                {[
                  "Unlimited content collections",
                  "Granular roles and permissions",
                  "Native analytics dashboard",
                  "Secure SSO & MFA support",
                ].map((benefit) => (
                  <li key={benefit} className="flex items-start gap-2">
                    <span className="mt-1 h-2.5 w-2.5 rounded-full bg-indigo-500" />
                    {benefit}
                  </li>
                ))}
              </ul>
            </div>
            <div className="rounded-3xl bg-white p-8 shadow-xl">
              <h3 className="text-2xl font-semibold text-slate-900">Sign in to NovaCMS</h3>
              <p className="mt-2 text-sm text-slate-500">Welcome back. We missed your creativity.</p>
              <form className="mt-6 space-y-6" onSubmit={handleLogin}>
                <div>
                  <label htmlFor="email" className="text-sm font-medium text-slate-700">
                    Email Address
                  </label>
                  <input
                    id="email"
                    name="email"
                    type="email"
                    required
                    placeholder="you@company.com"
                    className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-base text-slate-900 shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="password" className="text-sm font-medium text-slate-700">
                    Password
                  </label>
                  <input
                    id="password"
                    name="password"
                    type="password"
                    required
                    placeholder="Enter a secure password"
                    className="mt-2 w-full rounded-2xl border border-slate-200 px-4 py-3 text-base text-slate-900 shadow-sm transition focus:border-indigo-400 focus:outline-none focus:ring-2 focus:ring-indigo-100"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                  />
                </div>
                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 text-slate-600">
                    <input
                      type="checkbox"
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      checked={rememberMe}
                      onChange={(event) => setRememberMe(event.target.checked)}
                    />
                    Remember me
                  </label>
                  <a className="font-medium text-indigo-600 hover:text-indigo-500" href="#">
                    Forgot password?
                  </a>
                </div>
                <button
                  type="submit"
                  className="w-full rounded-2xl bg-indigo-600 px-6 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-200 transition hover:bg-indigo-700"
                >
                  Login
                </button>
                <p className="text-center text-sm text-slate-500">
                  Need an account? <a className="font-medium text-indigo-600" href="#">Talk to sales</a>
                </p>
              </form>
            </div>
          </section>
        </main>

        <footer className="border-t border-slate-200 bg-white">
          <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 py-10 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-base font-semibold text-slate-900">NovaCMS</p>
              <p className="mt-1">© {new Date().getFullYear()} Crafting bold digital experiences.</p>
            </div>
            <div className="flex flex-wrap gap-4">
              <a className="hover:text-indigo-600" href="#privacy">
                Privacy
              </a>
              <a className="hover:text-indigo-600" href="#terms">
                Terms
              </a>
              <a className="hover:text-indigo-600" href="#support">
                Support
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
