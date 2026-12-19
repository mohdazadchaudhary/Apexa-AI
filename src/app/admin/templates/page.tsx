"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

interface Template {
  id: string;
  name: string;
  description: string;
  category: string;
  is_published: boolean;
  version: number;
  updated_at: string;
}

type Kind = "resume" | "cover";

export default function AdminTemplatesPage() {
  const [kind, setKind] = useState<Kind>("resume");
  const [templates, setTemplates] = useState<Template[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({ name: "", description: "", category: "professional", templateData: "{}" });
  const [creating, setCreating] = useState(false);

  async function load(currentKind: Kind) {
    try {
      const response = await fetch(`/api/admin/templates/${currentKind}`);
      const payload = (await response.json()) as Template[] | { error?: { message?: string } };
      if (!response.ok) throw new Error((payload as { error?: { message?: string } }).error?.message ?? "Failed to load templates");
      setTemplates(payload as Template[]);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load templates");
    }
  }

  useEffect(() => {
    // Initial fetch; setState runs after the await, not synchronously.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    load(kind);
  }, [kind]);

  async function createTemplate() {
    if (!form.name.trim()) return;
    setCreating(true);
    try {
      let templateData: Record<string, unknown> = {};
      try {
        templateData = JSON.parse(form.templateData || "{}") as Record<string, unknown>;
      } catch {
        setError("Template data must be valid JSON.");
        return;
      }
      const response = await fetch(`/api/admin/templates/${kind}`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: form.name,
          description: form.description,
          category: form.category,
          templateData,
        }),
      });
      const payload = (await response.json()) as Template & { error?: { message?: string } };
      if (!response.ok) throw new Error(payload.error?.message ?? "Failed to create template");
      setTemplates((prev) => [payload, ...prev]);
      setForm({ name: "", description: "", category: "professional", templateData: "{}" });
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create template");
    } finally {
      setCreating(false);
    }
  }

  async function togglePublish(template: Template) {
    const response = await fetch(`/api/admin/templates/${kind}/${template.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isPublished: !template.is_published }),
    });
    if (!response.ok) return;
    const updated = (await response.json()) as Template;
    setTemplates((prev) => prev.map((item) => (item.id === template.id ? updated : item)));
  }

  async function removeTemplate(id: string) {
    if (!confirm("Delete this template?")) return;
    const response = await fetch(`/api/admin/templates/${kind}/${id}`, { method: "DELETE" });
    if (response.ok) setTemplates((prev) => prev.filter((item) => item.id !== id));
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h1 className="text-xl font-semibold tracking-tight">Templates</h1>
        <div className="flex gap-1 rounded-lg border border-border bg-card p-1">
          {(["resume", "cover"] as const).map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setKind(option)}
              className={`rounded-md px-3 py-1 text-sm font-medium ${
                kind === option ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"
              }`}
            >
              {option === "resume" ? "Resume" : "Cover page"}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p className="rounded-lg border border-destructive/30 bg-destructive/5 p-3 text-sm text-destructive">{error}</p>
      )}

      <section className="rounded-xl border border-border bg-card p-4">
        <h2 className="mb-3 flex items-center gap-1.5 text-sm font-semibold">
          <Plus className="h-4 w-4" aria-hidden /> New {kind === "resume" ? "resume" : "cover page"} template
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="t-name">Name</Label>
            <Input id="t-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Modern Professional" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="t-category">Category</Label>
            <Select id="t-category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
              {["professional", "minimal", "creative", "tech", "executive", "fresher"].map((category) => (
                <option key={category} value={category}>{category}</option>
              ))}
            </Select>
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="t-desc">Description</Label>
            <Input id="t-desc" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Short description shown to users" />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="t-data">Template data (JSON - sections, styling)</Label>
            <Textarea id="t-data" rows={3} value={form.templateData} onChange={(e) => setForm({ ...form, templateData: e.target.value })} className="font-mono text-xs" />
          </div>
        </div>
        <Button className="mt-3" onClick={createTemplate} disabled={creating || !form.name.trim()}>
          {creating ? "Creating..." : "Create template"}
        </Button>
      </section>

      <section className="overflow-x-auto rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-xs uppercase text-muted-foreground">
            <tr>
              <th className="px-4 py-2 text-left">Name</th>
              <th className="px-4 py-2 text-left">Category</th>
              <th className="px-4 py-2 text-left">Version</th>
              <th className="px-4 py-2 text-left">Updated</th>
              <th className="px-4 py-2 text-left">Status</th>
              <th className="px-4 py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {templates.map((template) => (
              <tr key={template.id}>
                <td className="px-4 py-3">
                  <p className="font-medium">{template.name}</p>
                  <p className="text-xs text-muted-foreground">{template.description}</p>
                </td>
                <td className="px-4 py-3 text-muted-foreground">{template.category}</td>
                <td className="px-4 py-3 text-muted-foreground">v{template.version}</td>
                <td className="px-4 py-3 text-muted-foreground">{new Date(template.updated_at).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <button type="button" onClick={() => togglePublish(template)} className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${template.is_published ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"}`}>
                    {template.is_published ? "published" : "draft"}
                  </button>
                </td>
                <td className="px-4 py-3 text-right">
                  <Button variant="ghost" size="icon" aria-label={`Delete ${template.name}`} onClick={() => removeTemplate(template.id)}>
                    <Trash2 className="h-4 w-4 text-muted-foreground" aria-hidden />
                  </Button>
                </td>
              </tr>
            ))}
            {templates.length === 0 && !error && (
              <tr>
                <td colSpan={6} className="px-4 py-6 text-center text-muted-foreground">No templates yet.</td>
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}
