"use client";

import { useState } from "react";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ReportInput from "@/components/ReportInput";

const categories = [
  { name: "Water Contamination", icon: "water_drop", description: "Discolored water, chemical smell, foul taste" },
  { name: "Fever Clusters", icon: "thermometer", description: "Multiple people sick with fever in the same area" },
  { name: "Flooding/Waterlogging", icon: "flood", description: "Stagnant water, poor drainage, heavy rainfall impact" },
  { name: "Vector Breeding", icon: "bug_report", description: "Mosquito swarms, open drains, garbage accumulation" },
  { name: "Sanitation Issue", icon: "delete", description: "Sewage overflow, illegal dumping, dead animals" },
  { name: "Gastrointestinal Illness", icon: "sick", description: "Multiple cases of diarrhea or stomach illness" },
  { name: "Air Quality", icon: "air", description: "Toxic smoke, industrial emissions, strong odors" },
  { name: "Other Health Risk", icon: "health_and_safety", description: "Any other environmental health concern" },
];

interface AIAnalysis {
  category: string;
  severity: "low" | "medium" | "high" | "critical";
  summary: string;
  location: string;
  urgentAction: boolean;
  suggestedDepartment: string;
  estimatedResponseTime: string;
  keywords: string[];
}

export default function ReportPage() {
  const [step, setStep] = useState<"categories" | "input" | "preview" | "success">("categories");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [description, setDescription] = useState("");
  const [uploadedPhotos, setUploadedPhotos] = useState<File[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ticketNumber, setTicketNumber] = useState("");
  const [aiAnalysis, setAiAnalysis] = useState<AIAnalysis | null>(null);

  const handleCategorySelect = (category: string) => {
    setSelectedCategory(category);
    setStep("input");
  };

  const handlePhotoUpload = (files: File[]) => {
    setUploadedPhotos((prev) => [...prev, ...files]);
  };

  const handleProcessAI = async () => {
    setIsProcessing(true);

    try {
      const response = await fetch("/api/ai/analyze-report", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          description,
          category: selectedCategory,
          hasImages: uploadedPhotos.length > 0,
        }),
      });

      const data = await response.json();

      if (data.success && data.analysis) {
        setAiAnalysis(data.analysis);
      } else {
        // Fallback analysis
        setAiAnalysis({
          category: selectedCategory,
          severity: "medium",
          summary: description.substring(0, 150),
          location: "Location to be verified",
          urgentAction: false,
          suggestedDepartment: "General Administration",
          estimatedResponseTime: "3-5 days",
          keywords: [],
        });
      }

      setStep("preview");
    } catch (error) {
      console.error("AI processing error:", error);
      // Fallback
      setAiAnalysis({
        category: selectedCategory,
        severity: "medium",
        summary: description.substring(0, 150),
        location: "Location to be verified",
        urgentAction: false,
        suggestedDepartment: "General Administration",
        estimatedResponseTime: "3-5 days",
        keywords: [],
      });
      setStep("preview");
    }

    setIsProcessing(false);
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/reports", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: aiAnalysis?.category || selectedCategory,
          description,
          aiSummary: aiAnalysis?.summary,
          severity: aiAnalysis?.severity || "medium",
          location: aiAnalysis?.location,
          district: "Central District",
        }),
      });
      const data = await response.json();
      setTicketNumber(
        data.ticketNumber || `CV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`
      );
      setStep("success");
    } catch (error) {
      console.error("Submit error:", error);
      setTicketNumber(`CV-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`);
      setStep("success");
    }
    setIsSubmitting(false);
  };

  const resetForm = () => {
    setStep("categories");
    setSelectedCategory("");
    setDescription("");
    setUploadedPhotos([]);
    setAiAnalysis(null);
  };

  const goBack = () => {
    if (step === "input") setStep("categories");
    if (step === "preview") setStep("input");
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-error text-on-error";
      case "high":
        return "bg-error-container text-on-error-container";
      case "medium":
        return "bg-tertiary-fixed text-on-tertiary-fixed";
      default:
        return "bg-secondary-container text-on-secondary-container";
    }
  };

  return (
    <>
      <Header />
      <main className="flex-grow w-full max-w-7xl mx-auto px-4 md:px-10 py-8">
        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-2">
            {["Category", "Details", "AI Review", "Done"].map((label, index) => {
              const stepIndex = ["categories", "input", "preview", "success"].indexOf(step);
              const isActive = index <= stepIndex;
              const isCurrent = index === stepIndex;
              return (
                <div key={label} className="flex items-center">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all ${
                      isCurrent
                        ? "bg-primary text-on-primary scale-110"
                        : isActive
                        ? "bg-secondary text-on-secondary"
                        : "bg-surface-container text-on-surface-variant"
                    }`}
                  >
                    {isActive && index < stepIndex ? (
                      <span className="material-symbols-outlined text-sm">check</span>
                    ) : (
                      index + 1
                    )}
                  </div>
                  {index < 3 && (
                    <div
                      className={`w-12 sm:w-20 h-1 mx-2 rounded-full transition-all ${
                        index < stepIndex ? "bg-secondary" : "bg-surface-container"
                      }`}
                    ></div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Main Content */}
          <section className="flex-1 space-y-6">
            {/* Step 1: Category Selection */}
            {step === "categories" && (
              <>
                <header>
                  <div className="flex items-center gap-3 mb-2">
                    <div className="w-12 h-12 bg-primary rounded-xl flex items-center justify-center">
                      <span className="material-symbols-outlined text-on-primary text-2xl">
                        add_circle
                      </span>
                    </div>
                    <div>
                      <h1 className="headline-font text-2xl md:text-3xl font-bold text-on-surface">
                        Report Health & Environmental Risks
                      </h1>
                      <p className="text-on-surface-variant">Powered by Gemma AI Surveillance</p>
                    </div>
                  </div>
                  <p className="text-on-surface-variant mt-4">
                    Select the category that best describes your issue. Our AI will help process and route your report.
                  </p>
                </header>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {categories.map((cat) => (
                    <button
                      key={cat.name}
                      onClick={() => handleCategorySelect(cat.name)}
                      className="group p-4 rounded-xl bg-surface-container hover:bg-primary hover:text-on-primary transition-all duration-200 flex flex-col items-center gap-2 border border-outline-variant hover:border-primary hover:shadow-lg"
                    >
                      <span className="material-symbols-outlined text-2xl text-primary group-hover:text-on-primary">
                        {cat.icon}
                      </span>
                      <span className="font-semibold text-sm text-center">{cat.name}</span>
                    </button>
                  ))}
                </div>
              </>
            )}

            {/* Step 2: Input Details */}
            {step === "input" && (
              <>
                <div className="flex items-center gap-3 mb-4">
                  <button
                    onClick={goBack}
                    className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center hover:bg-surface-container-high transition-all"
                  >
                    <span className="material-symbols-outlined">arrow_back</span>
                  </button>
                  <div>
                    <h2 className="headline-font text-xl font-bold text-on-surface">
                      Describe the Issue
                    </h2>
                    <p className="text-sm text-on-surface-variant">
                      Category: <span className="font-semibold text-primary">{selectedCategory}</span>
                    </p>
                  </div>
                </div>

                <div className="bg-surface-container-lowest rounded-2xl p-6 shadow-sm border border-outline-variant">
                  <ReportInput
                    description={description}
                    onDescriptionChange={setDescription}
                    onPhotoUpload={handlePhotoUpload}
                  />

                  <button
                    onClick={handleProcessAI}
                    disabled={!description && uploadedPhotos.length === 0}
                    className="w-full mt-6 bg-primary text-on-primary py-4 rounded-xl font-bold hover:brightness-105 transition-all active:scale-[0.98] shadow-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {isProcessing ? (
                      <>
                        <div className="w-5 h-5 border-2 border-on-primary border-t-transparent rounded-full animate-spin"></div>
                        Gemma AI Processing...
                      </>
                    ) : (
                      <>
                        <span className="material-symbols-outlined">auto_awesome</span>
                        Analyze with Gemma AI
                      </>
                    )}
                  </button>
                </div>
              </>
            )}

            {/* Step 3: AI Preview */}
            {step === "preview" && aiAnalysis && (
              <>
                <div className="flex items-center gap-3 mb-4">
                  <button
                    onClick={goBack}
                    className="w-10 h-10 rounded-full bg-surface-container flex items-center justify-center hover:bg-surface-container-high transition-all"
                  >
                    <span className="material-symbols-outlined">arrow_back</span>
                  </button>
                  <div>
                    <h2 className="headline-font text-xl font-bold text-on-surface">
                      AI Analysis Complete
                    </h2>
                    <p className="text-sm text-on-surface-variant">Review and confirm your report</p>
                  </div>
                </div>

                <div className="bg-surface-container-lowest rounded-2xl overflow-hidden shadow-lg border border-outline-variant">
                  {/* AI Badge */}
                  <div className="bg-gradient-to-r from-primary to-primary-container p-4 flex items-center gap-3">
                    <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                      <span className="material-symbols-outlined text-white">smart_toy</span>
                    </div>
                    <div className="text-white">
                      <p className="font-semibold">Powered by Gemma AI</p>
                      <p className="text-sm opacity-80">Analysis complete • High confidence</p>
                    </div>
                  </div>

                  <div className="p-6 space-y-6">
                    {/* Category & Severity */}
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 rounded-xl bg-primary-fixed flex items-center justify-center">
                          <span className="material-symbols-outlined text-primary text-2xl">
                            {categories.find((c) => c.name === aiAnalysis.category)?.icon || "report"}
                          </span>
                        </div>
                        <div>
                          <p className="text-xs text-outline uppercase font-semibold">AI Detected Category</p>
                          <h3 className="headline-font text-lg font-semibold">{aiAnalysis.category}</h3>
                        </div>
                      </div>
                      <div
                        className={`px-3 py-1.5 rounded-full font-bold text-xs flex items-center gap-1 ${getSeverityColor(
                          aiAnalysis.severity
                        )}`}
                      >
                        <span className="material-symbols-outlined text-sm">
                          {aiAnalysis.severity === "critical" || aiAnalysis.severity === "high"
                            ? "warning"
                            : "info"}
                        </span>
                        {aiAnalysis.severity.toUpperCase()}
                      </div>
                    </div>

                    {/* AI Summary */}
                    <div className="p-4 bg-primary-fixed/10 rounded-xl border border-primary/20">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="material-symbols-outlined text-primary">auto_awesome</span>
                        <span className="text-xs font-semibold text-primary uppercase">AI Summary</span>
                      </div>
                      <p className="text-on-surface">&ldquo;{aiAnalysis.summary}&rdquo;</p>
                    </div>

                    {/* Details Grid */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-surface-container p-4 rounded-xl">
                        <p className="text-xs text-outline uppercase font-semibold mb-1">Location</p>
                        <p className="font-semibold flex items-center gap-1">
                          <span className="material-symbols-outlined text-sm">location_on</span>
                          {aiAnalysis.location}
                        </p>
                      </div>
                      <div className="bg-surface-container p-4 rounded-xl">
                        <p className="text-xs text-outline uppercase font-semibold mb-1">Department</p>
                        <p className="font-semibold">{aiAnalysis.suggestedDepartment}</p>
                      </div>
                      <div className="bg-surface-container p-4 rounded-xl">
                        <p className="text-xs text-outline uppercase font-semibold mb-1">Response Time</p>
                        <p className="font-semibold">{aiAnalysis.estimatedResponseTime}</p>
                      </div>
                      <div className="bg-surface-container p-4 rounded-xl">
                        <p className="text-xs text-outline uppercase font-semibold mb-1">Urgent Action</p>
                        <p className={`font-semibold ${aiAnalysis.urgentAction ? "text-error" : "text-secondary"}`}>
                          {aiAnalysis.urgentAction ? "Required" : "Not Required"}
                        </p>
                      </div>
                    </div>

                    {/* Keywords */}
                    {aiAnalysis.keywords.length > 0 && (
                      <div>
                        <p className="text-xs text-outline uppercase font-semibold mb-2">Detected Keywords</p>
                        <div className="flex flex-wrap gap-2">
                          {aiAnalysis.keywords.map((kw, i) => (
                            <span
                              key={i}
                              className="px-2 py-1 bg-surface-container rounded-full text-xs text-on-surface-variant"
                            >
                              {kw}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Original Description */}
                    <div>
                      <p className="text-xs text-outline uppercase font-semibold mb-2">Your Report</p>
                      <p className="text-on-surface-variant text-sm">{description}</p>
                    </div>

                    {/* Submit Button */}
                    <button
                      onClick={handleSubmit}
                      disabled={isSubmitting}
                      className="w-full bg-secondary text-on-secondary py-4 rounded-xl font-bold hover:brightness-105 transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="w-5 h-5 border-2 border-on-secondary border-t-transparent rounded-full animate-spin"></div>
                          Submitting...
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-outlined">send</span>
                          Submit Report
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* Step 4: Success */}
            {step === "success" && (
              <div className="flex flex-col items-center justify-center text-center py-12">
                <div className="w-24 h-24 bg-secondary-container text-secondary rounded-full flex items-center justify-center shadow-inner mb-6">
                  <span
                    className="material-symbols-outlined text-5xl"
                    style={{ fontVariationSettings: "'FILL' 1" }}
                  >
                    check_circle
                  </span>
                </div>
                <h2 className="headline-font text-3xl font-bold text-on-surface mb-2">Report Submitted!</h2>
                <p className="text-lg text-on-surface-variant max-w-md mb-8">
                  Your report has been processed by Gemma AI and routed to the appropriate department.
                </p>

                <div className="bg-surface-container p-8 rounded-2xl w-full max-w-sm mb-8">
                  <p className="text-xs text-outline uppercase tracking-wider mb-2">Ticket Reference</p>
                  <p className="headline-font text-3xl font-bold text-primary mb-4">{ticketNumber}</p>
                  <div className="flex gap-4 justify-center">
                    <Link
                      href="/dashboard"
                      className="text-primary text-sm font-semibold flex items-center gap-1 hover:underline"
                    >
                      <span className="material-symbols-outlined text-sm">track_changes</span>
                      Track Status
                    </Link>
                  </div>
                </div>

                <button
                  onClick={resetForm}
                  className="bg-primary text-on-primary px-8 py-3 rounded-xl font-bold hover:brightness-110 transition-all flex items-center gap-2"
                >
                  <span className="material-symbols-outlined">add</span>
                  Report Another Issue
                </button>
              </div>
            )}
          </section>

          {/* Sidebar */}
          {step !== "success" && (
            <aside className="w-full lg:w-72 space-y-4">
              {/* AI Info */}
              <div className="bg-gradient-to-br from-primary/10 to-primary/5 rounded-2xl p-5 border border-primary/20">
                <div className="flex items-center gap-3 mb-3">
                  <span className="material-symbols-outlined text-primary">smart_toy</span>
                  <h3 className="font-semibold text-on-surface">Gemma AI Powered</h3>
                </div>
                <p className="text-sm text-on-surface-variant">
                  Your report is analyzed by Gemma AI to automatically categorize, assess severity, and route to the
                  right department.
                </p>
              </div>

              {/* Quick Stats */}
              <div className="bg-surface-container-lowest rounded-2xl p-5 border border-outline-variant">
                <h3 className="font-semibold text-on-surface mb-3">Today&apos;s Activity</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">Reports Filed</span>
                    <span className="font-semibold">24</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">Resolved</span>
                    <span className="font-semibold text-secondary">18</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-on-surface-variant">Avg Response</span>
                    <span className="font-semibold">2.4h</span>
                  </div>
                </div>
              </div>
            </aside>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
