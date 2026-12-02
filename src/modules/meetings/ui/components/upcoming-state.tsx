
import { VideoIcon, BanIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  onStart: () => void;
  onCancelMeeting: () => void;
  isCancelling: boolean;
}

export const UpcomingState = ({
  onStart,
  onCancelMeeting,
  isCancelling,
}: Props) => {
  return (
    <div className="bg-card rounded-lg px-4 py-5 flex flex-col gap-y-4 items-center justify-center">
      <h2 className="text-lg font-semibold">Ready to begin</h2>
      <div className="flex flex-col-reverse lg:flex-row lg:justify-center items-center gap-2 w-full">
        <Button
          onClick={onCancelMeeting}
          variant="secondary"
          className="w-full lg:w-auto"
          disabled={isCancelling}
        >
          <BanIcon />
          Cancel Meeting
        </Button>
        <Button disabled={isCancelling} onClick={onStart} className="w-full lg:w-auto">
          <VideoIcon />
          Start Meeting
        </Button>
      </div>
    </div>
  );
};
