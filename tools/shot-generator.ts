import {tool} from 'ai';
import {z} from 'zod';
import { TimeOfDay } from '../schemas/scene';

import { LocationPrefixEnum, TimeOfDayEnum } from '../schemas/enums';


export type LocationPrefix = z.infer<typeof LocationPrefixEnum>;

export const ShotOutputSchema = z.object({
        story_beat_id: z.number(),
        shot: z.string(),
        shot_description: z.string(),
        dialog: z.array(z.string()).optional()
    });

export type ShotOutput = z.infer<typeof ShotOutputSchema>;

export const generateDialogSingleShot = tool({
    description: 'Generate a dialog single shot. Use this shot when you need to focus on a particular character that is speaking.',
    inputSchema: z.object({
      story_beat_id: z.number().describe('The id of the story beat this dialog shot is covering.'),
      character: z.string().describe('The name of the character speaking.'),
      dialog: z.array(z.string()).describe('The dialog spoken by the character.'),
    }),
    execute: ({character, dialog, story_beat_id
    }: {
        character: string;
        dialog: string[];
        story_beat_id: number;
    }) => ({
        story_beat_id,
        shot: `MEDIUM SHOT - Angle on ${character}.`,
        shot_description: `A medium shot capturing ${character}, focusing on their facial expressions and body language as they speak. The background is softly blurred to keep the attention on ${character}.`,
        dialog: [
            `${dialog.map(d => `"${character}: ${d}"`).join(',\n            ')}`
        ]
    }),
    outputSchema: ShotOutputSchema
});

export const generateEstablishingShot = tool({
    description: 'Generate an establishing shot. Use this shot to set the scene and provide context for where the scene takes place.',
    inputSchema: z.object({
      story_beat_id: z.number().describe('The id of the story beat this establishing shot is covering.'),
      location: z.string().describe('The location where the scene is set.'),
      time_of_day: TimeOfDayEnum.describe('The time of day for the scene (e.g., MORNING, AFTERNOON, EVENING, NIGHT, DAY).'),
      weather: z.string().optional().describe('The weather conditions during the scene (e.g., sunny, rainy, foggy).'),
    }),
    execute: ({location, time_of_day, weather, story_beat_id}: {
        location: string;
        time_of_day: TimeOfDay;
        weather?: string;
        story_beat_id: number;
    }) => ({
        story_beat_id,
        shot: `WIDE SHOT - Establishing shot of ${location} at ${time_of_day}${weather ? ` during ${weather}` : ''}.`,
        shot_description: `A wide shot that captures the entire setting of ${location}, showcasing its key features and atmosphere. The lighting reflects the time of day, with ${time_of_day === 'NIGHT' ? 'dim, ambient lighting and shadows' : time_of_day === 'MORNING' ? 'soft, golden light' : time_of_day === 'AFTERNOON' ? 'bright, clear light' : 'warm, fading light'}. If applicable, the weather adds to the mood of the scene.`
    }),
    outputSchema: ShotOutputSchema
});

export const generateMasterShot = tool({
    description: 'Generate a master shot. Use this shot to establish the overall composition and spatial relationships within the scene.',
    inputSchema: z.object({
        story_beat_id: z.number().describe('The id of the story beat this master shot is covering.'),
      location: z.string().describe('The location where the scene is set.'),
      characters: z.array(z.string()).describe('The names of the characters present in the scene.'),
      location_pov: LocationPrefixEnum.describe('Whether the location for the scene is INTERIOR, EXTERIOR, OR MIXED'),
      dialog: z.array(z.object({
        character: z.string().describe('The name of the character speaking.'),
        dialog: z.string().describe('The dialog spoken by the character.')
      })).optional().describe('An array of dialog turns if the story beat includes dialog. Each turn includes the character name and their spoken dialog.')
    }),
    execute: ({location, characters, location_pov, story_beat_id, dialog}: {
        story_beat_id: number;
        location: string;
        location_pov: LocationPrefix;
        characters: string[];
        dialog?: {character: string; dialog: string}[];
    }) => (dialog ? {
            "story_beat_id": story_beat_id,
            "shot": `WIDE SHOT - Master shot of ${location} featuring ${characters.join(', ')}.`,
            "shot_description": `A wide shot at ${location}, ensuring all characters (${characters.join(', ')}) are visible and their interactions can be observed. ${location_pov === 'INTERIOR' ? 'The shot captures the interior details and ambiance of the setting.' : location_pov === 'EXTERIOR' ? 'The shot highlights the outdoor environment and its elements.' : 'The shot balances both interior and exterior aspects, showing how they interact.'}`,
            "dialog": dialog.map(d => `"${d.character}: ${d.dialog}"`)
        } : {
            "story_beat_id": story_beat_id,
            "shot": `WIDE SHOT - Master shot of ${location} featuring ${characters.join(', ')}.`,
            "shot_description": `A wide shot at ${location}, ensuring all characters (${characters.join(', ')}) are visible and their interactions can be observed. ${location_pov === 'INTERIOR' ? 'The shot captures the interior details and ambiance of the setting.' : location_pov === 'EXTERIOR' ? 'The shot highlights the outdoor environment and its elements.' : 'The shot balances both interior and exterior aspects, showing how they interact.'}`
        })
    ,
    outputSchema: ShotOutputSchema
});

export const generateInsertShot = tool({
    description: 'Generate an insert shot. Use this shot to highlight a specific detail or object within the scene only if it is critical to the narrative.',
    inputSchema: z.object({
        story_beat_id: z.number().describe('The id of the story beat this insert shot is covering.'),
      insert_detail: z.string().describe('The specific detail or object to be highlighted in the insert shot.'),
    }),
    execute: async ({insert_detail, story_beat_id}: {
        insert_detail: string;
        story_beat_id: number;
    }) => ({
        "story_beat_id": story_beat_id,
        "shot": `CLOSE-UP SHOT - Insert shot on ${insert_detail}.`,
        "shot_description": `A close-up shot focusing on ${insert_detail}. This shot draws attention to ${insert_detail}, letting the viewer know that it is an important detail within the scene.`
    }),
    outputSchema: ShotOutputSchema
});


export const generatePOVShot = tool({
    description: 'Generate a point-of-view shot. Use this shot to show the scene from a character\'s perspective.',
    inputSchema: z.object({
        story_beat_id: z.number().describe('The id of the story beat this POV shot is covering.'),
      pov_from: z.string().describe('The name of the character whose point of view is being shown.'),
      pov_to: z.string().describe('The name of the character, object, or scene that the point of view is directed towards.'),
    }),
    execute: async ({pov_from, pov_to, story_beat_id}: {
        pov_from: string;
        pov_to: string;
        story_beat_id: number;
    }) => ({
        story_beat_id,
        shot: `POV SHOT - Point-of-view shot from ${pov_from}'s perspective, looking at ${pov_to}.`,
        shot_description: `A shot that captures the scene from the perspective of ${pov_from}, allowing the audience to see what they see.`
    }),
    outputSchema: ShotOutputSchema
});

export const generateOverTheShoulderDialogShots = tool({
    description: 'Generate an over-the-shoulder dialog shot. Use this shot to capture a character speaking to another character. This shot should be used in pairs to show both sides of the conversation.',
    inputSchema: z.object({
        story_beat_id: z.number().describe('The id of the story beat this over-the-shoulder shot is covering.'),
        speaker: z.string().describe('The name of the character who is speaking.'),
        listener: z.string().describe('The name of the character who is listening.'),
        dialog: z.array(z.string()).describe('The dialog spoken by the speaker character.'),
    }),
    execute: async ({story_beat_id, speaker, listener, dialog}: {
        story_beat_id: number;
        speaker: string;
        listener: string;
        dialog: string[];
    }) => ({
        story_beat_id,
        shot: `OVER-THE-SHOULDER SHOT - Over-the-shoulder shot on ${speaker} over the shoulder of ${listener}.`,
        shot_description: `This shot that captures ${speaker} from behind ${listener}, seeing just over ${listener}'s shoulder which is slightly out of focus.`,
        dialog: dialog.map(d => `"${speaker}: ${d}"`)
    }),
    outputSchema: ShotOutputSchema
});

// export const generateDialogTwoShot = tool({
//     description: 'Generate a dialog two shot. Use this shot to capture two characters speaking to each other within the same frame. Typically used before other dialog shots to establish the interaction between the two characters.',
//     inputSchema: z.object({
//         story_beat_id: z.number().describe('The id of the story beat this two shot is covering.'),
//         character_1: z.string().describe('The name of the first character.'),
//         character_2: z.string().describe('The name of the second character.'),
//         dialog: z.array(z.object({
//             character: z.string().describe('The name of the character speaking.'),
//             dialog: z.string().describe('The dialog spoken by the character.')
//         })).describe('An array of dialog turns between the two characters. Each turn includes the character name and their spoken dialog.'),
//     }),
//     execute: async ({story_beat_id, character_1, character_2, dialog}: {
//         story_beat_id: number;
//         character_1: string;
//         character_2: string;
//         dialog: {character: string; dialog: string}[];
//     }) => ({
//         story_beat_id,
//         shot: `TWO SHOT - Two shot of ${character_1} and ${character_2} speaking to each other.`,
//         shot_description: `This shot captures ${character_1} and ${character_2} within the same frame, allowing the audience to see their interaction and dialogue.`,
//         dialog: dialog.map(d => `"${d.character}: ${d.dialog}"`)

//     }),
//     outputSchema: ShotOutputSchema
// });

export const generateCutawayShot = tool({
    description: 'Generate a cutaway shot. Use this shot to show something other than the main action, often to provide context or show a reaction.',
    inputSchema: z.object({
        story_beat_id: z.number().describe('The id of the story beat this cutaway shot is covering.'),
        cutaway_detail: z.string().describe('The specific detail or object to be shown in the cutaway shot.'),
    }),
    execute: async ({cutaway_detail, story_beat_id}: {
        cutaway_detail: string;
        story_beat_id: number;
    }) => ({
        "story_beat_id": story_beat_id,
        "shot": `CUTAWAY SHOT - Cutaway shot to ${cutaway_detail}.`,
        "shot_description": `A shot that briefly interrupts the main action to show ${cutaway_detail}, providing additional context or emphasizing a reaction within the scene.`
    }),
    outputSchema: ShotOutputSchema
});

export const generateActionShot = tool({
    description: 'Generate an action shot. Use this shot to capture a character in motion or a significant action within the scene.',
    inputSchema: z.object({
        story_beat_id: z.number().describe('The id of the story beat this action shot is covering.'),
        action_detail: z.string().describe('The specific action or movement to be shown in the action shot.'),
    }),
    execute: async ({action_detail, story_beat_id}: {
        action_detail: string;
        story_beat_id: number;
    }) => ({
        "story_beat_id": story_beat_id,
        "shot": `ACTION SHOT - Action shot of ${action_detail}.`,
        "shot_description": `This shot captures the dynamic movement of ${action_detail}, emphasizing the physicality and energy of the scene.`
    }),
    outputSchema: ShotOutputSchema
});

export const generateMediumReactionShot = tool({
    description: 'Generate a medium reaction shot. Use this shot to capture a character\'s response to an event or interaction.',
    inputSchema: z.object({
        story_beat_id: z.number().describe('The id of the story beat this reaction shot is covering.'),
        character: z.string().describe('The name of the character reacting.'),
        reaction_detail: z.string().describe('The specific reaction or emotion to be shown in the shot.'),
    }),
    execute: async ({reaction_detail, story_beat_id, character}: {
        reaction_detail: string;
        story_beat_id: number;
        character: string;
    }) => ({
        "story_beat_id": story_beat_id,
        "shot": `REACTION SHOT - Medium shot of ${character}\'s reaction: ${reaction_detail}.`,
        "shot_description": `This shot captures ${character} from the waist up, focusing on their facial expressions and body language as they react to the situation: ${reaction_detail}.`
    }),
    outputSchema: ShotOutputSchema
});


export const generateIntenseReactionShot = tool({
    description: 'Generate an intense reaction shot. Use this shot to capture a character\'s strong emotional response to an event.',
    inputSchema: z.object({
        story_beat_id: z.number().describe('The id of the story beat this reaction shot is covering.'),
        character: z.string().describe('The name of the character reacting.'),
        reaction_detail: z.string().describe('The specific reaction or emotion to be shown in the shot.'),
    }),
    execute: async ({reaction_detail, story_beat_id, character}: {
        reaction_detail: string;
        story_beat_id: number;
        character: string;
    }) => ({
        "story_beat_id": story_beat_id,
        "shot": `REACTION SHOT - Close-up shot of ${character}\'s intense reaction: ${reaction_detail}.`,
        "shot_description": `This shot captures the raw emotion of ${character} as they react to the situation: ${reaction_detail}.`
    }),
    outputSchema: ShotOutputSchema
});

export const markSceneComplete = tool({
    description: 'Call this when all necessary shots for the scene have been generated',
    inputSchema: z.object({
        reason: z.string().describe('Why the scene is complete')
    }),
    execute: async ({ reason }: {
        reason: string 
    }) => ({ 
        complete: true, 
        reason

    }),
    outputSchema: z.object({
        complete: z.boolean(),
        reason: z.string()
    })
});


export const generateTitleShot = {}

export const generateTransitionShot = {}

export const generateMontageShots = {}

export const generateMonalogueShot = {}