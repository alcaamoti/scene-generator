import { z } from 'zod';
import { ShotOutputSchema } from '../tools/shot-generator';

export const StoryBeatSchema = z.object({
    id: z.number().describe('A unique identifier for the story beat.'),
    action: z.string().describe('A brief description of the main action or event that occurs in this story beat.'),
    purpose: z.string().describe('The purpose or function of this story beat within the overall narrative.'),
    characters: z.array(z.string()).optional().describe('Capitalized names of the characters involved in this story beat.'),
    has_dialog: z.boolean().describe('Indicates whether this story beat includes dialog between characters.'),
    dialog_turns: z.array(z.object({
        character: z.string().describe('The name of the character speaking.'),
        dialog: z.string().describe('The dialog spoken by the character.')
    })).optional().describe('An array of dialog turns if the story beat includes dialog. Each turn includes the character name and their spoken dialog.'),
    shots: z.array(ShotOutputSchema).optional().describe('An array of shot descriptions generated for this story beat.')
});