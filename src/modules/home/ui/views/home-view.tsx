"use client";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { ArrowUpRight, BotIcon, VideoIcon } from "lucide-react";
import { useTRPC } from "@/trpc/client";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { GeneratedAvatar } from "@/components/generated-avatar";
import { NewAgentDialog } from "@/modules/agents/ui/views/components/new-agent-dialog";
import { NewMeetingDialog } from "@/modules/meetings/ui/components/new-meeting-dialog";
export const HomeView = () => {
  const trpc = useTRPC();
  const router = useRouter();
  const agents = useQuery(trpc.agents.getMany.queryOptions({ page: 1, pageSize: 3 }));
  const meetings = useQuery(trpc.meetings.getMany.queryOptions({ page: 1, pageSize: 3 }));
  const [agentOpen, setAgentOpen] = useState(false);
  const [meetingOpen, setMeetingOpen] = useState(false);
  const empty = agents.isSuccess && meetings.isSuccess && !agents.data.total && !meetings.data.total;
  const agent = agents.data?.items[0];
  const meeting = meetings.data?.items[0];
  return (<div className="flex-1 min-w-0 bg-muted/30">
    <NewAgentDialog open={agentOpen} onOpenChange={setAgentOpen} onCreated={(id) => router.push(`/agents/${id}`)} />
    <NewMeetingDialog open={meetingOpen} onOpenChange={setMeetingOpen} />
    <div className="mx-auto max-w-6xl space-y-8 px-4 py-8 md:px-8 md:py-10">
      <h1 className="text-3xl font-semibold tracking-tight">Workspace</h1>
      <section className="rounded-xl border border-l-4 border-l-primary bg-primary/5 p-6 md:p-10">
        <p className="mb-3 text-sm font-medium text-primary">Your.AI workspace</p>
        <h2 className="max-w-xl text-2xl font-semibold tracking-tight md:text-4xl">{empty
          ? "Make room for your next idea."
          : agent || meeting ? "Pick up where you left off." : "Your work starts here."}</h2>
        <p className="mt-4 max-w-lg text-muted-foreground">{empty
          ? "Create an agent, give it instructions, and ask your first question."
          : "Open your agents, prepare a meeting, and keep your decisions together."}</p>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {agent
            ? <Button asChild>
              <Link href={`/agents/${agent.id}`}>Open agent <ArrowUpRight />
              </Link>
            </Button>
            : meeting
              ? <Button asChild>
                <Link href={`/meetings/${meeting.id}`}>Open meeting <ArrowUpRight />
                </Link>
              </Button>
              : <Button onClick={() => setAgentOpen(true)}>Create an agent</Button>}
          <span className="min-w-0 break-words text-sm text-muted-foreground">{agent?.name ?? meeting?.name}</span>
        </div>
      </section>
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="min-w-0 rounded-xl border bg-card p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <BotIcon className="size-5 text-primary" />Your agents</h2>
            <Link className="text-sm text-primary hover:underline" href="/agents">View all agents</Link>
          </div>
          {agents.isPending
            ? <div role="status" className="h-32 rounded-lg bg-muted p-4">Loading agents…</div>
            : agents.isError
              ? <div role="alert">
                <p>Agents could not be loaded.</p>
                <Button variant="outline" onClick={() => void agents.refetch()}>Retry agents</Button>
              </div>
              : agents.data.items.length
                ? <>
                  <ul className="divide-y">{agents.data.items.map(item => <li key={item.id}>
                    <Link className="flex min-w-0 items-center gap-3 rounded-md py-4 hover:bg-muted focus-visible:outline" href={`/agents/${item.id}`}>
                      <GeneratedAvatar variant="botttsNeutral" seed={item.name} className="size-10 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <p className="break-words font-medium">{item.name}</p>
                        <p className="line-clamp-2 break-words text-sm text-muted-foreground">{item.instructions}</p>
                      </div>
                      <ArrowUpRight className="size-4 shrink-0" />
                    </Link>
                  </li>)}</ul>
                  <Button variant="outline" className="mt-4" onClick={() => setAgentOpen(true)}>New Agent</Button>
                </>
                : <p className="text-sm leading-6 text-muted-foreground">Give an agent a role and instructions. Open it whenever you want to ask a question.</p>}
        </section>
        <section className="min-w-0 rounded-xl border bg-card p-6">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <VideoIcon className="size-5 text-primary" />Recent meetings</h2>
            <Link className="text-sm text-primary hover:underline" href="/meetings">View all meetings</Link>
          </div>
          {meetings.isPending
            ? <div role="status" className="h-32 rounded-lg bg-muted p-4">Loading meetings…</div>
            : meetings.isError
              ? <div role="alert">
                <p>Meetings could not be loaded.</p>
                <Button variant="outline" onClick={() => void meetings.refetch()}>Retry meetings</Button>
              </div>
              : meetings.data.items.length
                ? <ul className="divide-y">{meetings.data.items.map(item => <li key={item.id}>
                  <Link className="flex flex-wrap items-center justify-between gap-3 rounded-md py-4 hover:bg-muted focus-visible:outline" href={`/meetings/${item.id}`}>
                    <div className="min-w-0 flex-1">
                      <p className="break-words font-medium">{item.name}</p>
                      <p className="break-words text-sm text-muted-foreground">{item.agent.name}</p>
                    </div>
                    <Badge variant="outline" className="capitalize">{item.status}</Badge>
                  </Link>
                </li>)}</ul>
                : <p className="text-sm leading-6 text-muted-foreground">Plan a meeting with an agent, write an agenda, and save decisions in your meeting notes.</p>}
          {!!agents.data?.total && <Button variant="outline" className="mt-4" onClick={() => setMeetingOpen(true)}>New meeting</Button>}
        </section>
      </div>
    </div>
  </div>);
};
