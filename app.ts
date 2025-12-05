import 'dotenv/config';
import {anthropic} from '@ai-sdk/anthropic';
import {openai} from '@ai-sdk/openai';
import {generateText, generateObject} from 'ai';
// import {SceneObjectSchema} from './schemas/scene';
import {z} from 'zod';
import * as fs from 'fs';
import { MODEL_DEFAULTS } from './config';


const TimeOfDayEnum = z.enum(['DAY', 'NIGHT']);
const LocationPrefixEnum = z.enum(['INTERIOR', 'EXTERIOR', 'MIXED']);

const ShotSchema = z.object({
  description: z.string()
});

const CharacterSchema = z.object({
  name: z.string(),
  character_description: z.string()
});

const SceneSchema = z.object({
  time_of_day: TimeOfDayEnum,
  location: z.string(),
  location_prefix: LocationPrefixEnum,
  description: z.string(),
  narration: z.string(),
  incidental_characters: z.array(CharacterSchema),
  shots: z.array(ShotSchema)
});

const SceneObjectSchema = z.object({
  name: z.string(),
  summary: z.string(),
  source_text: z.string(),
  scenes: z.array(SceneSchema)
});

export type SceneObject = z.infer<typeof SceneObjectSchema>;
export type Scene = z.infer<typeof SceneSchema>;
export type Character = z.infer<typeof CharacterSchema>;
export type Shot = z.infer<typeof ShotSchema>;
export type TimeOfDay = z.infer<typeof TimeOfDayEnum>;
export type LocationPrefix = z.infer<typeof LocationPrefixEnum>;

type CharacterInput = {
    name: string;
    hero?: boolean;
    template: string;
}[];

const EXAMPLE_TEXT = `Rita was always a spunky girl. She always had great ambitions. In her village, her community always thought of her as someone who could become their leader. But while she was a spunky, she didn’t have faith that she could be what they wanted her to be. Her father, Saul, is known as a great man. Everyone looked up to him, and in her, they saw a future becoming a great person as well. It was a sunny day by the beach when a particular incident happened. Rita had been building a raft and she wanted to take it to sea. Saul was known as being one of the best rafters in the history of the village. He had great feats, having won many races.`
const SCENE_TEXT_1 = `Rita was always a spunky girl. She always had great ambitions. In her village, her community always thought of her as someone who could become their leader. But while she was a spunky, she didn’t have faith that she could be what they wanted her to be.`;
const SCENE_TEXT_2 = `Her father, Saul, is known as a great man. Everyone looked up to him, and in her, they saw a future becoming a great person as well.`;
const SCENE_TEXT_3 = `It was a sunny day by the beach when a particular incident happened. Rita had been building a raft and she wanted to take it to sea.`;
const SCENE_TEXT_4 = `Saul was known as being one of the best rafters in the history of the village. He had great feats, having won many races.`;
const EXAMPLE_PROMPT_CHARACTERS = [{
    name: 'RITA',
    hero: true,
    template: 'A young girl living on a fictional small tropical island village called Tanoa.',
  }, {
    name: 'SAUL',
    template: 'A man living on a fictional small tropical island village called Tanoa.'
    }];

const promptText =  `Michael had a visit to the doctor on Wednesday. He wasn't looking forward to it. His optometrist wanted to get him new spectacles and thought it would be prudent for him to see an ophthalmologist to double check on his eye to make sure that it was healthy. Michael showed up to the doctor's office. He went to the counter. He checked in. He filled out all the paperwork. He gave his insurance card, his credit card so he could pay his co-payment. And he sat. And he waited. After some time, someone called him in. Hey, Michael, we're ready for you. They brought him to a room and they asked him several questions. What is your medical history? Do you drink? Do you smoke? Do you have problems with your eyes? Do you see things like floaters? Eventually, when all the questions were asked, he had to do some tests. He did one test with bright lights flashing his eyes. They dropped drops in his eyes, dilating them so they could see his eyes better. And then, after all the tests were done, he finally got to see the doctor. A doctor looked at his test and saw something he did not like one bit. There was something in the eye that the doctor thought would be very dangerous if it did not get fixed. So Michael, hearing all of this, asked the doctor, what should he do? And the doctor said, well, I have a fix and I can fix it right now for you.`
const promptCharacters = [{
    name: 'MICHAEL',
    hero: true,
    template: 'A young male cyclops living in fictional new york city where everyone has a unique body feature.',
  }, {
    name: 'DR. SCOPEFIELD',
    template: 'An opthalmologist working in fictional new york city where everyone has a unique body feature.',
  }];


const splitTextByScene = async (text: string) => {
    const result = await generateObject({
        model: openai(MODEL_DEFAULTS.openai_nano_5),
        system: `You are a helpful text splitter that splits text by logical scene breaks. To determine a scene break, look for changes in location, time, or significant shifts in the narrative.
        
        Return the result as a JS array with scene_text property. 
        
        Example:

        Text: "${EXAMPLE_TEXT}"

        Result: 
        {
            scenes: [
                {"scene_text": "${SCENE_TEXT_1}"},
                {"scene_text": "${SCENE_TEXT_2}"},
                {"scene_text": "${SCENE_TEXT_3}"}
                {"scene_text": "${SCENE_TEXT_4}"}
            ]
        }
        `,
        prompt: `Text: "${text}"`,
        schema: z.object({
            scenes: z.array(z.object({scene_text: z.string()})),
        }),
    });
    return result.object;
}


const buildSceneObject = async (sceneText: string, textSource: string, characters: CharacterInput, previousSceneSourceText: string | null) => {
    const result = await generateObject({
        model: anthropic(MODEL_DEFAULTS.anthropic_haiku),
        system: `You are a helpful assistant that creates a detailed scene object from the provided text. 
        
        Here are your rules to follow when building the scene object:
        1. A scene should have a clear time_of_day, location, description, narration, characters, and shots.
        2. Scenes are segmented by location, time, or significant shifts in the narrative.
        3. The narration should be concise, and align closely with the shots, providing a narrative to be recited alongside the shots as images without describing the shots.
        4. Shots are expensive so there should only be shots that are necessary to outline the scene.
        5. The shots are still image shots so they should be detailed visual representations that capture a moment in a single image. 
        6. There should only be one action or point of view per shot to maintain clarity and to make sure the visual can be conveyed in a single image.
        7. Shots should reference primary_characters and incidental_characters by name when possible to make sure the character is clearly identified.
        8. Shot descriptions should include camera angles and framing (e.g., CLOSE UP, WIDE SHOT, OTS) to provide a clear visual perspective.
        9. Character positions, pose, expressions, and actions should be clearly described in the shots, when applicable.

        The scene object should include the following properties:

        {
            name: name of the scene,
            summary: short overview of the chapter,
            source_text: the exact source material from where the scene is extrapolated,
            previous_scene_source_text: the exact source material from where the previous scene is extrapolated (if applicable, otherwise null),
            scenes: [
                {
                    time_of_day: whether the time of day is DAY, NIGHT
                    location: location of the scene 
                    location_prefix: whether the location for the scene is INTERIOR, EXTERIOR, OR MIXED
                    description: short description of the scene,
                    narration: narrative that would be recited during the scene to relay what is happening,
                    incidental_characters: [
                        {
                            name: name or title of a character that incidental to the scene,
                            character_description: brief description of the character that captures their essence
                        }
                    ],
                    shots: [
                        {
                            description: detailed visual description of a shot that builds the scene
                        }
                    ]
                }
            ]
        }

        Example:
        
        text_source: "${EXAMPLE_TEXT}"
        primary_characters: ${EXAMPLE_PROMPT_CHARACTERS.forEach(c => c.hero?`\n- protagonist: ${c.name} = ${c.template}`: `\n- ${c.name} = ${c.template}`)}
        scene_text: "${SCENE_TEXT_1}"
        previous_scene_text: "null"

        Result: {
        
            name: Introducing Rita,
            summary: Rita is introduced as a precocious girl who her village has great hopes for the future.
            previous_scene_source_text: null,
            source_text: Rita was always a spunky girl. She always had great ambitions. In her village, her community always thought of her as someone who could become their leader. But while she was a spunky, she didn’t have faith that she could be what they wanted her to be.
            scenes: [
                {
                    time_of_day: DAY
                    location: BEACH SHORE
                    location_prefix: EXTERIOR
                    description: Rita is in a lineup for a beach race with 5 other children who look about her age. She exudes confidence against her opponents, and as she races, she beats them decisively. While she is happy about her win, the attention from the village people causes her to shy away.
                    narration: At the edge of the shoreline, six young racers stand ready. Among them, Rita—calm, steady, eyes shining with quiet determination. She holds her ground, confidence radiating from her small frame. The race begins. Feet pound against the sand, but Rita surges ahead, each stride stronger than the last. Her opponents fade behind her, the finish line drawing closer, closer—until she breaks through, leaving no doubt who the victor is. Triumph lights her face, but as the cheers of the village swell around her, her smile softens. The weight of so many eyes makes her retreat inward. For Rita, victory is sweet, but the spotlight… not as welcome.,
                    incidental_characters: [
                        {
                            name: 2nd Place Racer,
                            character_description: A boy in the race who is the closest competitor to Rita, but ultimately falls behind.
                        }
                    ],
                    shots: [
                        {
                            description: WIDE SHOT - A golden beach stretching out under a bright blue sky as six children line up barefoot at the shoreline with waves curling in the background. Behind them, crowd of villagers, cheering and clapping.
                        },
                        {
                            description: FULL SHOT - RITA stands tall, hands on hips, shoulders back, confident yet calm while the other kids shuffle nervously.
                        },
                        {
                            description: WIDE SHOT - A couple of the other children glance nervously at RITA as they stand in their marks.
                        },
                        {
                            description: CLOSE UP - RITA is on her marks, eyes focused straight ahead, breathing steady.
                        },
                        {
                            description: INSERT - The flag snaps down.
                        },
                        {
                            description: CLOSE UP - Sand scatters under small feet as the racers launch forward.
                        },
                        {
                            description: PROFILE SHOT - RITA hair whips in the wind, her arms pump with precision as opponents fall behind in the frame.
                        },
                        {
                            description: WIDE SHOT - RITA is clearly in front, the others trailing several paces back.
                        },
                        {
                            description: FULL SHOT - RITA sprints through the finish line ribbon, sand kicking up around her feet, arms pumping, face lit with victory.
                        },
                        {
                            description: MEDIUM SHOT - RITA smiles wide, chest heaving with exertion, eyes bright with pride.
                        },
                        {
                            description: WIDE SHOT - Families cheering.
                        },
                        {
                            description: CLOSE UP - RITA steps back, lowering her head, her smile faded into shyness as she is overwhelmed by the attention.
                        }
                    ]
                }
            ]
            }
        `,
        prompt: `
            text_source: "${textSource}"
            primary_characters: ${characters.map(c => c.hero?`\n- protagonist: ${c.name} = ${c.template}`: `\n- ${c.name} = ${c.template}`).join('')}
            scene_text: "${sceneText}"
            previous_scene_text: "${previousSceneSourceText ? previousSceneSourceText : 'null'}"}
        `,
        schema: SceneObjectSchema,
    })
    return result.object;
}

const main = async () => {
    const scenes = await splitTextByScene(promptText);
    const characters = promptCharacters;

    console.log('Split scenes:', scenes);

    const sceneObjects = [];
    let previousSceneText: string | null = null;
    for (let i = 0; i < 1; i++) {
        const scene = scenes.scenes[i];
        const sceneObject = await buildSceneObject(scene.scene_text, promptText, characters, previousSceneText);
        previousSceneText = scene.scene_text;
        console.log(`Scene Object ${i + 1}:`, JSON.stringify(sceneObject, null, 2));
        sceneObjects.push(sceneObject);
    }

    // Write all scenes to a JSON file
    const outputData = {
        source_text: promptText,
        generated_scenes: sceneObjects,
        timestamp: new Date().toISOString()
    };
    
    fs.writeFileSync('./generated-scenes.json', JSON.stringify(outputData, null, 2));
    console.log('Generated scenes written to generated-scenes.json');
}

main();