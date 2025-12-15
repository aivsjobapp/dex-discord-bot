import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { client } from "@/lib/client";
import { env } from "@/lib/env";

function App() {
  const [count, setCount] = useState(0);

  const healthQuery = useQuery({
    queryKey: ["healthCheck"],
    queryFn: () => client.health(),
  });

  console.log("App frontend loaded: ", env.VITE_NODE_ENV);

  return (
    <section className="p-8 space-y-8">
      <h1 className="scroll-m-20 text-4xl font-extrabold tracking-tight text-center lg:text-5xl">
        Welcome to React + Vite + TailwindCSS!
      </h1>

      <Card className="max-w-md mx-auto">
        <CardContent className="flex flex-col items-center gap-4 p-6">
          <Button onClick={() => setCount((count) => count + 1)}>
            count is {count}
          </Button>

          <p className="text-sm text-muted-foreground text-center">
            Status <code className="font-mono">{healthQuery.data?.status}</code>
            . Edit <code className="font-mono">src/App.tsx</code> and save to
            test HMR
          </p>
        </CardContent>
      </Card>
    </section>
  );
}

export default App;
