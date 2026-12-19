"use client";

import { motion } from "framer-motion";
import { Mail, Phone, MapPin, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export default function ContactPage() {
  return (
    <main className="mx-auto max-w-5xl px-4 py-8 space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col items-center gap-4 text-center pb-8"
      >
        <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center shadow-lg shadow-orange-200">
          <Mail className="h-8 w-8 text-white" aria-hidden />
        </div>
        <h1 className="text-3xl font-bold text-slate-800">Contact Us</h1>
        <p className="text-slate-600 max-w-md">
          Got questions, feedback or need help? We&#39;d love to hear from you.
        </p>
      </motion.div>

      <div className="grid gap-8 md:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-6"
        >
          <h2 className="text-lg font-bold text-slate-800">Get in touch</h2>
          <div className="space-y-5">
            <div className="flex items-start gap-4">
              <MapPin className="h-5 w-5 text-orange-600 mt-0.5 shrink-0" aria-hidden />
              <div>
                <p className="text-sm font-medium text-slate-800">Apexa AI Resume Analyzer</p>
                <p className="text-sm text-slate-500">PS-08 Hackathon Project</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Mail className="h-5 w-5 text-orange-600 mt-0.5 shrink-0" aria-hidden />
              <div>
                <p className="text-sm font-medium text-slate-800">Email</p>
                <a href="mailto:support@apexa.ai" className="text-sm text-orange-600 hover:underline">
                  support@apexa.ai
                </a>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <Phone className="h-5 w-5 text-orange-600 mt-0.5 shrink-0" aria-hidden />
              <div>
                <p className="text-sm font-medium text-slate-800">Phone</p>
                <a href="tel:+919876543210" className="text-sm text-orange-600 hover:underline">
                  +91 98765 43210
                </a>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
            <h3 className="text-sm font-bold text-slate-800 mb-3">Follow us</h3>
            <div className="flex gap-4">
              <a href="#" className="text-slate-400 hover:text-orange-600">
                GitHub
              </a>
              <a href="#" className="text-slate-400 hover:text-orange-600">
                LinkedIn
              </a>
              <a href="#" className="text-slate-400 hover:text-orange-600">
                Twitter
              </a>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm"
        >
          <h2 className="text-lg font-bold text-slate-800 mb-4">Send us a message</h2>
          <form className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 block">Name</label>
              <Input
                placeholder="Your name"
                className="border-slate-200 focus:border-orange-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 block">Email</label>
              <Input
                placeholder="you@example.com"
                type="email"
                className="border-slate-200 focus:border-orange-500"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-slate-700 block">Message</label>
              <Textarea
                placeholder="How can we help?"
                rows={4}
                className="border-slate-200 focus:border-orange-500"
              />
            </div>
            <Button type="submit" className="w-full bg-orange-600 hover:bg-orange-700">
              Send message <ArrowRight className="ml-2 h-4 w-4" aria-hidden />
            </Button>
          </form>
        </motion.div>
      </div>
    </main>
  );
}
