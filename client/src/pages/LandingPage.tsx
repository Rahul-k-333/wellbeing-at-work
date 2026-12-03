import { ArrowRight, HeartPulse, ShieldCheck, Sparkles } from "lucide-react";
import { useNavigate } from "react-router-dom";
function LandingPage() {
  const navigate = useNavigate();
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Navbar */}
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-500/15 p-2">
              <HeartPulse className="h-6 w-6 text-emerald-400" />
            </div>

            <div>
              <h1 className="text-lg font-semibold">Wellbeing at Work</h1>
              <p className="text-xs text-slate-400">People First</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
                onClick={() => navigate("/login")}
                className="rounded-lg px-4 py-2 text-sm text-slate-300 hover:bg-white/5"
            >
                Login
            </button>

            <button
                onClick={() => navigate("/login")}
                className="rounded-lg bg-emerald-500 px-4 py-2 text-sm font-medium text-slate-950 hover:bg-emerald-400"
            >
                Get Started
            </button>
          </div>
        </div>
      </header>

      {/* Hero */}
      <main>
        <section className="mx-auto max-w-7xl px-6 pb-20 pt-24">
          <div className="max-w-3xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-4 py-2 text-sm text-emerald-300">
              <Sparkles className="h-4 w-4" />
              Personal wellbeing assistant
            </div>

            <h2 className="text-5xl font-bold leading-tight tracking-tight md:text-6xl">
              Work better.
              <br />
              <span className="text-emerald-400">Feel better.</span>
            </h2>

            <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-400">
              A privacy-first workspace that helps you understand your
              workload, manage your tasks, build healthier work habits, and
              make time for recovery.
            </p>

            <div className="mt-8 flex flex-wrap gap-4">
              <button
                onClick={() => navigate("/login")}
                className="flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 font-semibold text-slate-950 transition hover:bg-emerald-400"
             >
                Start your check-in
                <ArrowRight className="h-5 w-5" />
              </button>

              <button className="rounded-xl border border-white/10 px-6 py-3 font-medium text-slate-200 hover:bg-white/5">
                Learn more
              </button>
            </div>
          </div>
        </section>

        {/* Features */}
        <section className="border-y border-white/10 bg-white/[0.02]">
          <div className="mx-auto grid max-w-7xl gap-6 px-6 py-16 md:grid-cols-3">
            <Feature
              icon={<HeartPulse className="h-6 w-6" />}
              title="Daily Check-ins"
              description="Track stress, energy, workload, breaks, and other voluntary wellbeing inputs."
            />

            <Feature
              icon={<ShieldCheck className="h-6 w-6" />}
              title="Privacy First"
              description="Your wellbeing data is designed to stay under your control. No hidden monitoring."
            />

            <Feature
              icon={<Sparkles className="h-6 w-6" />}
              title="Personal Insights"
              description="Receive transparent recommendations based on your own check-in patterns."
            />
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto max-w-7xl px-6 py-20">
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-10 text-center">
            <h3 className="text-3xl font-bold">
              Put people first.
            </h3>

            <p className="mx-auto mt-4 max-w-2xl text-slate-400">
              Build sustainable work habits with simple, transparent wellbeing
              insights.
            </p>

            <button
                onClick={() => navigate("/login")}
                className="mt-7 rounded-xl bg-emerald-500 px-6 py-3 font-semibold text-slate-950 hover:bg-emerald-400"
            >
                Get Started
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}

function Feature({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
}) {
  return (
    <div className="rounded-2xl border border-white/10 bg-slate-900/60 p-6">
      <div className="mb-4 inline-flex rounded-xl bg-emerald-500/10 p-3 text-emerald-400">
        {icon}
      </div>

      <h3 className="text-lg font-semibold">{title}</h3>

      <p className="mt-2 leading-7 text-slate-400">
        {description}
      </p>
    </div>
  );
}

export default LandingPage;