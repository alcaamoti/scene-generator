import 'dotenv/config';
import {anthropic} from '@ai-sdk/anthropic';
import {openai} from '@ai-sdk/openai';
import {generateText, generateObject, tool} from 'ai';
// import {SceneObjectSchema} from './schemas/scene';
import {z} from 'zod';
import * as fs from 'fs';
import { SceneObject, SceneObjectSchema } from './schemas/scene';
import { StoryBeatSchema } from './schemas/story-beat';
import { NORMALIZE_PROSE_SYSTEM_PROMPT, PROSE_TO_SCENES_SYSTEM_PROMPT, STORY_BEATS_SYSTEM_PROMPT } from './system-prompts';
import { sceneDirectorAgent } from './agents/scene-director';
import { MODEL_DEFAULTS } from './config';



const promptText =  `Michael had a visit to the doctor on Wednesday. He wasn't looking forward to it. His optometrist wanted to get him new spectacles and thought it would be prudent for him to see an ophthalmologist to double check on his eye to make sure that it was healthy. Michael showed up to the doctor's office. He went to the counter. He checked in. He filled out all the paperwork. He gave his insurance card, his credit card so he could pay his co-payment. And he sat. And he waited. After some time, someone called him in. Hey, Michael, we're ready for you. They brought him to a room and they asked him several questions. What is your medical history? Do you drink? Do you smoke? Do you have problems with your eyes? Do you see things like floaters? Eventually, when all the questions were asked, he had to do some tests. He did one test with bright lights flashing his eyes. They dropped drops in his eyes, dilating them so they could see his eyes better. And then, after all the tests were done, he finally got to see the doctor. A doctor looked at his test and saw something he did not like one bit. There was something in the eye that the doctor thought would be very dangerous if it did not get fixed. So Michael, hearing all of this, asked the doctor, what should he do? And the doctor said, well, I have a fix and I can fix it right now for you.`
const promptCharacters = [{
    name: 'MICHAEL',
    hero: true,
    template: 'A young male cyclops living in fictional new york city where everyone has a unique body feature.',
  }, {
    name: 'DR. SCOPEFIELD',
    template: 'An opthalmologist working in fictional new york city where everyone has a unique body feature.',
  }];


const getScenesFromProse = async (prose: string, primary_characters: string[]) => {
    const result = await generateObject({
        model: anthropic(MODEL_DEFAULTS.anthropic_haiku),
        system: PROSE_TO_SCENES_SYSTEM_PROMPT,
        prompt: `
        prose: ${prose}
        primary_characters: ${primary_characters.map(c => `\n- ${c}`).join('')}
        
        `,
        schema: z.object({scenes: z.array(SceneObjectSchema)}),
    });
    return result.object;
}

const normalizeProse = async (prose: string) => {
    const result = await generateText({
        model: anthropic(MODEL_DEFAULTS.anthropic_haiku),
        system: NORMALIZE_PROSE_SYSTEM_PROMPT,
        prompt: `
        prose: ${prose}
        `,
    });
    return result.text;
}

const generateStoryBeats = async (prose_part: string, prose: string, scene: SceneObject) => {
    const result = await generateObject({
        model: anthropic(MODEL_DEFAULTS.anthropic_haiku),
        system: STORY_BEATS_SYSTEM_PROMPT,
        prompt: `
        prose_context: ${prose}
        prose_part: "${prose_part}"
        scene_summary: ${scene.summary}
        time_of_day: ${scene.scene.time_of_day}
        location: ${scene.scene.location}
        location_pov: ${scene.scene.location_pov}
        primary_characters: ${scene.scene.primary_characters.map(c => `\n- ${c}`).join('')}
        incidental_characters: ${scene.scene.incidental_characters.map(c => `\n- ${c.name}: ${c.character_description}`).join('')}
        `,
        schema: z.object({
            story_beats: z.array(StoryBeatSchema)
        })
    });
    return result.object;
}



const main = async () => {
    console.log('Starting scene generation process...');
    console.log('1: Normalizing prose...');
    const normalizedProse = await normalizeProse(promptText);
    // console.log('Normalized Prose:', normalizedProse);
    
    console.log('2: Generating scenes from normalized prose...');
    const sceneObject = await getScenesFromProse(normalizedProse, promptCharacters.map(c => c.name));
    const generatedScenes = [];
    let count = 0;
    
    for(const scene of sceneObject.scenes) {
        console.log(`Generating Scene ${count + 1}: ${scene.name} - ${scene.summary}`);
        const thisScene = scene;

        console.log(`Generating story beats for Scene ${count + 1}: ${thisScene.name}`);
        const {story_beats} = await generateStoryBeats(scene.prose, normalizedProse, scene);

        console.log(`Scene ${count + 1} has ${story_beats.length} story beats.`);
        thisScene.scene.story_beats = story_beats;

        console.log(`Starting scene director agent to generate shots for Scene ${count + 1}: ${thisScene.name}`);
        //@ts-ignore
        const shotList = await sceneDirectorAgent(thisScene);

        console.log(`Shots generated for ${thisScene.name}. The scene has ${shotList.length} shots.`);
        for(let i = 0; i < thisScene.scene.story_beats.length; i++) {
            thisScene.scene.story_beats[i].shots = shotList.filter(shot => shot.story_beat_id === thisScene.scene.story_beats![i].id);
        }
        generatedScenes.push(thisScene);

        count++;
        // Limit the number of generated scenes for testing purposes
        if(count === 1) break;
    }

    // Write all scenes to a JSON file
    const outputData = {
        source_prose: promptText,
        normalized_prose: normalizedProse,
        generated_scenes: generatedScenes,
        timestamp: new Date().toISOString()
    };
    
    fs.writeFileSync('./generated-scenes.json', JSON.stringify(outputData, null, 2));
    console.log('Generated scenes written to generated-scenes.json');

    
    
    // const sceneObj = JSON.parse(testScene);
    // const shotList = await sceneDirectorAgent(sceneObj);
    // console.log('Shot List:', shotList);
}

main();