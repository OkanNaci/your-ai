"use client";
import { AgentGetMany } from "@/modules/agents/types";
import { ColumnDef } from "@tanstack/react-table";
import { GeneratedAvatar } from "@/components/generated-avatar";
import { CornerDownRight, VideoIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
// This type is used to define the shape of our data.
// You can use a Zod schema here if you want.

export const columns: ColumnDef<AgentGetMany[number]>[] = [
  {
    accessorKey: "name",
    header: "Agent Name",
    cell: ({ row }) => {
      return (
        <div className="flex flex-col gap-y-1">
          <div className="flex items-center gap-x-2">
            <GeneratedAvatar
              variant="botttsNeutral"
              seed={row.original.name}
              className="size-6"
            />
            <Link href={`/agents/${row.original.id}`} onClick={(event) => event.stopPropagation()} className="font-semibold break-words hover:underline focus-visible:outline focus-visible:outline-2">
              {row.original.name}
            </Link>
          </div>
          <div className="flex items-center gap-2">
            <CornerDownRight className="size-3 text-muted-foreground" />
            <span className="text-sm text-muted-foreground max-w-64 line-clamp-2 break-words ">
              {row.original.instructions}
            </span>
          </div>
        </div>
      );
    },
  },
  {
    accessorKey: "meetingCount",
    header: "Meetings",
    cell: ({ row }) => (
      <Badge
        variant="outline"
        className="flex items-center gap-x-2 [&>svg]:size-4"
      >
        <VideoIcon className="text-blue-700" />
        {row.original.meetingCount}{" "}
        {row.original.meetingCount === 1 ? "meeting" : "meetings"}
      </Badge>
    ),
  },
];
