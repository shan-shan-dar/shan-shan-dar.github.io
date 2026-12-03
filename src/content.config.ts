import { defineCollection } from 'astro:content';
import { z } from 'zod';
import { glob } from 'astro/loaders';
import { projectSchema } from './lib/projects';
const projects = defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/projects' }), schema: projectSchema });
const pages = defineCollection({ loader: glob({ pattern: '*.md', base: './src/content/pages' }), schema: z.object({ title: z.string(), description: z.string(), published: z.boolean().default(false) }) });
export const collections = { projects, pages };
