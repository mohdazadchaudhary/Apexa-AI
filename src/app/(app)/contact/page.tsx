"use client";

import { useState, type FormEvent } from "react";
import { ArrowRight, CheckCircle2, Mail, MapPin, Phone } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ORG_CONTACT } from "@/config/contact";

export default function ContactPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    if (!name.trim() || !email.trim() || !message.trim()) {
      setError("Please fill in your name, email, and message.");
      return;
    }
    setSubmitted(true);
    setName("");
    setEmail("");
    setMessage("");
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-8 space-y-8 sm:px-6 sm:py-10">
      <div className="space-y-2">
        <Badge variant="default">
          <Mail className="h-3.5 w-3.5" aria-hidden />
          Support & Feedback
        </Badge>
        <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Contact Us
        </h1>
        <p className="max-w-xl text-sm text-muted-foreground">
          Have questions about scoring, role templates, or your account? Reach out below.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-12">
        <div className="space-y-4 md:col-span-5">
          <Card>
            <CardHeader>
              <CardTitle>Get in touch</CardTitle>
              <CardDescription>Direct channels for support and project inquiries.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5 text-sm">
              <div className="flex items-start gap-3">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                <div>
                  <p className="font-medium text-foreground">Apexa AI Resume Analyzer</p>
                  <p className="text-xs text-muted-foreground">PS-08 Hackathon Build</p>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                <div>
                  <p className="font-medium text-foreground">Email</p>
                  <a
                    href={`mailto:${ORG_CONTACT.email}`}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    {ORG_CONTACT.email}
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden />
                <div>
                  <p className="font-medium text-foreground">Phone</p>
                  <a
                    href={ORG_CONTACT.phoneHref}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    {ORG_CONTACT.phoneDisplay}
                  </a>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <Card className="md:col-span-7">
          <CardHeader>
            <CardTitle>Send a message</CardTitle>
            <CardDescription>We typically respond within one business day.</CardDescription>
          </CardHeader>
          <CardContent>
            {submitted ? (
              <div
                role="status"
                className="flex flex-col items-start gap-3 rounded-xl border border-success/30 bg-success/10 p-5 text-sm text-success"
              >
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="h-4 w-4" aria-hidden />
                  Message received
                </div>
                <p className="text-xs leading-relaxed">
                  Thanks for reaching out. Your note has been recorded and our team will follow up
                  shortly.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSubmitted(false)}
                >
                  Send another message
                </Button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="space-y-1.5">
                  <Label htmlFor="contact-name">Name</Label>
                  <Input
                    id="contact-name"
                    placeholder="Your name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contact-email">Email</Label>
                  <Input
                    id="contact-email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="contact-message">Message</Label>
                  <Textarea
                    id="contact-message"
                    rows={4}
                    placeholder="How can we help?"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    required
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-destructive">
                    {error}
                  </p>
                )}

                <Button type="submit" className="w-full">
                  Send message
                  <ArrowRight className="h-4 w-4" aria-hidden />
                </Button>
              </form>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
