'use server';
/**
 * @fileOverview A smart citation generator AI agent.
 *
 * - generateSmartCitation - A function that handles the smart citation generation process.
 * - SmartCitationGeneratorInput - The input type for the generateSmartCitation function.
 * - SmartCitationGeneratorOutput - The return type for the generateSmartCitation function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const SmartCitationGeneratorInputSchema = z.object({
  resourceTitle: z.string().describe('The title of the academic resource.'),
  authors: z.array(z.string()).describe('An array of author names for the resource.').optional(),
  publicationYear: z.number().describe('The year the resource was published.').optional(),
  resourceType: z.string().describe('The type of academic resource (e.g., book, journal article, website, chapter).'),
  publisher: z.string().describe('The publisher of the resource.').optional(),
  journalName: z.string().describe('The name of the journal, if the resource is an article.').optional(),
  volume: z.string().describe('The volume number, if applicable.').optional(),
  issue: z.string().describe('The issue number, if applicable.').optional(),
  pages: z.string().describe('The page range (e.g., "10-25"), if applicable.').optional(),
  isbn: z.string().describe('The ISBN of the book, if applicable.').optional(),
  doi: z.string().describe('The DOI of the article, if applicable.').optional(),
  url: z.string().url().describe('The URL of the online resource, if applicable.').optional(),
  citationStyle: z.string().describe('The desired citation style (e.g., APA, MLA, Chicago, Harvard).'),
});
export type SmartCitationGeneratorInput = z.infer<typeof SmartCitationGeneratorInputSchema>;

const SmartCitationGeneratorOutputSchema = z.object({
  citation: z.string().describe('The properly formatted citation string.'),
  citationStyleUsed: z.string().describe('The citation style that was used to format the citation.'),
});
export type SmartCitationGeneratorOutput = z.infer<typeof SmartCitationGeneratorOutputSchema>;

export async function generateSmartCitation(input: SmartCitationGeneratorInput): Promise<SmartCitationGeneratorOutput> {
  return smartCitationGeneratorFlow(input);
}

const prompt = ai.definePrompt({
  name: 'smartCitationGeneratorPrompt',
  input: { schema: SmartCitationGeneratorInputSchema },
  output: { schema: SmartCitationGeneratorOutputSchema },
  prompt: `You are an expert academic librarian and citation formatter. Your task is to generate a properly formatted citation for an academic resource based on the provided details and the specified citation style.

Resource Details:
- Title: {{{resourceTitle}}}
{{#if authors}}- Authors: {{#each authors}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}{{/if}}
{{#if publicationYear}}- Publication Year: {{{publicationYear}}}{{/if}}
- Resource Type: {{{resourceType}}}
{{#if publisher}}- Publisher: {{{publisher}}}{{/if}}
{{#if journalName}}- Journal Name: {{{journalName}}}{{/if}}
{{#if volume}}- Volume: {{{volume}}}{{/if}}
{{#if issue}}- Issue: {{{issue}}}{{/if}}
{{#if pages}}- Pages: {{{pages}}}{{/if}}
{{#if isbn}}- ISBN: {{{isbn}}}{{/if}}
{{#if doi}}- DOI: {{{doi}}}{{/if}}
{{#if url}}- URL: {{{url}}}{{/if}}

Citation Style: {{{citationStyle}}}

Generate the citation in the specified style. If any information is missing, do your best with the available data but prioritize accuracy over completeness. State the citation style you used in the 'citationStyleUsed' field.`,
});

const smartCitationGeneratorFlow = ai.defineFlow(
  {
    name: 'smartCitationGeneratorFlow',
    inputSchema: SmartCitationGeneratorInputSchema,
    outputSchema: SmartCitationGeneratorOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
