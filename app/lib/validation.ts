import { z } from 'zod';
import { OPTIONS } from './data';

const optionEnum = (options: string[]) => z.enum([options[0], ...options.slice(1)] as [string, ...string[]]);

export const submissionSchema = z.object({
  name: z.string().trim().min(2).max(40),
  winner: optionEnum(OPTIONS.winner),
  overUnder: optionEnum(OPTIONS.overUnder),
  mvp: optionEnum(OPTIONS.mvp),
  receivingYards: optionEnum(OPTIONS.receivingYards),
  rushingYards: optionEnum(OPTIONS.rushingYards),
  badBunny: optionEnum(OPTIONS.badBunny),
  patriotsReason: optionEnum(OPTIONS.patriotsReason)
});

export type SubmissionInput = z.infer<typeof submissionSchema>;
