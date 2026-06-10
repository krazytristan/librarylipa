'use server';
/**
 * @fileOverview A Genkit flow for summarizing academic resources.
 *
 * - aiResourceSummarizer - A function that handles the summarization of academic resource content.
 * - AiResourceSummarizerInput - The input type for the aiResourceSummarizer function.
 * - AiResourceSummarizerOutput - The return type for the aiResourceSummarizer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AiResourceSummarizerInputSchema = z.object({
  resourceContent: z
    .string()
    .describe(
      'The content of the academic resource (book chapter, paper, etc.) to be summarized.'
    ),
});
export type AiResourceSummarizerInput = z.infer<
  typeof AiResourceSummarizerInputSchema
>;

const AiResourceSummarizerOutputSchema = z.object({
  summary: z
    .string()
    .describe('A concise summary of the academic resource content.'),
});
export type AiResourceSummarizerOutput = z.infer<
  typeof AiResourceSummarizerOutputSchema
>;

export async function aiResourceSummarizer(
  input: AiResourceSummarizerInput
): Promise<AiResourceSummarizerOutput> {
  return aiResourceSummarizerFlow(input);
}

const summarizeResourcePrompt = ai.definePrompt({
  name: 'summarizeResourcePrompt',
  input: {schema: AiResourceSummarizerInputSchema},
  output: {schema: AiResourceSummarizerOutputSchema},
  prompt: `You are an expert summarizer of academic content. Your task is to provide a concise and accurate summary of the provided text, highlighting its key points and main arguments.

Summarize the following academic resource content:

---
{{{resourceContent}}}
---

Provide the summary in a paragraph or two.`,
});

const aiResourceSummarizerFlow = ai.defineFlow(
  {
    name: 'aiResourceSummarizerFlow',
    inputSchema: AiResourceSummarizerInputSchema,
    outputSchema: AiResourceSummarizerOutputSchema,
  },
  async (input) => {
    const {output} = await summarizeResourcePrompt(input);
    return output!;
  }
);
