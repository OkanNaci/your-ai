"use client";
import { MeetingGetMany } from "@/modules/meetings/types";
import Link from "next/link";
import humanizeDuration from "humanize-duration";
import {
  CircleCheck,
  ClockArrowUpIcon,
  CornerDownRightIcon,
  LoaderIcon,
  CircleXIcon,
  ClockFadingIcon,
} from "lucide-react";
import { format } from "date-fns";

import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { GeneratedAvatar } from "@/components/generated-avatar";
import { cn } from "@/lib/utils";
// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.

function formatDuration(seconds: number) {
  return humanizeDuration(seconds * 1000, {
    units: ["h", "m", "s"],
    round: true,
    largest: 2,
  });
}
const statusIconMap = {
  completed: CircleCheck,
  active: LoaderIcon,
  processing: LoaderIcon,
  cancelled: CircleXIcon,
  upcoming: ClockArrowUpIcon,
};

const statusColorMap = {
  completed: "bg-emerald-500/20 text-emerald-800 border-emerald-800/5",
  active: "bg-blue-500/20 text-blue-800 border-blue-800/5",
  processing: "bg-gray-500/20 text-gray-800 border-gray-800/5",
  cancelled: "bg-rose-500/20 text-rose-800 border-rose-800/5",
  upcoming: "bg-yellow-500/20 text-yellow-800 border-yellow-800/5",
};

export const columns: ColumnDef<MeetingGetMany[number]>[] = [
  {
    accessorKey: "name",
    header: "Meeting Name",
    cell: ({ row }) => {
      return (
        <div className="flex flex-col gap-y-1">
          <Link href={`/meetings/${row.original.id}`} onClick={(event) => event.stopPropagation()} className="font-semibold hover:underline focus-visible:outline break-words">{row.original.name}</Link>
          <div className="flex items-center gap-x-2">
            <div className="flex min-w-0 items-center gap-1">
              <CornerDownRightIcon className="size-3 text-muted-foreground" />
              <span className="text-sm text-muted-foreground max-w-40 truncate capitalize ">
                {row.original.agent.name}
              </span>
            </div>
            <GeneratedAvatar
              variant="botttsNeutral"
              seed={row.original.agent.name}
              className="size-4"
            />
            <span className="text-sm text-muted-foreground">
              {row.original.startedAt
                ? format(row.original.startedAt, "MMM d")
                : ""}
            </span>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "status",
    header: "Status",
    cell: ({ row }) => {
      const Icon =
        statusIconMap[row.original.status as keyof typeof statusIconMap];
      return (
        <Badge
          variant="outline"
          className={cn(
            "capitalize [&>svg]:size-4 text-muted-foreground ",
            statusColorMap[row.original.status as keyof typeof statusColorMap],
          )}
        >
          <Icon
            className={cn(
              row.original.status === "processing" && "animate-spin",
            )}
          />
          {row.original.status}
        </Badge>
      );
    },
  },
  {
    accessorKey: "duration",
    header: "Duration",
    cell: ({ row }) => {
      return (
        <Badge
          variant="outline"
          className="capitalize [&>svg]:size-4 text-muted-foreground "
        >
          <ClockFadingIcon className="text-blue-700" />

          {row.original.duration !== null
            ? formatDuration(row.original.duration)
            : "No duration"}
        </Badge>
      );
    },
  },
];
