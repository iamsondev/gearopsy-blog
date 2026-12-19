import { Check, X } from "lucide-react";

interface ProsConsProps {
  pros: string[];
  cons: string[];
}

export function ProsCons({ pros, cons }: ProsConsProps) {
  if (pros.length === 0 && cons.length === 0) return null;

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {pros.length > 0 && (
        <div className="rounded-md border bg-muted/20 p-4">
          <h4 className="text-sm font-semibold">Pros</h4>
          <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
            {pros.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {cons.length > 0 && (
        <div className="rounded-md border bg-muted/20 p-4">
          <h4 className="text-sm font-semibold">Cons</h4>
          <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
            {cons.map((item, i) => (
              <li key={i} className="flex items-start gap-2">
                <X className="mt-0.5 h-4 w-4 shrink-0 text-destructive" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
