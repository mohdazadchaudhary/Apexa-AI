import Link from "next/link";
import { ArrowRight, Code2, FileText, Layers, Sparkles } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import type { ResumeTemplateDefinition } from "@/lib/templates/resume";

const icons = {
  file: FileText,
  layers: Layers,
  sparkles: Sparkles,
  code: Code2,
};

export function ResumeTemplateCard({ template }: { template: ResumeTemplateDefinition }) {
  const Icon = icons[template.icon];
  return (
    <Card className="flex flex-col justify-between transition-colors hover:border-primary/30">
      <div>
        <CardHeader className="pb-3">
          <div className="mb-3 flex items-center justify-between">
            <span
              className={`flex h-10 w-10 items-center justify-center rounded-xl text-white shadow-xs ${
                template.accent === "stone" ? "bg-stone-800" : "bg-primary"
              }`}
            >
              <Icon className="h-5 w-5" aria-hidden />
            </span>
            <Badge variant="secondary">{template.category}</Badge>
          </div>
          <CardTitle className="text-base">{template.name}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-relaxed text-muted-foreground">{template.description}</p>
          {template.version ? (
            <p className="mt-2 text-xs text-muted-foreground">Version {template.version}</p>
          ) : null}
        </CardContent>
      </div>
      <CardFooter className="pt-2">
        <Link
          href={`/builder?template=${encodeURIComponent(template.id)}`}
          className={buttonVariants({ variant: "outline", className: "w-full" })}
        >
          Use this template
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </CardFooter>
    </Card>
  );
}
