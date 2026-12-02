import { ResponsiveDialog } from "@/components/responsive-dialog";
interface NewAgentDialogProps {
  open: boolean;
  onCreated?: (id: string) => void;
  onOpenChange: (open: boolean) => void;
}
import { AgentForm } from "./agent-form";
export const NewAgentDialog = ({ open, onOpenChange, onCreated }: NewAgentDialogProps) => {
  return (
    <ResponsiveDialog
      title="New Agent"
      description="Create a new AI agent to assist you with various tasks."
      open={open}
      onOpenChange={onOpenChange}
    >
      <AgentForm
        onSuccess={(id) => {
          onOpenChange(false);
          if (id) onCreated?.(id);
        }}
        onCancel={() => {
          onOpenChange(false);
        }}
      />
    </ResponsiveDialog>
  );
};
