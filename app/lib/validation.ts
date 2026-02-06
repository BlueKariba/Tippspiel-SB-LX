import { z } from 'zod';
import { OPTIONS } from './data';

const optionEnum = (options: string[]) => z.enum([options[0], ...options.slice(1)] as [string, ...string[]]);

export const submissionSchema = z.object({
  displayName: z.string().min(2).max(40),
  winnerPick: optionEnum(OPTIONS.winner),
  ouPick: optionEnum(OPTIONS.overUnder),
  mvpPick: optionEnum(OPTIONS.mvp),
  receivingYardsPick: optionEnum(OPTIONS.receivingYards),
  rushingYardsPick: optionEnum(OPTIONS.rushingYards),
  badBunnyPick: optionEnum(OPTIONS.badBunny),
  patriotsLoveReasonPick: optionEnum(OPTIONS.patriotsReason)
});

export type SubmissionInput = z.infer<typeof submissionSchema>;
