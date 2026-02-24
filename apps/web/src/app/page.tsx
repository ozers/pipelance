import Link from 'next/link';
import { PLANS } from '@pipelance/shared';

const painPoints = [
  { before: 'Forgot to follow up', after: 'AI pings you before clients go cold' },
  { before: 'Proposals take hours', after: 'Generate & send in under 2 minutes' },
  { before: 'Revenue scattered in spreadsheets', after: 'One dashboard, real-time numbers' },
  { before: '"Where was that client again?"', after: 'Visual pipeline — every deal, every stage' },
];

const features = [
  {
    icon: '≡',
    title: 'Visual Pipeline',
    description: 'See every client from first contact to closed deal. Drag between stages, never let a lead slip.',
    highlight: 'Know exactly where every dollar is in your pipeline',
  },
  {
    icon: '◇',
    title: 'Proposals That Close',
    description: 'Build professional proposals with pricing, timeline, and terms. Share with a link — get notified when they view and respond.',
    highlight: 'Clients accept right from the link — no back-and-forth',
  },
  {
    icon: '⚡',
    title: 'AI That Works For You',
    description: 'Auto-generated follow-ups matched to each client\'s tone. The AI knows the project context, so messages feel personal — not robotic.',
    highlight: 'Average freelancer recovers 3+ silent leads per month',
  },
  {
    icon: '□',
    title: 'Revenue Dashboard',
    description: 'Total revenue, active projects, pipeline health, pending actions — all updated in real time. No more guessing what you\'ll earn this month.',
    highlight: 'Finally answer "how\'s business?" with actual numbers',
  },
];

const comparisons = [
  { tool: 'Spreadsheets', verdict: 'No automation, no pipeline view, no AI, manual everything' },
  { tool: 'CRMs (HubSpot, etc.)', verdict: 'Built for sales teams of 50, not solo freelancers. Overkill UI, enterprise pricing' },
  { tool: 'Invoicing tools', verdict: 'Great after the deal closes — useless before. No pipeline, no proposals, no follow-ups' },
  { tool: 'Pipelance', verdict: 'Pipeline + proposals + AI follow-ups + dashboard in one tool, built specifically for freelancers', isPipelance: true },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      {/* Nav */}
      <header className="fixed top-0 left-0 right-0 z-50 border-b border-surface-800/50 bg-surface-950/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <span className="text-xl font-bold text-primary-500">Pipelance</span>
          <div className="flex items-center gap-3">
            <Link href="/login" className="text-sm text-surface-400 hover:text-white transition">
              Sign in
            </Link>
            <Link
              href="/signup"
              className="rounded-lg bg-primary-500 px-4 py-2 text-sm font-medium text-white hover:bg-primary-600 transition"
            >
              Start free
            </Link>
          </div>
        </div>
      </header>

      {/* Hero — lead with the pain */}
      <section className="relative pt-32 pb-20 sm:pt-40 sm:pb-28">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[600px] h-[600px] rounded-full bg-primary-500/5 blur-3xl" />
          <div className="absolute top-1/3 left-1/3 w-[400px] h-[400px] rounded-full bg-accent-500/5 blur-3xl" />
        </div>
        <div className="relative mx-auto max-w-4xl px-4 sm:px-6 text-center">
          <p className="text-sm font-medium text-primary-400 mb-4">For freelancers who are tired of leaving money on the table</p>
          <h1 className="text-4xl font-extrabold tracking-tight sm:text-5xl lg:text-6xl">
            Stop losing clients{' '}
            <span className="text-primary-500">to silence</span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-surface-400 sm:text-xl">
            Most freelancers lose 20-40% of potential revenue to forgotten follow-ups and slow proposals.
            Pipelance uses AI to make sure that never happens.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/signup"
              className="w-full sm:w-auto rounded-lg bg-primary-500 px-8 py-3.5 text-base font-semibold text-white hover:bg-primary-600 transition shadow-lg shadow-primary-500/20"
            >
              Get started — it&apos;s free
            </Link>
            <a
              href="#how-it-works"
              className="w-full sm:w-auto rounded-lg border border-surface-700 px-8 py-3.5 text-base font-semibold text-surface-300 hover:bg-surface-900 hover:text-white transition"
            >
              See how it works
            </a>
          </div>
          <p className="mt-4 text-xs text-surface-500">No credit card required · 5 clients free forever</p>
        </div>
      </section>

      {/* Pain → Solution grid */}
      <section className="py-20 sm:py-28">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold sm:text-4xl">Sound familiar?</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {painPoints.map((point) => (
              <div key={point.before} className="rounded-xl border border-surface-800 bg-surface-900/50 p-5">
                <p className="text-sm text-red-400/80 line-through">{point.before}</p>
                <p className="mt-2 text-sm font-medium text-accent-400">{point.after}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features — benefit-led */}
      <section className="py-20 sm:py-28 border-t border-surface-800/50">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">One tool instead of five</h2>
            <p className="mt-3 text-surface-400 max-w-xl mx-auto">
              Pipeline, proposals, follow-ups, and revenue tracking — built for how freelancers actually work.
            </p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group rounded-xl border border-surface-800 bg-surface-900/50 p-6 hover:border-surface-700 hover:bg-surface-900 transition"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary-500/10 text-2xl text-primary-400">
                  {feature.icon}
                </span>
                <h3 className="mt-4 text-lg font-semibold">{feature.title}</h3>
                <p className="mt-2 text-sm text-surface-400 leading-relaxed">{feature.description}</p>
                <p className="mt-3 text-xs font-medium text-accent-400">{feature.highlight}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20 sm:py-28 border-t border-surface-800/50">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">Up and running in 2 minutes</h2>
            <p className="mt-3 text-surface-400">No onboarding calls, no 50-field setup. Just start.</p>
          </div>
          <div className="mt-14 space-y-10 sm:space-y-14">
            <div className="flex gap-5 sm:gap-8">
              <div className="flex-shrink-0">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-primary-500/30 text-lg font-bold text-primary-400">01</span>
              </div>
              <div>
                <h3 className="text-lg font-semibold">Add your clients</h3>
                <p className="mt-1 text-surface-400 leading-relaxed">Drop them into your pipeline. Set their stage, add notes, track communication tone. Takes 30 seconds per client.</p>
              </div>
            </div>
            <div className="flex gap-5 sm:gap-8">
              <div className="flex-shrink-0">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-primary-500/30 text-lg font-bold text-primary-400">02</span>
              </div>
              <div>
                <h3 className="text-lg font-semibold">Let AI handle the busywork</h3>
                <p className="mt-1 text-surface-400 leading-relaxed">Pipelance drafts follow-ups when clients go quiet and generates proposals from your project details. Review, tweak, send.</p>
              </div>
            </div>
            <div className="flex gap-5 sm:gap-8">
              <div className="flex-shrink-0">
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-primary-500/30 text-lg font-bold text-primary-400">03</span>
              </div>
              <div>
                <h3 className="text-lg font-semibold">Watch your revenue grow</h3>
                <p className="mt-1 text-surface-400 leading-relaxed">Your dashboard shows real numbers — total revenue, active projects, pipeline velocity. You&apos;ll know exactly where you stand.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Why not just use X? */}
      <section className="py-20 sm:py-28 border-t border-surface-800/50">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold sm:text-4xl">&ldquo;Can&apos;t I just use a spreadsheet?&rdquo;</h2>
            <p className="mt-3 text-surface-400">Sure. Here&apos;s how that usually goes.</p>
          </div>
          <div className="space-y-3">
            {comparisons.map((item) => (
              <div
                key={item.tool}
                className={`rounded-xl border p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-6 ${
                  item.isPipelance
                    ? 'border-primary-500/50 bg-primary-500/5'
                    : 'border-surface-800 bg-surface-900/50'
                }`}
              >
                <span className={`text-sm font-semibold w-40 flex-shrink-0 ${item.isPipelance ? 'text-primary-400' : 'text-surface-300'}`}>
                  {item.tool}
                </span>
                <p className={`text-sm ${item.isPipelance ? 'text-surface-200' : 'text-surface-500'}`}>
                  {item.verdict}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 sm:py-28 border-t border-surface-800/50">
        <div className="mx-auto max-w-5xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold sm:text-4xl">Free to start. Upgrade when you grow.</h2>
            <p className="mt-3 text-surface-400">One client that doesn&apos;t go silent pays for a year of Pro.</p>
          </div>
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {Object.values(PLANS).map((plan) => {
              const isPro = plan.name === 'pro';
              return (
                <div
                  key={plan.name}
                  className={`relative rounded-xl border p-6 sm:p-8 ${
                    isPro
                      ? 'border-primary-500 bg-primary-500/5 shadow-lg shadow-primary-500/10'
                      : 'border-surface-800 bg-surface-900/50'
                  }`}
                >
                  {isPro && (
                    <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-primary-500 px-3 py-0.5 text-xs font-semibold text-white">
                      Most popular
                    </span>
                  )}
                  <h3 className="text-lg font-bold">{plan.displayName}</h3>
                  <p className="mt-2">
                    <span className="text-4xl font-extrabold">${plan.price}</span>
                    <span className="text-surface-500">/mo</span>
                  </p>
                  <ul className="mt-6 space-y-3 text-sm text-surface-400">
                    <li className="flex items-center gap-2">
                      <span className="text-accent-400">✓</span>
                      {plan.limits.maxClients ? `Up to ${plan.limits.maxClients} clients` : 'Unlimited clients'}
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-accent-400">✓</span>
                      {plan.limits.maxFollowupsPerDay ? `${plan.limits.maxFollowupsPerDay} AI follow-ups/day` : 'Unlimited AI follow-ups'}
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-accent-400">✓</span>
                      {plan.limits.maxProposalsPerMonth ? `${plan.limits.maxProposalsPerMonth} AI proposals/month` : 'Unlimited AI proposals'}
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="text-accent-400">✓</span>
                      {plan.limits.aiProviders.length > 1 ? 'OpenAI + Claude' : 'OpenAI'}
                    </li>
                  </ul>
                  <Link
                    href="/signup"
                    className={`mt-8 block w-full rounded-lg py-2.5 text-center text-sm font-semibold transition ${
                      isPro
                        ? 'bg-primary-500 text-white hover:bg-primary-600'
                        : 'border border-surface-700 text-surface-300 hover:bg-surface-800 hover:text-white'
                    }`}
                  >
                    {plan.price === 0 ? 'Start free' : 'Get started'}
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-20 sm:py-28 border-t border-surface-800/50">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 text-center">
          <h2 className="text-3xl font-bold sm:text-4xl">
            Every week you wait, clients go quiet
          </h2>
          <p className="mt-4 text-lg text-surface-400">
            Set up takes 2 minutes. Your first AI follow-up goes out today.
          </p>
          <Link
            href="/signup"
            className="mt-8 inline-block rounded-lg bg-primary-500 px-10 py-4 text-base font-semibold text-white hover:bg-primary-600 transition shadow-lg shadow-primary-500/20"
          >
            Create your free account
          </Link>
          <p className="mt-3 text-xs text-surface-500">5 clients free forever · Upgrade anytime · Cancel anytime</p>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-surface-800/50 py-10">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <span className="text-sm font-semibold text-primary-500">Pipelance</span>
          <p className="text-xs text-surface-500">
            &copy; {new Date().getFullYear()} Pipelance. Built for freelancers, by freelancers.
          </p>
          <div className="flex gap-4">
            <Link href="/login" className="text-xs text-surface-500 hover:text-surface-300 transition">Sign in</Link>
            <Link href="/signup" className="text-xs text-surface-500 hover:text-surface-300 transition">Sign up</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
