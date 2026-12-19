"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Sparkles, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { ResumeDraft, ResumeSectionId } from "@/lib/resume/schema";

interface ResumeEditorProps {
  value: ResumeDraft;
  onChange: (resume: ResumeDraft) => void;
  jobDescription: string;
}

function Field({
  id,
  label,
  value,
  onChange,
  type = "text",
  multiline = false,
}: {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  multiline?: boolean;
}) {
  return (
    <div className="min-w-0 space-y-1">
      <Label htmlFor={id} className="text-xs text-muted-foreground">
        {label}
      </Label>
      {multiline ? (
        <Textarea
          id={id}
          rows={3}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="min-h-20 resize-y text-[13px]"
        />
      ) : (
        <Input
          id={id}
          type={type}
          value={value}
          onChange={(event) => onChange(event.target.value)}
          className="h-8 text-[13px]"
        />
      )}
    </div>
  );
}

function SectionCard({
  title,
  children,
  onMoveUp,
  onMoveDown,
  isFirst,
  isLast,
}: {
  title: string;
  children: React.ReactNode;
  onMoveUp?: () => void;
  onMoveDown?: () => void;
  isFirst?: boolean;
  isLast?: boolean;
}) {
  return (
    <section className="border-b border-border py-4" aria-label={title}>
      <div className="mb-3 flex items-center justify-between gap-3">
        <h2 className="text-sm font-semibold">{title}</h2>
        {onMoveUp && onMoveDown && (
          <div className="flex items-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              aria-label={`Move ${title} up`}
              disabled={isFirst}
              onClick={onMoveUp}
            >
              <ArrowUp className="h-3.5 w-3.5" />
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              aria-label={`Move ${title} down`}
              disabled={isLast}
              onClick={onMoveDown}
            >
              <ArrowDown className="h-3.5 w-3.5" />
            </Button>
          </div>
        )}
      </div>
      {children}
    </section>
  );
}

function RefineBullet({
  resume,
  experienceIndex,
  bulletIndex,
  original,
  jobDescription,
  onApply,
}: {
  resume: ResumeDraft;
  experienceIndex: number;
  bulletIndex: number;
  original: string;
  jobDescription: string;
  onApply: (value: string) => void;
}) {
  const [loading, setLoading] = useState(false);
  const [suggestion, setSuggestion] = useState<{
    improved: string;
    rationale: string;
    fallbackUsed: boolean;
    needsMetric: boolean;
  } | null>(null);
  const [error, setError] = useState("");

  async function refine() {
    setLoading(true);
    setError("");
    setSuggestion(null);
    try {
      const response = await fetch("/api/resume/refine-bullet", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resume, experienceIndex, bulletIndex, jobDescription }),
      });
      const payload: {
        improved?: string;
        rationale?: string;
        fallbackUsed?: boolean;
        needsMetric?: boolean;
        error?: { message?: string };
      } = await response.json();
      if (!response.ok || !payload.improved || !payload.rationale) {
        throw new Error(payload.error?.message ?? "Could not refine this bullet.");
      }
      setSuggestion({
        improved: payload.improved,
        rationale: payload.rationale,
        fallbackUsed: Boolean(payload.fallbackUsed),
        needsMetric: Boolean(payload.needsMetric),
      });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not refine this bullet.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mt-1.5">
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="h-7 px-2 text-xs"
        onClick={() => void refine()}
        disabled={loading || !original.trim()}
      >
        <Sparkles className="mr-1.5 h-3.5 w-3.5" aria-hidden />
        {loading ? "Refining…" : "Refine for job"}
      </Button>
      {error && (
        <p role="alert" className="mt-1 text-xs text-destructive">
          {error}
        </p>
      )}
      {suggestion && (
        <div className="mt-2 border-l-2 border-primary pl-3 text-xs">
          <p className="font-medium">Suggested bullet</p>
          <p className="mt-1 leading-relaxed">{suggestion.improved}</p>
          <p className="mt-1 text-muted-foreground">{suggestion.rationale}</p>
          {suggestion.needsMetric && !suggestion.fallbackUsed && (
            <p className="mt-1 font-medium text-amber-800">
              No metric was added. Add an outcome only if you can verify it.
            </p>
          )}
          {suggestion.fallbackUsed ? (
            <p className="mt-2 text-muted-foreground">
              No safe rewrite was returned; your original remains unchanged.
            </p>
          ) : (
            <div className="mt-2 flex gap-2">
              <Button
                type="button"
                size="sm"
                className="h-7"
                onClick={() => {
                  onApply(suggestion.improved);
                  setSuggestion(null);
                }}
              >
                Apply
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="h-7"
                onClick={() => setSuggestion(null)}
              >
                Reject
              </Button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function ResumeEditor({ value, onChange, jobDescription }: ResumeEditorProps) {
  const update = (patch: Partial<ResumeDraft>) => onChange({ ...value, ...patch });
  const reorder = (section: ResumeSectionId, delta: -1 | 1) => {
    const order = [...value.sectionOrder];
    const index = order.indexOf(section);
    const next = index + delta;
    if (index < 0 || next < 0 || next >= order.length) return;
    [order[index], order[next]] = [order[next]!, order[index]!];
    update({ sectionOrder: order });
  };
  const moveProps = (section: ResumeSectionId) => ({
    onMoveUp: () => reorder(section, -1),
    onMoveDown: () => reorder(section, 1),
    isFirst: value.sectionOrder[0] === section,
    isLast: value.sectionOrder.at(-1) === section,
  });

  const content: Record<ResumeSectionId, React.ReactNode> = {
    summary: (
      <SectionCard title="Summary" {...moveProps("summary")}>
        <Field
          id="resume-summary"
          label="Professional summary"
          value={value.summary}
          multiline
          onChange={(summary) => update({ summary })}
        />
      </SectionCard>
    ),
    experience: (
      <SectionCard title="Experience" {...moveProps("experience")}>
        <div className="space-y-4">
          {value.experience.map((entry, index) => (
            <div key={entry.id} className="space-y-3 border border-border p-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field
                  id={`exp-title-${entry.id}`}
                  label="Job title"
                  value={entry.title}
                  onChange={(title) =>
                    update({
                      experience: value.experience.map((item, i) =>
                        i === index ? { ...item, title } : item
                      ),
                    })
                  }
                />
                <Field
                  id={`exp-company-${entry.id}`}
                  label="Company"
                  value={entry.company}
                  onChange={(company) =>
                    update({
                      experience: value.experience.map((item, i) =>
                        i === index ? { ...item, company } : item
                      ),
                    })
                  }
                />
                <Field
                  id={`exp-location-${entry.id}`}
                  label="Location"
                  value={entry.location}
                  onChange={(location) =>
                    update({
                      experience: value.experience.map((item, i) =>
                        i === index ? { ...item, location } : item
                      ),
                    })
                  }
                />
                <div className="grid grid-cols-2 gap-2">
                  <Field
                    id={`exp-start-${entry.id}`}
                    label="Start date"
                    value={entry.startDate}
                    onChange={(startDate) =>
                      update({
                        experience: value.experience.map((item, i) =>
                          i === index ? { ...item, startDate } : item
                        ),
                      })
                    }
                  />
                  <Field
                    id={`exp-end-${entry.id}`}
                    label="End date"
                    value={entry.current ? "Present" : entry.endDate}
                    onChange={(endDate) =>
                      update({
                        experience: value.experience.map((item, i) =>
                          i === index ? { ...item, endDate, current: false } : item
                        ),
                      })
                    }
                  />
                </div>
                <label className="flex items-center gap-2 text-xs text-muted-foreground">
                  <input
                    type="checkbox"
                    checked={entry.current}
                    onChange={(event) =>
                      update({
                        experience: value.experience.map((item, i) =>
                          i === index
                            ? {
                                ...item,
                                current: event.target.checked,
                                endDate: event.target.checked ? "" : item.endDate,
                              }
                            : item
                        ),
                      })
                    }
                  />
                  I currently work here
                </label>
              </div>
              <div className="space-y-3">
                {entry.bullets.map((bullet, bulletIndex) => (
                  <div
                    key={`${entry.id}-bullet-${bulletIndex}`}
                    className="border-l border-border pl-3"
                  >
                    <Field
                      id={`exp-bullet-${entry.id}-${bulletIndex}`}
                      label={`Bullet ${bulletIndex + 1}`}
                      value={bullet}
                      multiline
                      onChange={(text) =>
                        update({
                          experience: value.experience.map((item, i) =>
                            i === index
                              ? {
                                  ...item,
                                  bullets: item.bullets.map((line, j) =>
                                    j === bulletIndex ? text : line
                                  ),
                                }
                              : item
                          ),
                        })
                      }
                    />
                    <RefineBullet
                      resume={value}
                      experienceIndex={index}
                      bulletIndex={bulletIndex}
                      original={bullet}
                      jobDescription={jobDescription}
                      onApply={(text) =>
                        update({
                          experience: value.experience.map((item, i) =>
                            i === index
                              ? {
                                  ...item,
                                  bullets: item.bullets.map((line, j) =>
                                    j === bulletIndex ? text : line
                                  ),
                                }
                              : item
                          ),
                        })
                      }
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="h-7 px-2 text-xs text-muted-foreground"
                      aria-label={`Remove bullet ${bulletIndex + 1}`}
                      onClick={() =>
                        update({
                          experience: value.experience.map((item, i) =>
                            i === index
                              ? {
                                  ...item,
                                  bullets: item.bullets.filter((_, j) => j !== bulletIndex),
                                }
                              : item
                          ),
                        })
                      }
                    >
                      <Trash2 className="mr-1 h-3.5 w-3.5" />
                      Remove bullet
                    </Button>
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-7"
                  onClick={() =>
                    update({
                      experience: value.experience.map((item, i) =>
                        i === index ? { ...item, bullets: [...item.bullets, ""] } : item
                      ),
                    })
                  }
                >
                  <Plus className="mr-1 h-3.5 w-3.5" />
                  Add bullet
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 text-muted-foreground"
                  onClick={() =>
                    update({ experience: value.experience.filter((_, i) => i !== index) })
                  }
                >
                  <Trash2 className="mr-1 h-3.5 w-3.5" />
                  Remove role
                </Button>
              </div>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              update({
                experience: [
                  ...value.experience,
                  {
                    id: crypto.randomUUID(),
                    company: "",
                    title: "",
                    location: "",
                    startDate: "",
                    endDate: "",
                    current: false,
                    bullets: [""],
                  },
                ],
              })
            }
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            Add experience
          </Button>
        </div>
      </SectionCard>
    ),
    projects: (
      <SectionCard title="Projects" {...moveProps("projects")}>
        <div className="space-y-3">
          {value.projects.map((entry, index) => (
            <div key={entry.id} className="grid gap-3 border border-border p-3 sm:grid-cols-2">
              <Field
                id={`project-name-${entry.id}`}
                label="Project name"
                value={entry.name}
                onChange={(name) =>
                  update({
                    projects: value.projects.map((item, i) =>
                      i === index ? { ...item, name } : item
                    ),
                  })
                }
              />
              <Field
                id={`project-tech-${entry.id}`}
                label="Technologies (comma separated)"
                value={entry.technologies.join(", ")}
                onChange={(raw) =>
                  update({
                    projects: value.projects.map((item, i) =>
                      i === index
                        ? {
                            ...item,
                            technologies: raw
                              .split(",")
                              .map((part) => part.trim())
                              .filter(Boolean),
                          }
                        : item
                    ),
                  })
                }
              />
              <Field
                id={`project-url-${entry.id}`}
                label="Project URL"
                type="url"
                value={entry.url}
                onChange={(url) =>
                  update({
                    projects: value.projects.map((item, i) =>
                      i === index ? { ...item, url } : item
                    ),
                  })
                }
              />
              <Field
                id={`project-description-${entry.id}`}
                label="Description"
                multiline
                value={entry.description}
                onChange={(description) =>
                  update({
                    projects: value.projects.map((item, i) =>
                      i === index ? { ...item, description } : item
                    ),
                  })
                }
              />
              <Field
                id={`project-bullets-${entry.id}`}
                label="Contribution bullets (one per line)"
                multiline
                value={entry.bullets.join("\n")}
                onChange={(raw) =>
                  update({
                    projects: value.projects.map((item, i) =>
                      i === index ? { ...item, bullets: raw.split("\n") } : item
                    ),
                  })
                }
              />
              <div className="sm:col-span-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 text-muted-foreground"
                  onClick={() => update({ projects: value.projects.filter((_, i) => i !== index) })}
                >
                  <Trash2 className="mr-1 h-3.5 w-3.5" />
                  Remove project
                </Button>
              </div>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              update({
                projects: [
                  ...value.projects,
                  {
                    id: crypto.randomUUID(),
                    name: "",
                    description: "",
                    technologies: [],
                    url: "",
                    bullets: [],
                  },
                ],
              })
            }
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            Add project
          </Button>
        </div>
      </SectionCard>
    ),
    education: (
      <SectionCard title="Education" {...moveProps("education")}>
        <div className="space-y-3">
          {value.education.map((entry, index) => (
            <div key={entry.id} className="grid gap-3 border border-border p-3 sm:grid-cols-2">
              <Field
                id={`education-school-${entry.id}`}
                label="Institution"
                value={entry.institution}
                onChange={(institution) =>
                  update({
                    education: value.education.map((item, i) =>
                      i === index ? { ...item, institution } : item
                    ),
                  })
                }
              />
              <Field
                id={`education-degree-${entry.id}`}
                label="Degree"
                value={entry.degree}
                onChange={(degree) =>
                  update({
                    education: value.education.map((item, i) =>
                      i === index ? { ...item, degree } : item
                    ),
                  })
                }
              />
              <Field
                id={`education-field-${entry.id}`}
                label="Field of study"
                value={entry.field}
                onChange={(field) =>
                  update({
                    education: value.education.map((item, i) =>
                      i === index ? { ...item, field } : item
                    ),
                  })
                }
              />
              <Field
                id={`education-grade-${entry.id}`}
                label="Grade (optional)"
                value={entry.grade}
                onChange={(grade) =>
                  update({
                    education: value.education.map((item, i) =>
                      i === index ? { ...item, grade } : item
                    ),
                  })
                }
              />
              <div className="grid grid-cols-2 gap-2">
                <Field
                  id={`education-start-${entry.id}`}
                  label="Start date"
                  value={entry.startDate}
                  onChange={(startDate) =>
                    update({
                      education: value.education.map((item, i) =>
                        i === index ? { ...item, startDate } : item
                      ),
                    })
                  }
                />
                <Field
                  id={`education-end-${entry.id}`}
                  label="End date"
                  value={entry.endDate}
                  onChange={(endDate) =>
                    update({
                      education: value.education.map((item, i) =>
                        i === index ? { ...item, endDate } : item
                      ),
                    })
                  }
                />
              </div>
              <div className="flex items-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 text-muted-foreground"
                  onClick={() =>
                    update({ education: value.education.filter((_, i) => i !== index) })
                  }
                >
                  <Trash2 className="mr-1 h-3.5 w-3.5" />
                  Remove
                </Button>
              </div>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              update({
                education: [
                  ...value.education,
                  {
                    id: crypto.randomUUID(),
                    institution: "",
                    degree: "",
                    field: "",
                    startDate: "",
                    endDate: "",
                    grade: "",
                  },
                ],
              })
            }
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            Add education
          </Button>
        </div>
      </SectionCard>
    ),
    skills: (
      <SectionCard title="Skills" {...moveProps("skills")}>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            id="skills-languages"
            label="Programming languages"
            value={value.skills.languages}
            onChange={(languages) => update({ skills: { ...value.skills, languages } })}
          />
          <Field
            id="skills-frameworks"
            label="Frameworks"
            value={value.skills.frameworks}
            onChange={(frameworks) => update({ skills: { ...value.skills, frameworks } })}
          />
          <Field
            id="skills-tools"
            label="Tools and technologies"
            value={value.skills.tools}
            onChange={(tools) => update({ skills: { ...value.skills, tools } })}
          />
          <Field
            id="skills-other"
            label="Other skills"
            value={value.skills.other}
            onChange={(other) => update({ skills: { ...value.skills, other } })}
          />
        </div>
      </SectionCard>
    ),
    certifications: (
      <SectionCard title="Certifications" {...moveProps("certifications")}>
        <div className="space-y-3">
          {value.certifications.map((entry, index) => (
            <div key={entry.id} className="grid gap-3 border border-border p-3 sm:grid-cols-2">
              <Field
                id={`cert-name-${entry.id}`}
                label="Certification"
                value={entry.name}
                onChange={(name) =>
                  update({
                    certifications: value.certifications.map((item, i) =>
                      i === index ? { ...item, name } : item
                    ),
                  })
                }
              />
              <Field
                id={`cert-issuer-${entry.id}`}
                label="Issuing organization"
                value={entry.issuer}
                onChange={(issuer) =>
                  update({
                    certifications: value.certifications.map((item, i) =>
                      i === index ? { ...item, issuer } : item
                    ),
                  })
                }
              />
              <Field
                id={`cert-date-${entry.id}`}
                label="Date"
                value={entry.date}
                onChange={(date) =>
                  update({
                    certifications: value.certifications.map((item, i) =>
                      i === index ? { ...item, date } : item
                    ),
                  })
                }
              />
              <Field
                id={`cert-url-${entry.id}`}
                label="Credential URL"
                type="url"
                value={entry.url}
                onChange={(url) =>
                  update({
                    certifications: value.certifications.map((item, i) =>
                      i === index ? { ...item, url } : item
                    ),
                  })
                }
              />
              <div className="sm:col-span-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 text-muted-foreground"
                  onClick={() =>
                    update({ certifications: value.certifications.filter((_, i) => i !== index) })
                  }
                >
                  <Trash2 className="mr-1 h-3.5 w-3.5" />
                  Remove certification
                </Button>
              </div>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() =>
              update({
                certifications: [
                  ...value.certifications,
                  { id: crypto.randomUUID(), name: "", issuer: "", date: "", url: "" },
                ],
              })
            }
          >
            <Plus className="mr-1.5 h-3.5 w-3.5" />
            Add certification
          </Button>
        </div>
      </SectionCard>
    ),
  };

  return (
    <div className="divide-y-0">
      <SectionCard title="Contact">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field
            id="contact-name"
            label="Full name"
            value={value.contact.fullName}
            onChange={(fullName) => update({ contact: { ...value.contact, fullName } })}
          />
          <Field
            id="contact-title"
            label="Professional title"
            value={value.contact.title}
            onChange={(title) => update({ contact: { ...value.contact, title } })}
          />
          <Field
            id="contact-email"
            label="Email"
            type="email"
            value={value.contact.email}
            onChange={(email) => update({ contact: { ...value.contact, email } })}
          />
          <Field
            id="contact-phone"
            label="Phone"
            type="tel"
            value={value.contact.phone}
            onChange={(phone) => update({ contact: { ...value.contact, phone } })}
          />
          <Field
            id="contact-location"
            label="Location"
            value={value.contact.location}
            onChange={(location) => update({ contact: { ...value.contact, location } })}
          />
          <Field
            id="contact-linkedin"
            label="LinkedIn"
            type="url"
            value={value.contact.linkedin}
            onChange={(linkedin) => update({ contact: { ...value.contact, linkedin } })}
          />
          <Field
            id="contact-github"
            label="GitHub"
            type="url"
            value={value.contact.github}
            onChange={(github) => update({ contact: { ...value.contact, github } })}
          />
          <Field
            id="contact-portfolio"
            label="Portfolio"
            type="url"
            value={value.contact.portfolio}
            onChange={(portfolio) => update({ contact: { ...value.contact, portfolio } })}
          />
        </div>
      </SectionCard>
      {value.sectionOrder.map((section) => (
        <div key={section}>{content[section]}</div>
      ))}
    </div>
  );
}
