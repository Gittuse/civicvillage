import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import HomeMapSection from "@/components/HomeMapSection";

export default function HomePage() {
  return (
    <>
      <Header />
      <main className="flex-grow">
        {/* Hero Section */}
        <section className="relative min-h-[90vh] flex flex-col items-center justify-center overflow-hidden px-4 md:px-10 bg-gradient-to-br from-background via-surface-container-low to-primary-fixed/20">
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute inset-0" style={{
              backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23003fb1' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            }}></div>
          </div>

          <div className="relative z-10 max-w-5xl text-center space-y-6">
            {/* AI Badge */}
            <div className="inline-flex items-center gap-2 bg-primary text-on-primary px-4 py-2 rounded-full text-sm font-semibold animate-pulse">
              <span className="material-symbols-outlined text-lg">smart_toy</span>
              Powered by Gemma AI
            </div>

            <h1 className="headline-font text-4xl md:text-6xl font-bold text-on-background tracking-tight leading-tight">
              Smart Community
              <br />
              <span className="text-primary">Issue Reporting</span>
            </h1>

            <p className="text-lg md:text-xl text-on-surface-variant max-w-2xl mx-auto">
              Report problems using <strong>voice, text, or photos</strong>. Our AI analyzes issues, 
              predicts health risks from weather patterns, and routes reports to the right authorities.
            </p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-6">
              <Link
                href="/report"
                className="group bg-primary text-on-primary px-8 py-4 rounded-xl text-lg font-semibold flex items-center justify-center gap-3 hover:brightness-110 transition-all shadow-xl hover:shadow-2xl hover:scale-105"
              >
                <span className="material-symbols-outlined">add_circle</span>
                Report an Issue
                <span className="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
              </Link>
              <Link
                href="/dashboard"
                className="bg-surface-container-high text-on-surface border-2 border-outline-variant px-8 py-4 rounded-xl text-lg font-semibold flex items-center justify-center gap-3 hover:bg-surface-variant hover:border-primary transition-all"
              >
                <span className="material-symbols-outlined">dashboard</span>
                View Dashboard
              </Link>
            </div>

            {/* Feature Pills */}
            <div className="flex flex-wrap justify-center gap-3 pt-8">
              {[
                { icon: "mic", label: "Voice Input" },
                { icon: "auto_awesome", label: "AI Analysis" },
                { icon: "map", label: "Live Map" },
                { icon: "warning", label: "Smart Alerts" },
              ].map((feature) => (
                <div
                  key={feature.label}
                  className="flex items-center gap-2 px-4 py-2 bg-white/80 backdrop-blur-sm rounded-full text-sm text-on-surface-variant shadow-sm"
                >
                  <span className="material-symbols-outlined text-primary text-lg">{feature.icon}</span>
                  {feature.label}
                </div>
              ))}
            </div>
          </div>

          {/* Scroll Indicator */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-bounce">
            <span className="material-symbols-outlined text-primary text-3xl">expand_more</span>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 md:px-10">
            <div className="text-center mb-16">
              <span className="text-primary font-semibold text-sm uppercase tracking-wider">How It Works</span>
              <h2 className="headline-font text-3xl md:text-4xl font-bold text-on-surface mt-2">
                AI-Powered Civic Reporting
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              {[
                {
                  step: 1,
                  icon: "record_voice_over",
                  title: "Report Issue",
                  description: "Use voice, text, or photos to describe the problem. Speak naturally - our AI understands.",
                  color: "bg-primary",
                },
                {
                  step: 2,
                  icon: "smart_toy",
                  title: "AI Analysis",
                  description: "Gemma AI categorizes the issue, assesses severity, and identifies the responsible department.",
                  color: "bg-secondary",
                },
                {
                  step: 3,
                  icon: "share_location",
                  title: "Auto Routing",
                  description: "Report is automatically sent to the right authority with all relevant details.",
                  color: "bg-tertiary",
                },
                {
                  step: 4,
                  icon: "track_changes",
                  title: "Track Progress",
                  description: "Monitor your report on the public dashboard. Get updates when resolved.",
                  color: "bg-primary-container",
                },
              ].map((item) => (
                <div key={item.step} className="relative">
                  <div className={`${item.color} w-14 h-14 rounded-2xl flex items-center justify-center mb-4 text-white shadow-lg`}>
                    <span className="material-symbols-outlined text-2xl">{item.icon}</span>
                  </div>
                  <div className="absolute -top-2 -left-2 w-7 h-7 bg-on-surface text-surface rounded-full flex items-center justify-center text-sm font-bold">
                    {item.step}
                  </div>
                  <h3 className="headline-font text-xl font-semibold text-on-surface mb-2">{item.title}</h3>
                  <p className="text-on-surface-variant text-sm">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Live Map Preview */}
        <section className="py-20 bg-surface-container-low">
          <div className="max-w-7xl mx-auto px-4 md:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div>
                <span className="text-primary font-semibold text-sm uppercase tracking-wider">Real-Time Monitoring</span>
                <h2 className="headline-font text-3xl md:text-4xl font-bold text-on-surface mt-2 mb-6">
                  Community Pulse Map
                </h2>
                <p className="text-on-surface-variant text-lg mb-6">
                  Every report appears on our live map. See what&apos;s happening in your neighborhood - 
                  from potholes to health alerts. Complete transparency for the community.
                </p>
                <div className="space-y-4">
                  {[
                    { icon: "location_on", text: "Real-time report locations" },
                    { icon: "palette", text: "Color-coded by severity" },
                    { icon: "touch_app", text: "Click for full details" },
                    { icon: "sync", text: "Auto-updates every minute" },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-primary">{item.icon}</span>
                      <span className="text-on-surface">{item.text}</span>
                    </div>
                  ))}
                </div>
                <Link
                  href="/dashboard"
                  className="inline-flex items-center gap-2 mt-8 text-primary font-semibold hover:underline"
                >
                  Open Full Dashboard
                  <span className="material-symbols-outlined">arrow_forward</span>
                </Link>
              </div>
              <div className="h-[400px] rounded-2xl overflow-hidden shadow-2xl border border-outline-variant">
                <HomeMapSection />
              </div>
            </div>
          </div>
        </section>

        {/* Predictive Alerts Feature */}
        <section className="py-20 bg-gradient-to-br from-tertiary-container to-error-container/30">
          <div className="max-w-7xl mx-auto px-4 md:px-10">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
              <div className="order-2 lg:order-1">
                <div className="bg-white rounded-2xl p-6 shadow-xl">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="material-symbols-outlined text-error text-3xl">warning</span>
                    <div>
                      <p className="font-bold text-error">WEATHER ALERT</p>
                      <p className="text-sm text-on-surface-variant">Waterlogging Risk Detected</p>
                    </div>
                  </div>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-on-surface-variant">Expected Rainfall</span>
                      <span className="font-bold text-error">285mm</span>
                    </div>
                    <div className="h-3 bg-surface-container rounded-full overflow-hidden">
                      <div className="h-full bg-error rounded-full w-[85%]"></div>
                    </div>
                    <div className="flex justify-between text-xs text-on-surface-variant">
                      <span>0mm</span>
                      <span className="text-error font-semibold">Threshold: 245mm</span>
                    </div>
                    <div className="bg-error-container p-4 rounded-lg">
                      <p className="text-sm text-on-error-container font-semibold mb-2">Potential Health Risks:</p>
                      <div className="flex flex-wrap gap-2">
                        {["Dengue", "Malaria", "Cholera"].map((d) => (
                          <span key={d} className="px-2 py-1 bg-error/10 text-error text-xs rounded-full">
                            {d}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <div className="order-1 lg:order-2">
                <span className="text-tertiary font-semibold text-sm uppercase tracking-wider">Predictive AI</span>
                <h2 className="headline-font text-3xl md:text-4xl font-bold text-on-surface mt-2 mb-6">
                  Smart Weather Alerts
                </h2>
                <p className="text-on-surface-variant text-lg mb-6">
                  Our AI analyzes <strong>5 years of historical data</strong> to predict waterlogging 
                  and potential disease outbreaks. Get alerts before problems happen.
                </p>
                <div className="space-y-4">
                  {[
                    { icon: "history", text: "Analyzes historical waterlogging patterns" },
                    { icon: "coronavirus", text: "Predicts waterborne disease risks" },
                    { icon: "notifications_active", text: "Automatic community alerts" },
                    { icon: "tips_and_updates", text: "AI-generated precautions" },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3">
                      <span className="material-symbols-outlined text-tertiary">{item.icon}</span>
                      <span className="text-on-surface">{item.text}</span>
                    </div>
                  ))}
                </div>
                <Link
                  href="/alerts"
                  className="inline-flex items-center gap-2 mt-8 text-tertiary font-semibold hover:underline"
                >
                  View Alert System
                  <span className="material-symbols-outlined">arrow_forward</span>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Input Methods */}
        <section className="py-20 bg-white">
          <div className="max-w-7xl mx-auto px-4 md:px-10">
            <div className="text-center mb-16">
              <span className="text-primary font-semibold text-sm uppercase tracking-wider">Multiple Input Methods</span>
              <h2 className="headline-font text-3xl md:text-4xl font-bold text-on-surface mt-2">
                Report Your Way
              </h2>
              <p className="text-on-surface-variant mt-4 max-w-2xl mx-auto">
                We support multiple ways to report issues. Choose what works best for you.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  icon: "mic",
                  title: "Voice Input",
                  description: "Just speak naturally. Our AI converts your voice to text and extracts key information automatically.",
                  color: "bg-primary",
                  features: ["Real-time transcription", "Volume visualization", "Multi-language support"],
                },
                {
                  icon: "edit_note",
                  title: "Text Input",
                  description: "Type your report with helpful templates. AI auto-completes and suggests relevant details.",
                  color: "bg-secondary",
                  features: ["Quick templates", "Auto-categorization", "Spell correction"],
                },
                {
                  icon: "photo_camera",
                  title: "Photo Evidence",
                  description: "Upload photos of the issue. AI analyzes images to detect problem type and severity.",
                  color: "bg-tertiary",
                  features: ["Drag & drop upload", "Multiple photos", "Location from EXIF"],
                },
              ].map((method) => (
                <div key={method.title} className="bg-surface-container-low rounded-2xl p-6 hover:shadow-lg transition-all">
                  <div className={`${method.color} w-14 h-14 rounded-2xl flex items-center justify-center mb-4 text-white`}>
                    <span className="material-symbols-outlined text-2xl">{method.icon}</span>
                  </div>
                  <h3 className="headline-font text-xl font-semibold text-on-surface mb-2">{method.title}</h3>
                  <p className="text-on-surface-variant text-sm mb-4">{method.description}</p>
                  <ul className="space-y-2">
                    {method.features.map((f, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-on-surface-variant">
                        <span className="material-symbols-outlined text-primary text-sm">check</span>
                        {f}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="text-center mt-12">
              <Link
                href="/report"
                className="inline-flex items-center gap-2 bg-primary text-on-primary px-8 py-4 rounded-xl font-semibold hover:brightness-110 transition-all shadow-lg"
              >
                <span className="material-symbols-outlined">add</span>
                Try It Now
              </Link>
            </div>
          </div>
        </section>

        {/* Tech Stack */}
        <section className="py-16 bg-inverse-surface text-inverse-on-surface">
          <div className="max-w-7xl mx-auto px-4 md:px-10">
            <div className="text-center mb-10">
              <h2 className="headline-font text-2xl font-bold">Built With</h2>
            </div>
            <div className="flex flex-wrap justify-center items-center gap-8 md:gap-16">
              {[
                { name: "Gemma AI", icon: "smart_toy" },
                { name: "Next.js", icon: "code" },
                { name: "OpenStreetMap", icon: "map" },
                { name: "PostgreSQL", icon: "database" },
                { name: "Open-Meteo", icon: "cloud" },
              ].map((tech) => (
                <div key={tech.name} className="flex items-center gap-2 text-inverse-on-surface/80">
                  <span className="material-symbols-outlined">{tech.icon}</span>
                  <span className="font-medium">{tech.name}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <Footer />

      {/* Mobile FAB */}
      <Link
        href="/report"
        className="md:hidden fixed bottom-6 right-6 w-16 h-16 bg-primary text-on-primary rounded-full shadow-2xl flex items-center justify-center z-50 active:scale-90 transition-transform"
      >
        <span className="material-symbols-outlined text-3xl">add</span>
      </Link>
    </>
  );
}
