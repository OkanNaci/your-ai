"use client";
import { useTRPC } from "@/trpc/client";
import { UpdateAgentDialog } from "@/modules/agents/ui/views/components/update-agent-dialog";
import { useQueryClient, useSuspenseQuery } from "@tanstack/react-query";
import { LoadingState } from "@/components/loading-state";
import { ErrorState } from "@/components/error-state";
import { AgentIdViewHeader } from "@/modules/agents/ui/views/components/agent-id-view-header";
import { GeneratedAvatar } from "@/components/generated-avatar";
import { AgentPlayground } from "./components/agent-playground";
import { Badge } from "@/components/ui/badge";
import { VideoIcon } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { useConfirm } from "@/hooks/use-confirm";
import { useState } from "react";
interface Props {
  agentId: string;
}

export const AgentIdView = ({ agentId }: Props) => {
  const trpc = useTRPC();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [updateAgentDialogOpen, setUpdateAgentDialogOpen] = useState(false);
  const { data } = useSuspenseQuery(
    trpc.agents.getOne.queryOptions({ id: agentId }),
  );
  const removeAgent = useMutation(
    trpc.agents.remove.mutationOptions({
      onSuccess: async () => {
        await queryClient.invalidateQueries(
          trpc.agents.getMany.queryOptions({}),
        );
        router.push("/agents");
      },
      onError: (error) => {
        toast.error(error.message);
      },
    }),
  );
  const [RemoveConfirmation, confirmRemove] = useConfirm(
    "Are you sure ?",
    `The following action will remove ${data.meetingCount} associated meetings`,
  );
  const handleRemoveAgent = async () => {
    const ok = await confirmRemove();
    if (!ok) return;
    await removeAgent.mutateAsync({ id: agentId });
  };

  return (
    <>
      {RemoveConfirmation}
      <UpdateAgentDialog
        open={updateAgentDialogOpen}
        onOpenChange={setUpdateAgentDialogOpen}
        initialValues={data}
      />

      <div className="mx-auto w-full max-w-6xl flex-1 min-w-0 py-8 px-4 md:px-8 flex flex-col gap-y-6">
        <AgentIdViewHeader
          agentId={agentId}
          agentName={data.name}
          onEdit={() => setUpdateAgentDialogOpen(true)}
          onRemove={handleRemoveAgent}
        />
        <div className="bg-card rounded-lg border">
          <div className="px-4 py-5 gap-y-5 flex flex-col col-span-5">
            <GeneratedAvatar
              variant="botttsNeutral"
              seed={data.name}
              className="size-10"
            />
            <h1 className="text-2xl font-semibold tracking-tight">{data.name}</h1>
          </div>
          <Badge
            variant="outline"
            className="flex items-center gap-x-2 [&>svg]:size-4"
          >
            <VideoIcon className="text-blue-800" />
            {data.meetingCount}{" "}
            {data.meetingCount === 1 ? "meeting" : "meetings"}
          </Badge>
        </div>
        <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
        <AgentPlayground key={agentId} agentId={agentId} enabled={data.playgroundEnabled} />
        <div className="min-w-0 rounded-xl border bg-card p-6 space-y-4">
          <h2 className="text-lg font-medium">Instructions</h2>
          <p className="text-muted-foreground whitespace-pre-wrap break-words">{data.instructions}</p>
        </div>
        </div>
      </div>
    </>
  );
};

export const AgentIdViewLoading = () => {
  return (
    <LoadingState
      title="Loading agent..."
      description="This may take a few seconds"
    />
  );
};

export const AgentIdViewError = () => {
  return (
    <ErrorState
      title="Error Loading Agent "
      description="Please try again later"
    />
  );
};
