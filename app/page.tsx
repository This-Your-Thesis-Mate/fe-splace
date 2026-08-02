"use client";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Building2,
  Key,
  Wallet,
  Shield,
  Users,
  Zap,
  ArrowRight,
  CheckCircle2,
  BookOpen,
  Clock,
  GraduationCap,
  Hand,
  Laptop,
} from "lucide-react";
import Link from "next/link";
import Image from "next/image";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Image src="/icon-splace.png" alt="Splace Logo" width={32} height={32} className="h-8 w-8 object-contain" />
            <span className="text-xl font-bold">Splace</span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <Link
              href="#features"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Features
            </Link>
            <Link
              href="#benefit"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              Benefit
            </Link>
            <Link
              href="#about"
              className="text-sm text-muted-foreground hover:text-foreground transition-colors"
            >
              About
            </Link>
          </nav>
          <div className="flex items-center gap-3">
            <Button variant="ghost" asChild>
              <Link href="/login">Login</Link>
            </Button>
            <Button asChild>
              <Link href="/register">Get Started</Link>
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 md:py-32">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-6 text-balance">
            Bring Your Learning
            <br />
            <span className="text-primary">More Explosive</span>
          </h1>
          <p className="text-lg md:text-xl text-muted-foreground max-w-2xl mx-auto mb-10 text-pretty">
            Splace Classroom helps educators and institutions transform learning materials into engaging, AI-powered learning experiences. Faster, smarter, and more effective.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button size="lg" asChild>
              <Link href="/register">
                Start Free Trial
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* How Does it Work Section */}
      <section id="features" className="py-20 bg-slate-50/50">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center rounded-full border border-slate-200 bg-white px-5 py-1.5 text-sm font-semibold text-slate-800 shadow-xs mb-5">
              How Does it Work?
            </div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900 mb-4">
              Streamline Your Teaching Workflow
            </h2>
            <p className="text-base md:text-lg text-slate-500 max-w-2xl mx-auto mb-6 leading-relaxed">
              A simple and efficient workflow designed to support modern learning, no complex setup, no technical barriers.
            </p>
            <div className="w-12 h-1 bg-primary rounded-full mx-auto" />
          </div>

          {/* 2x2 Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Card 1 */}
            <div className="bg-[#f4f7fc] border border-slate-200/60 rounded-3xl p-8 overflow-hidden relative flex flex-col justify-between min-h-[380px] shadow-xs">
              <div>
                <div className="flex items-start gap-3.5 mb-3">
                  <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm shrink-0 mt-0.5 shadow-sm">
                    1
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 leading-snug">
                    Upload & Select Learning Materials
                  </h3>
                </div>
                <p className="text-slate-500 text-sm pl-12 leading-relaxed">
                  Lecturers upload modules or select existing course materials from the LMS.
                </p>
              </div>
              <div className="mt-8 -mb-10 -mx-8 pt-4 px-6 bg-white border-t border-slate-200/80 rounded-t-2xl shadow-xs text-xs font-sans">
                <div className="flex items-center gap-4 text-[11px] text-slate-500 pb-2 border-b border-slate-100">
                  <span className="font-semibold text-slate-800">Category 1</span>
                  <span>Category</span>
                  <span>Settings</span>
                  <span>Virtual Course</span>
                  <span className="text-slate-400">More ▾</span>
                </div>
                <div className="pt-3 pb-2 font-medium text-slate-800 text-xs">
                  Upload courses
                </div>
                <div className="bg-slate-50 border border-slate-200/60 rounded-lg p-3">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-medium text-slate-700 flex items-center gap-1">
                      <span className="text-slate-400">▾</span> General
                    </span>
                    <div className="flex items-center gap-1.5 text-[10px]">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-400"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                      <button className="bg-slate-200/80 text-slate-700 px-2 py-0.5 rounded text-[10px] font-medium">Choose a file...</button>
                    </div>
                  </div>
                  <div className="mt-3 border-2 border-dashed border-slate-200/80 rounded-lg p-5 flex flex-col items-center justify-center text-slate-400 bg-white">
                    <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-400 mb-1">
                      ↓
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 2 */}
            <div className="bg-[#f4f7fc] border border-slate-200/60 rounded-3xl p-8 overflow-hidden relative flex flex-col justify-between min-h-[380px] shadow-xs">
              <div>
                <div className="flex items-start gap-3.5 mb-3">
                  <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm shrink-0 mt-0.5 shadow-sm">
                    2
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 leading-snug">
                    AI Understands the Content
                  </h3>
                </div>
                <p className="text-slate-500 text-sm pl-12 leading-relaxed">
                  Splace Classroom analyzes the materials using AI to understand concepts, context, and learning objectives.
                </p>
              </div>
              <div className="mt-8 -mb-10 -mx-8 pt-4 px-6 bg-white border-t border-slate-200/80 rounded-t-2xl shadow-xs text-xs font-sans">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <span className="font-semibold text-slate-800 text-sm">Dashboard</span>
                  <span className="bg-slate-100 text-slate-500 text-[10px] px-2 py-0.5 rounded border border-slate-200/50">Reset page to default</span>
                </div>
                <div className="pt-2">
                  <button className="text-[11px] text-blue-600 font-medium flex items-center gap-1 mb-2.5">
                    + Add a block
                  </button>
                  <div className="bg-emerald-50 border border-emerald-200/80 rounded-lg p-2.5 flex items-center justify-between mb-2">
                    <span className="text-[11px] font-semibold text-emerald-900">Auto Upload</span>
                    <span className="text-[10px] bg-emerald-200/60 text-emerald-800 font-semibold px-2 py-0.5 rounded-full">Status: Enabled</span>
                  </div>
                  <div className="bg-amber-500 text-white text-[11px] font-semibold p-2 rounded-lg text-center shadow-xs">
                    API Output: Active
                  </div>
                </div>
              </div>
            </div>

            {/* Card 3 */}
            <div className="bg-[#f4f7fc] border border-slate-200/60 rounded-3xl p-8 overflow-hidden relative flex flex-col justify-between min-h-[380px] shadow-xs">
              <div>
                <div className="flex items-start gap-3.5 mb-3">
                  <div className="w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center font-bold text-sm shrink-0 mt-0.5 shadow-sm">
                    3
                  </div>
                  <h3 className="text-xl font-bold text-slate-900 leading-snug">
                    Smart Learning Assistance
                  </h3>
                </div>
                <p className="text-slate-500 text-sm pl-12 leading-relaxed">
                  Students use an AI chatbot, educators generate quizzes, and visually impaired learners access image-to-text annotations read aloud via TalkBack.
                </p>
              </div>
              <div className="mt-8 -mb-10 -mx-8 pt-4 px-6 bg-white border-t border-slate-200/80 rounded-t-2xl shadow-xs text-xs font-sans">
                <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                  <span className="font-semibold text-slate-800">Chatbot</span>
                  <div className="flex gap-1.5 text-[10px] text-slate-400">
                    <span>—</span>
                    <span>□</span>
                  </div>
                </div>
                <div className="py-3 text-center">
                  <h4 className="font-bold text-primary text-xs mb-0.5">Welcome to Chatbot</h4>
                  <p className="text-[10px] text-slate-400">Ask questions and search for course material</p>
                </div>
                <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200/60 mb-2">
                  <label className="text-[10px] font-medium text-slate-600 block mb-1">Select Course</label>
                  <div className="bg-white border border-slate-200 rounded px-2.5 py-1.5 text-[11px] text-slate-700 flex items-center justify-between shadow-xs">
                    <span>Algoritma dan Struktur Data</span>
                    <span className="text-slate-400 text-[9px]">▾</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Card 4 */}
            <div className="bg-primary text-white border border-primary/20 rounded-3xl p-8 overflow-hidden relative flex flex-col justify-between min-h-[380px] shadow-lg">
              <div>
                <div className="flex items-start gap-3.5 mb-3">
                  <div className="w-9 h-9 rounded-full bg-white text-primary flex items-center justify-center font-bold text-sm shrink-0 mt-0.5 shadow-sm">
                    4
                  </div>
                  <h3 className="text-xl font-bold text-white leading-snug">
                    Seamless LMS Integration
                  </h3>
                </div>
                <p className="text-white/90 text-sm pl-12 leading-relaxed">
                  All interactions work directly inside the LMS, supporting learning without changing existing systems.
                </p>
              </div>
              <div className="mt-8 -mb-10 -mx-8 pt-4 px-6 bg-slate-900/30 border-t border-white/20 rounded-t-2xl shadow-inner text-xs font-sans text-white backdrop-blur-xs">
                <div className="bg-white/10 rounded-lg p-3 border border-white/10 shadow-lg">
                  <div className="flex items-center justify-between pb-2 border-b border-white/10 text-[11px]">
                    <span className="font-semibold text-white">Dashboard</span>
                    <span className="text-[10px] bg-white/20 text-white px-2 py-0.5 rounded">Add a block</span>
                  </div>
                  <div className="mt-2 bg-white text-slate-900 rounded-lg p-2.5 shadow-xl">
                    <div className="font-bold text-xs border-b border-slate-100 pb-1 mb-1.5">Add a block</div>
                    <div className="space-y-1 text-[10px] text-slate-600">
                      <div className="p-1 rounded bg-slate-100 font-medium text-slate-900">General</div>
                      <div className="p-1">Calendar</div>
                      <div className="p-1">Comments</div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefit Section */}
      <section id="benefit" className="py-20 bg-white">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Header */}
          <div className="text-center mb-16">
            <div className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50/80 px-5 py-1 text-sm font-semibold text-slate-800 shadow-xs mb-5">
              Benefit
            </div>
            <h2 className="text-3xl md:text-5xl font-bold tracking-tight text-slate-900 mb-4 max-w-3xl mx-auto leading-tight">
              Intelligent content generation <br className="hidden md:block" />
              for <span className="text-primary">smarter learning</span>
            </h2>
            <div className="w-12 h-1 bg-primary rounded-full mx-auto mt-4" />
          </div>

          {/* Grid Layout: Left Benefits List, Right Image */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Column: Benefits List & CTA */}
            <div className="lg:col-span-6 space-y-7">
              {/* Item 1 */}
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center shrink-0 shadow-md">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">
                    Enhance Learning, Not Just Manage Courses
                  </h3>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Move beyond administrative LMS functions with AI that actively supports the learning process.
                  </p>
                </div>
              </div>

              {/* Item 2 */}
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center shrink-0 shadow-md">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">
                    Save Time for Educators
                  </h3>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Automatically generate quizzes and reduce manual work in preparing assessments.
                  </p>
                </div>
              </div>

              {/* Item 3 */}
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center shrink-0 shadow-md">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">
                    Focused & Reliable Learning for Students
                  </h3>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Students ask questions through an AI chatbot that responds strictly based on course materials.
                  </p>
                </div>
              </div>

              {/* Item 4 */}
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center shrink-0 shadow-md">
                  <Hand className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">
                    Inclusive Learning for All
                  </h3>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Visually impaired students access image based content through descriptive text read aloud by TalkBack.
                  </p>
                </div>
              </div>

              {/* Item 5 */}
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center shrink-0 shadow-md">
                  <Laptop className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 mb-1">
                    Seamless LMS Integration
                  </h3>
                  <p className="text-sm text-slate-500 leading-relaxed">
                    Works directly inside your existing LMS without changing workflows or systems.
                  </p>
                </div>
              </div>

              {/* CTA Button */}
              <div className="pt-4">
                <Button size="lg" className="rounded-full bg-primary text-white px-8 font-semibold shadow-md hover:bg-primary/90" asChild>
                  <Link href="/register">Try Now!</Link>
                </Button>
              </div>
            </div>

            {/* Right Column: Hero Image */}
            <div className="lg:col-span-6 relative">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl border border-slate-200/60 aspect-4/5 max-w-md mx-auto lg:max-w-none">
                <Image
                  src="/benefit_laptop_workspace.png"
                  alt="Intelligent content generation for smarter learning"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 100vw, 50vw"
                  priority
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-12">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Image src="/icon-splace.png" alt="Splace Logo" width={24} height={24} className="h-6 w-6 object-contain" />
              <span className="font-semibold">Splace</span>
            </div>
            <p className="text-sm text-muted-foreground">
              &copy; 2026 Splace. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
