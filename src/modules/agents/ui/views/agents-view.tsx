"use client";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useTRPC } from "@/trpc/client";
import { ErrorState } from "@/components/error-state";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { GeneratedAvatar } from "@/components/generated-avatar";
import { Button } from "@/components/ui/button";

import { EmptyState } from "@/components/empty-state";
import { DataPagination } from "@/components/data-pagination";
import { useAgentsFilters } from "@/modules/agents/hooks/use-agents-filters";

import { LoadingState } from "@/components/loading-state";
export const AgentsView = () => {

  const [filters, setFilters] = useAgentsFilters();
  const trpc = useTRPC();
  const { data } = useSuspenseQuery(
    trpc.agents.getMany.queryOptions({
      ...filters,
    }),
  );

  return (
    <div className="mx-auto w-full max-w-6xl flex-1 pb-8 px-4 md:px-8 flex flex-col gap-y-6 ">
      {data.items.length > 0 && <>
      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {data.items.map((agent) => (
          <li key={agent.id} className="min-w-0">
            <Link href={`/agents/${agent.id}`} className="group flex h-full min-h-52 flex-col rounded-xl border bg-card p-6 transition-colors hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-primary">
              <div className="flex items-center justify-between gap-4">
                <GeneratedAvatar variant="botttsNeutral" seed={agent.name} className="size-12" />
                <ArrowUpRight className="size-5 shrink-0 text-muted-foreground group-hover:text-primary" />
              </div>
              <h2 className="mt-5 break-words text-lg font-semibold">{agent.name}</h2>
              <p className="mt-2 line-clamp-2 break-words text-sm leading-6 text-muted-foreground">{agent.instructions}</p>
              <p className="mt-auto pt-5 text-xs text-muted-foreground">{agent.meetingCount} {agent.meetingCount === 1 ? "meeting" : "meetings"}</p>
            </Link>
          </li>
        ))}
      </ul>
      <DataPagination
        page={filters.page}
        totalPages={data.totalPages}
        onPageChange={(page) => setFilters({ page })}
      />
      </>}
      {!!filters.search && data.items.length === 0 && <Button variant="outline" onClick={() => setFilters({ search: "", page: 1 })}>Clear search</Button>}
      {data.items.length === 0 && (
        <EmptyState
          title={filters.search ? "No matching agents" : "Create your first agent"}
          description="Give your agent a role and instructions, then assign it to a meeting."
        />
      )}
    </div>
  );
};

export const AgentsViewLoading = () => {
  return (
    <LoadingState
      title="Loading agents..."
      description="This may take a few seconds"
    />
  );
};

export const AgentsViewError = () => {
  return (
    <ErrorState
      title="Error Loading Agents"
      description="Please try again later"
    />
  );
};
