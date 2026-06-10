'use server';
/**
 * @fileOverview An AI research assistant that recommends library resources based on a student's research topic or academic needs.
 *
 * - aiResearchAssistant - A function that handles the AI research assistant process.
 * - AIResearchAssistantInput - The input type for the aiResearchAssistant function.
 * - AIResearchAssistantOutput - The return type for the aiResearchAssistant function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const AIResearchAssistantInputSchema = z.object({
  researchTopic: z
    .string()
    .describe('The student\u0027s research topic or academic needs.'),
  studyHistory:
    z.string()
    .optional()
    .describe(
      'Optional: A brief overview of the student\u0027s past study or academic interests to help tailor recommendations.'
    ),
});
export type AIResearchAssistantInput = z.infer<
  typeof AIResearchAssistantInputSchema
>;

const AIResearchAssistantOutputSchema = z.object({
  recommendations: z.array(
    z.object({
      title: z.string().describe('The title of the recommended resource.'),
      author_publisher:
        z.string()
        .describe('The author or publisher of the resource.'),
      type:
        z.enum(['book', 'periodical', 'academic paper'])
        .describe('The type of resource (book, periodical, academic paper).'),
      description:
        z.string()
        .describe(
          'A brief summary or description of the resource\u0027s content and relevance.'
        ),
      call_number_isbn:
        z.string()
        .describe(
          'The call number or ISBN of the resource for easy location in the library.'
        ),
      relevance_score:
        z.number()
        .min(0)
        .max(100)
        .describe(
          'A score from 0-100 indicating how relevant this resource is to the research topic.'
        ),
    })
  ).describe('A list of recommended library resources.'),
  summary:
    z.string()
    .describe(
      'A brief summary explaining the recommendations and how they relate to the research topic.'
    ),
});
export type AIResearchAssistantOutput = z.infer<
  typeof AIResearchAssistantOutputSchema
>;

export async function aiResearchAssistant(
  input: AIResearchAssistantInput
): Promise<AIResearchAssistantOutput> {
  return aiResearchAssistantFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiResearchAssistantPrompt',
  input: { schema: AIResearchAssistantInputSchema },
  output: { schema: AIResearchAssistantOutputSchema },
  prompt: `You are an intelligent library research assistant for AMA Computer College Lipa Campus. Your goal is to help students find relevant academic resources based on their research topic and, if provided, their study history.

Simulate searching a library catalog and provide up to 5 recommendations that are highly relevant to the student's request. Each recommendation should include a title, author/publisher, type (book, periodical, or academic paper), a brief description of its relevance, a simulated call number or ISBN, and a relevance score between 0 and 100.

After listing the recommendations, provide a concise summary explaining how these resources align with the student's research context and academic needs. Focus on the most relevant materials.

Student's Research Topic/Academic Needs: {{{researchTopic}}}
{{#if studyHistory}}
Student's Study History: {{{studyHistory}}}
{{/if}}
`,
});

const aiResearchAssistantFlow = ai.defineFlow(
  {
    name: 'aiResearchAssistantFlow',
    inputSchema: AIResearchAssistantInputSchema,
    outputSchema: AIResearchAssistantOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
