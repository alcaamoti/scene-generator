import {z} from 'zod';


export const DialogShotSchema = z.object({
    scene_part: z.string().describe('A part of the scene where a character or characters are speaking.'),
    dialog_turns: z.array(z.object({
        character: z.string().describe('The name of the character speaking.'),
        dialog: z.string().describe('The dialog spoken by the character.')
    })),
    shot_description: z.string().describe('A detailed visual description of the shot capturing the dialog scene.')
})