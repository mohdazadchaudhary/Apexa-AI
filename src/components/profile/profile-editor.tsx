"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import {
  Camera,
  Code2,
  CheckCircle2,
  FileUp,
  BriefcaseBusiness,
  Globe,
  Loader2,
  Monitor,
  Moon,
  MapPin,
  Phone,
  Sun,
  X,
  UserRound,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type ThemeChoice = "light" | "dark" | "system";

export interface ProfileValues {
  fullName: string;
  headline: string;
  phone: string;
  location: string;
  linkedinUrl: string;
  githubUrl: string;
  stackoverflowUrl: string;
  instagramUrl: string;
  xUrl: string;
  websiteUrl: string;
}

interface ImportedFields {
  fullName?: string;
  phone?: string;
  location?: string;
  links?: {
    linkedin?: string;
    github?: string;
    stackoverflow?: string;
    instagram?: string;
    x?: string;
    website?: string;
  };
}

const THEMES: { value: ThemeChoice; label: string; Icon: typeof Sun }[] = [
  { value: "light", label: "Light", Icon: Sun },
  { value: "dark", label: "Dark", Icon: Moon },
  { value: "system", label: "System", Icon: Monitor },
];

function currentTheme(): ThemeChoice {
  if (typeof window === "undefined") return "system";
  try {
    const stored = window.localStorage.getItem("theme");
    return stored === "light" || stored === "dark" ? stored : "system";
  } catch {
    return "system";
  }
}

const SOCIAL_FIELDS: {
  key: keyof ProfileValues;
  label: string;
  placeholder: string;
  Icon: typeof Globe;
}[] = [
  { key: "linkedinUrl", label: "LinkedIn", placeholder: "https://linkedin.com/in/...", Icon: BriefcaseBusiness },
  { key: "githubUrl", label: "GitHub", placeholder: "https://github.com/...", Icon: Code2 },
  { key: "stackoverflowUrl", label: "Stack Overflow", placeholder: "https://stackoverflow.com/users/...", Icon: Code2 },
  { key: "instagramUrl", label: "Instagram", placeholder: "https://instagram.com/...", Icon: Camera },
  { key: "xUrl", label: "X (Twitter)", placeholder: "https://x.com/...", Icon: X },
  { key: "websiteUrl", label: "Website / Portfolio", placeholder: "https://...", Icon: Globe },
];

export function ProfileEditor({
  initial,
  email,
  avatarUrl: initialAvatarUrl,
}: {
  initial: ProfileValues;
  email: string;
  avatarUrl: string | null;
}) {
  const [values, setValues] = useState<ProfileValues>(initial);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(initialAvatarUrl);
  const [saving, setSaving] = useState(false);
  const [importing, setImporting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [status, setStatus] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [theme, setTheme] = useState<ThemeChoice>(currentTheme);
  const avatarInput = useRef<HTMLInputElement>(null);
  const resumeInput = useRef<HTMLInputElement>(null);

  const initialLetter = (values.fullName || email).charAt(0).toUpperCase();

  function set<K extends keyof ProfileValues>(key: K, value: string) {
    setValues((prev) => ({ ...prev, [key]: value }));
  }

  async function save() {
    setSaving(true);
    setStatus(null);
    try {
      const response = await fetch("/api/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      const payload = (await response.json()) as { error?: { message?: string } };
      if (!response.ok) throw new Error(payload.error?.message ?? "Could not save your profile.");
      setStatus({ kind: "ok", text: "Profile saved." });
    } catch (error) {
      setStatus({
        kind: "error",
        text: error instanceof Error ? error.message : "Could not save your profile.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function importFromResume(file: File) {
    setImporting(true);
    setStatus(null);
    try {
      const body = new FormData();
      body.set("resume", file);
      const response = await fetch("/api/profile/import", { method: "POST", body });
      const payload = (await response.json()) as { fields?: ImportedFields; error?: { message?: string } };
      if (!response.ok || !payload.fields) {
        throw new Error(payload.error?.message ?? "Could not read that resume.");
      }
      const fields = payload.fields;
      setValues((prev) => ({
        ...prev,
        fullName: fields.fullName ?? prev.fullName,
        phone: fields.phone ?? prev.phone,
        location: fields.location ?? prev.location,
        linkedinUrl: fields.links?.linkedin ?? prev.linkedinUrl,
        githubUrl: fields.links?.github ?? prev.githubUrl,
        stackoverflowUrl: fields.links?.stackoverflow ?? prev.stackoverflowUrl,
        instagramUrl: fields.links?.instagram ?? prev.instagramUrl,
        xUrl: fields.links?.x ?? prev.xUrl,
        websiteUrl: fields.links?.website ?? prev.websiteUrl,
      }));
      setStatus({ kind: "ok", text: "Details imported - review them and save." });
    } catch (error) {
      setStatus({
        kind: "error",
        text: error instanceof Error ? error.message : "Could not read that resume.",
      });
    } finally {
      setImporting(false);
      if (resumeInput.current) resumeInput.current.value = "";
    }
  }

  async function uploadAvatar(file: File) {
    setUploading(true);
    setStatus(null);
    try {
      const body = new FormData();
      body.set("avatar", file);
      const response = await fetch("/api/profile/avatar", { method: "POST", body });
      const payload = (await response.json()) as { avatarUrl?: string; error?: { message?: string } };
      if (!response.ok || !payload.avatarUrl) {
        throw new Error(payload.error?.message ?? "Could not upload the photo.");
      }
      setAvatarUrl(payload.avatarUrl);
      setStatus({ kind: "ok", text: "Photo updated." });
    } catch (error) {
      setStatus({
        kind: "error",
        text: error instanceof Error ? error.message : "Could not upload the photo.",
      });
    } finally {
      setUploading(false);
      if (avatarInput.current) avatarInput.current.value = "";
    }
  }

  function applyTheme(choice: ThemeChoice) {
    setTheme(choice);
    try {
      if (choice === "system") {
        window.localStorage.setItem("theme", "system");
        const dark = window.matchMedia("(prefers-color-scheme: dark)").matches;
        document.documentElement.classList.toggle("dark", dark);
        document.documentElement.classList.toggle("light", !dark);
      } else {
        window.localStorage.setItem("theme", choice);
        document.documentElement.classList.toggle("dark", choice === "dark");
        document.documentElement.classList.toggle("light", choice === "light");
      }
    } catch {
      // private mode - ignore
    }
  }

  return (
    <div className="space-y-6" suppressHydrationWarning>
      {/* Photo + identity */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative">
          {avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element -- user-provided remote avatar
            <img
              src={avatarUrl}
              alt="Your profile photo"
              className="h-20 w-20 rounded-2xl border border-border object-cover"
            />
          ) : (
            <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary/10 text-2xl font-bold text-primary">
              {initialLetter}
            </div>
          )}
          <input
            ref={avatarInput}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            className="sr-only"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void uploadAvatar(file);
            }}
          />
        </div>
        <div className="space-y-1">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => avatarInput.current?.click()}
            disabled={uploading}
          >
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <Camera className="h-4 w-4" aria-hidden />}
            {uploading ? "Uploading..." : "Change photo"}
          </Button>
          <p className="text-xs text-muted-foreground">PNG, JPEG or WebP, max 2 MB.</p>
        </div>
      </div>

      {/* Import from resume */}
      <div className="rounded-xl border border-border bg-background/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-sm font-medium">Import details from a resume</p>
            <p className="text-xs text-muted-foreground">
              Reads name, phone, location and social links locally - the file is not sent to any AI.
            </p>
          </div>
          <div>
            <input
              ref={resumeInput}
              type="file"
              accept=".pdf,.docx"
              className="sr-only"
              onChange={(event) => {
                const file = event.target.files?.[0];
                if (file) void importFromResume(file);
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => resumeInput.current?.click()}
              disabled={importing}
            >
              {importing ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden /> : <FileUp className="h-4 w-4" aria-hidden />}
              {importing ? "Reading..." : "Upload resume"}
            </Button>
          </div>
        </div>
      </div>

      {/* Fields */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="fullName">
            <UserRound className="mr-1 inline h-3.5 w-3.5" aria-hidden /> Full name
          </Label>
          <Input id="fullName" value={values.fullName} onChange={(e) => set("fullName", e.target.value)} placeholder="e.g. Mohd Azad Chaudhary" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="headline">Headline</Label>
          <Input id="headline" value={values.headline} onChange={(e) => set("headline", e.target.value)} placeholder="e.g. Android Engineer" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="email">Email</Label>
          <Input id="email" value={email} disabled readOnly />
          <p className="text-xs text-muted-foreground">Your sign-in email cannot be changed here.</p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="phone">
            <Phone className="mr-1 inline h-3.5 w-3.5" aria-hidden /> Phone
          </Label>
          <Input id="phone" value={values.phone} onChange={(e) => set("phone", e.target.value)} placeholder="+91 98765 43210" />
        </div>
        <div className="space-y-1.5 sm:col-span-2">
          <Label htmlFor="location">
            <MapPin className="mr-1 inline h-3.5 w-3.5" aria-hidden /> Location
          </Label>
          <Input id="location" value={values.location} onChange={(e) => set("location", e.target.value)} placeholder="e.g. Pune, Maharashtra" />
        </div>

        {SOCIAL_FIELDS.map(({ key, label, placeholder, Icon }) => (
          <div key={key} className="space-y-1.5">
            <Label htmlFor={key}>
              <Icon className="mr-1 inline h-3.5 w-3.5" aria-hidden /> {label}
            </Label>
            <Input
              id={key}
              value={values[key]}
              onChange={(e) => set(key, e.target.value)}
              placeholder={placeholder}
              inputMode="url"
            />
          </div>
        ))}
      </div>

      {/* Theme */}
      <div className="space-y-2">
        <Label>Theme</Label>
        <div role="radiogroup" aria-label="Theme" className="grid max-w-sm grid-cols-3 gap-1 rounded-xl bg-secondary p-1">
          {THEMES.map(({ value, label, Icon }) => (
            <button
              key={value}
              type="button"
              role="radio"
              aria-checked={theme === value}
              onClick={() => applyTheme(value)}
              className={`relative flex items-center justify-center gap-1.5 rounded-lg px-2 py-1.5 text-sm font-medium transition-colors duration-[var(--motion-fast)] cursor-pointer ${
                theme === value ? "text-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {theme === value && (
                <motion.span
                  layoutId="profile-theme-indicator"
                  className="absolute inset-0 z-0 rounded-lg bg-card shadow-xs"
                  transition={{ type: "spring", stiffness: 420, damping: 34 }}
                  aria-hidden
                />
              )}
              <span className="relative z-10 inline-flex items-center gap-1.5">
              <Icon className="h-3.5 w-3.5" aria-hidden />
              {label}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="button" onClick={save} disabled={saving}>
          {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          {saving ? "Saving..." : "Save profile"}
        </Button>
        {status && (
          <p
            role={status.kind === "error" ? "alert" : "status"}
            className={`flex items-center gap-1.5 text-sm ${status.kind === "error" ? "text-destructive" : "text-primary"}`}
          >
            {status.kind === "ok" && <CheckCircle2 className="h-4 w-4" aria-hidden />}
            {status.text}
          </p>
        )}
      </div>
    </div>
  );
}
