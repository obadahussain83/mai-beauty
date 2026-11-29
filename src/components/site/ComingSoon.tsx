import {Tr} from "@/components/site/Language";
import Link from "next/link";

import { Button } from "@/components/ui/button";

export function ComingSoon({ title, note }: { title: string; note: string }) {
  return (
    <section className="container-page py-24 text-center">
      <p className="eyebrow"><Tr value={"Coming soon"}/></p>
      <h1 className="mt-4 text-5xl md:text-6xl"><Tr value={title}/></h1>
      <p className="mx-auto mt-4 max-w-md text-muted-foreground"><Tr value={note}/></p>
      <Button asChild variant="brand" size="xl" className="mt-8">
        <Link scroll={false} href="/"><Tr value={"Back to home"}/></Link>
      </Button>
    </section>
  );
}
