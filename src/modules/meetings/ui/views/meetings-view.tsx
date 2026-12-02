"use client";

import { useTRPC } from "@/trpc/client";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ErrorState } from "@/components/error-state";
import { LoadingState } from "@/components/loading-state";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

import { EmptyState } from "@/components/empty-state";

import { useMeetingsFilters } from "../../hooks/use-meetings-filters";
import { DataPagination } from "@/components/data-pagination";
export const MeetingsView = () => {
  const trpc = useTRPC();

  const [filters, setFilters] = useMeetingsFilters();

  const { data } = useSuspenseQuery(
    trpc.meetings.getMany.queryOptions({
      ...filters,
    }),
  );

  return (
    <div className="mx-auto w-full max-w-6xl flex-1 pb-8 px-4 md:px-8 flex flex-col gap-y-4 ">
      {data.items.length > 0 && <>
      <div role="table" aria-label="Meetings" className="rounded-xl border bg-card">
        <div role="row" className="hidden grid-cols-[2fr_1fr_1fr] gap-4 border-b bg-muted/40 px-6 py-3 text-xs font-medium text-muted-foreground md:grid">
          <span role="columnheader">Meeting</span><span role="columnheader">Agent</span><span role="columnheader">Status</span>
        </div>
        {data.items.map((meeting) => (
          <div role="row" key={meeting.id} className="grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center gap-3 border-b px-4 py-5 last:border-b-0 md:grid-cols-[2fr_1fr_1fr] md:px-6">
            <div role="cell" className="min-w-0"><Link href={`/meetings/${meeting.id}`} className="break-words font-semibold hover:text-primary hover:underline focus-visible:outline-2">{meeting.name}</Link></div>
            <div role="cell" className="col-start-1 row-start-2 min-w-0 break-words text-sm text-muted-foreground md:col-auto md:row-auto">{meeting.agent.name}</div>
            <div role="cell" className="col-start-2 row-start-1 md:col-auto md:row-auto"><Badge variant="outline" className="capitalize">{meeting.status}</Badge></div>
          </div>
        ))}
      </div>
      <DataPagination
        page={filters.page}
        totalPages={data.totalPages}
        onPageChange={(page) => {
          setFilters({ page });
        }}
      />
      </>}
      {data.items.length === 0 && (filters.search || filters.status || filters.agentId) && <Button variant="outline" onClick={() => setFilters({ search: "", status: null, agentId: "", page: 1 })}>Clear filters</Button>}
      {data.items.length === 0 && (
        <EmptyState
          title={filters.search || filters.status || filters.agentId ? "No matching meetings" : "Create your first meeting"}
          description="Choose an agent, write an agenda, and save your notes when the meeting ends."
        />
      )}
    </div>
  );
};

export const MeetingsViewLoading = () => {
  return (
    <LoadingState
      title="Loading meetings..."
      description="This may take a few seconds"
    />
  );
};

export const MeetingsViewError = () => {
  return (
    <ErrorState
      title="Error Loading Meetings"
      description="Please try again later"
    />
  );
};
