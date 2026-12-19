"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Mail, User, ShieldCheck, Clock, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function ProfilePage() {
  return (
    <main className="mx-auto max-w-4xl px-4 py-8 space-y-8">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="rounded-2xl border border-orange-100 bg-gradient-to-r from-orange-50 to-pink-50 p-8 shadow-lg"
      >
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-white flex items-center justify-center text-orange-600 text-2xl font-bold shadow-lg">
            U
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-800">Your Profile</h1>
            <p className="text-orange-700 text-sm">unknown.h.timeverse@gmail.com</p>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-4">
          {[
            {
              icon: User,
              label: "Account",
              value: "unknown.h.timeverse@gmail.com",
              color: "text-orange-600",
            },
            {
              icon: ShieldCheck,
              label: "Email verified",
              value: "Yes",
              color: "text-green-600",
            },
            {
              icon: Clock,
              label: "Member since",
              value: "Dec 2026",
              color: "text-purple-600",
            },
            {
              icon: Mail,
              label: "Notifications",
              value: "On",
              color: "text-blue-600",
            },
          ].map((item) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="rounded-lg border border-slate-100 bg-white p-4 flex items-center gap-4"
            >
              <div className={`p-2 rounded-lg ${item.color} bg-${item.color.split("-")[0]}-50 flex items-center justify-center`}>
                <item.icon className="h-5 w-5" aria-hidden />
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-semibold">{item.label}</p>
                <p className="text-sm font-medium text-slate-700">{item.value}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-2">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-slate-800">Account Settings</h2>
            <Button variant="outline" size="sm">Save changes</Button>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100">
              <span className="text-sm text-slate-600">Email notifications</span>
              <Button variant="outline" size="sm" className="h-7 px-3">
                On
              </Button>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100">
              <span className="text-sm text-slate-600">Marketing emails</span>
              <Button variant="outline" size="sm" className="h-7 px-3">
                Off
              </Button>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-orange-100 bg-orange-50">
              <span className="text-sm text-orange-800 font-medium">Delete account</span>
              <Button variant="outline" size="sm" className="text-red-600 border-red-200 hover:bg-red-50">
                Delete
              </Button>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-bold text-slate-800">Past Analyses</h2>
            <Link href="/history" className="text-sm font-medium text-orange-600 hover:underline">
              View all
            </Link>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-slate-400" aria-hidden />
                <div>
                  <p className="text-sm font-medium text-slate-700">Backend Developer</p>
                  <p className="text-xs text-slate-500">Resume upload · Today</p>
                </div>
              </div>
              <span className="text-sm font-bold text-orange-600">44/100</span>
            </div>
            <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-slate-400" aria-hidden />
                <div>
                  <p className="text-sm font-medium text-slate-700">Android Developer</p>
                  <p className="text-xs text-slate-500">Resume upload · Yesterday</p>
                </div>
              </div>
              <span className="text-sm font-bold text-orange-600">36/100</span>
            </div>
          </div>
        </motion.div>
      </div>
    </main>
  );
}
