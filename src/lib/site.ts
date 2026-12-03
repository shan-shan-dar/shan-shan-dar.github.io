import { z } from 'zod';
import raw from '../data/site.json';
import { destination } from './projects';
export const siteSchema = z.object({
  name: z.string().trim().min(1),
  email: z.email(),
  introName: z.string().trim().min(1),
  intro: z.string().trim().min(1),
  researchDirection: z.string().trim().min(1),
  description: z.string().trim().min(1),
  cvHref: z.preprocess(v => v || '', z.union([z.literal(''), destination])),
});
export default siteSchema.parse(raw);
