import { Message } from './../../../generated/prisma/index.d';
import {z} from "zod";
import {generateSlug} from "random-word-slugs";

import {baseProcedure, createTRPCRouter} from "@/trpc/init";
import {inngest} from "@/inngest/client";
import {prisma} from "@/lib/db";
import { TRPCError } from "@trpc/server";

export const projectsRouter = createTRPCRouter({
    getOne: baseProcedure
        .input (z.object({
            id: z.string() .min(1, { message: "Id is required" }),
    }))
    .query(async ({ input }) => {
      const existingProject = await prisma. project. findUnique({
        where: {
          id: input.id,
          },
       });
     if (!existingProject) 
     {
        throw new TRPCError({
          code: "NOT_FOUND",
        message: "Project not found",
        });
     }

     return existingProject;
    }),

    getMany: baseProcedure
    .query(async () => {
        const projects = await prisma.project.findMany({
            orderBy: {
                updatedAt: "desc",
            },
            
        });
        return projects;
    }),
      
    create: baseProcedure
        .input(
            z.object({
            value: z.string()
            .min(1, { message: "Value is required"})
            .max(10000, { message: "Value must be less than 100 characters" }),
        }),
    )
        .mutation(async ({ ctx, input }) => {
            const  createProject = await prisma.project.create({
                data: {
                    name: generateSlug(2, {
                        format: "kebab",
                    }),
                    meassages:{
                        create: {
                            content: input.value,
                            role: "USER",
                            type: "RESULT",
                        },
                    }
                }
            })
           
            await inngest.send({
              name: "code-agent/run",
              data: {
              value: input.value,
              projectId: createProject.id,
            }
         });
         return createProject;
    }),
    });


