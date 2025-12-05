import 'dotenv/config';
import {anthropic} from '@ai-sdk/anthropic';
import {openai} from '@ai-sdk/openai';
import {generateText, generateObject, tool} from 'ai';
// import {SceneObjectSchema} from './schemas/scene';
import {z} from 'zod';
import * as fs from 'fs';
import { SceneObject, SceneObjectSchema } from './schemas/scene';
import { StoryBeatSchema } from './schemas/story-beat';
import { NORMALIZE_PROSE_SYSTEM_PROMPT, PROSE_TO_SCENES_SYSTEM_PROMPT, STORY_BEATS_SYSTEM_PROMPT } from './prompts/system-prompts';
import { sceneDirectorAgent } from './agents/scene-director';
import { MODEL_DEFAULTS } from './config';
import promptInput from './prompt-input.json';

const promptText = promptInput.promptText;
const promptCharacters = promptInput.characters;


const getScenesFromProse = async (prose: string, primary_characters: string[]) => {
    const result = await generateObject({
        model: anthropic(MODEL_DEFAULTS.story_generation_model),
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
        model: anthropic(MODEL_DEFAULTS.story_generation_model),
        system: NORMALIZE_PROSE_SYSTEM_PROMPT,
        prompt: `
        prose: ${prose}
        `,
    });
    return result.text;
}

const generateStoryBeats = async (prose_part: string, prose: string, scene: SceneObject) => {
    const result = await generateObject({
        model: anthropic(MODEL_DEFAULTS.story_generation_model),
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
    console.log('Normalizing prose...');
    const normalizedProse = await normalizeProse(promptText);
    // console.log('Normalized Prose:', normalizedProse);
    
    console.log('Generating scenes from normalized prose...');
    const sceneObject = await getScenesFromProse(normalizedProse, promptCharacters.map(c => c.name));
    const generatedScenes = [];
    let count = 0;
    
    for(const scene of sceneObject.scenes) {
        console.log(`Generating Scene ${count + 1}: ${scene.name}\nScene Summary: ${scene.summary}`);
        const thisScene = scene;

        console.log(`Generating story beats for Scene ${count + 1}: ${thisScene.name}`);
        const {story_beats} = await generateStoryBeats(scene.prose, normalizedProse, scene);

        console.log(`Scene ${count + 1} has ${story_beats.length} story beats.`);
        thisScene.scene.story_beats = story_beats;

        console.log(`Starting scene director agent to generate shots for Scene ${count + 1}: ${thisScene.name}`);
        //@ts-ignore
        const shotList = await sceneDirectorAgent(thisScene);

        console.log(`Shots generated for Scene ${count + 1}: ${thisScene.name}. The scene has ${shotList.length} shots.`);
        for(let i = 0; i < thisScene.scene.story_beats.length; i++) {
            thisScene.scene.story_beats[i].shots = shotList.filter(shot => shot.story_beat_id === thisScene.scene.story_beats![i].id);
        }
        generatedScenes.push(thisScene);

        count++;
        
        // Limit the number of generated scenes for testing purposes
        // if(count === 1) break;
    }
    const outputData = {
        source_prose: promptText,
        normalized_prose: normalizedProse,
        generated_scenes: generatedScenes,
        timestamp: new Date().toISOString()
    };
    
    const outputFolder = './generated-scenes';
    if (!fs.existsSync(outputFolder)) {
        fs.mkdirSync(outputFolder, { recursive: true });
    }
    
    const firstSceneName = generatedScenes[0]?.name || 'scene';
    const sanitizedName = firstSceneName.toLowerCase().replace(/[^a-z0-9]/g, '_');
    const timestamp = new Date().toISOString().replace(/[-:\.T]/g, '').slice(0, 14);
    const filename = `${sanitizedName}_${timestamp}.json`;
    
    fs.writeFileSync(`${outputFolder}/${filename}`, JSON.stringify(outputData, null, 2));
    console.log(`Generated scenes written to ${outputFolder}/${filename}`);
}

main();