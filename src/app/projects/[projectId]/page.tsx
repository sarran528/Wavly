import { dehydrate, HydrationBoundary } from "@tanstack/react-query";
import { getQueryClient, trpc } from "@/trpc/server";
import { Suspense, } from "react";
import { ProjectView } from "@/modules/projects/ui/views/project-view";

interface Props {
    params: Promise<{
        projectId: string; 
    }>;
    };

const Page = async ({ params }: Props) => {
  const { projectId } = await params;

  const queryClient = getQueryClient();
  void queryClient.prefetchQuery(trpc.messages.getMany.queryOptions({
    projectId,
  }));
