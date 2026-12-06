import { siteConfig } from "@/lib/site";

export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 text-center">
      <h1 className="text-4xl font-bold tracking-tight">{siteConfig.name}</h1>
      <p className="mt-2 text-lg text-muted-foreground">{siteConfig.tagline}</p>
      <p className="mt-4 max-w-xl text-sm text-muted-foreground">
        {siteConfig.description}
      </p>
    </main>
  );
}
