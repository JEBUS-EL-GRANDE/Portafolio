import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/projects' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      description: z.string(),
      image: image(),
      imageAlt: z.string(),
      tags: z.array(z.string()),
      demoUrl: z.url(),
      repoUrl: z.url(),
      bentoSize: z.enum(['large', 'wide', 'tall', 'standard', 'compact']).default('standard'),
      order: z.number().int().default(1),
      year: z.string(),
      role: z.string(),
      accentColor: z.string().default('#8b5cf6'),
      metrics: z
        .array(
          z.object({
            label: z.string(),
            value: z.string(),
          })
        )
        .default([]),
      featured: z.boolean().default(true),
    }),
});
//El esquema que valida ese JSON está en
const tech = defineCollection({
  loader: file('src/content/tech.json'),
  schema: z.object({
    id: z.string(),
    name: z.string(),
    category: z.enum([
      'Frontend',
      'Backend',
      'Bases de datos',
      'DevOps',
      'Herramientas',
    ]),
    level: z.string(),
    years: z.number(),
    color: z.string(),
    icon: z.string(),
  }),
});

export const collections = { projects, tech };
