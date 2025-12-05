import 'dotenv/config';
import { generateObject, generateText, streamObject, streamText, stepCountIs, tool } from "ai";
import { Scene } from "../schemas/scene";
import { anthropic } from "@ai-sdk/anthropic";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import { generateActionShot, generateCutawayShot, generateDialogSingleShot, generateEstablishingShot, generateInsertShot, generateIntenseReactionShot, generateMasterShot, generateMediumReactionShot, generateOverTheShoulderDialogShots, generatePOVShot, markSceneComplete, ShotOutput } from '../tools/shot-generator';
import { SCENE_DIRECTOR_SYSTEM_PROMPT } from '../prompts/system-prompts';
import { MODEL_DEFAULTS } from '../config';

export const sceneDirectorAgent = async (scene: Scene) => {
    const shots: ShotOutput[] = [];
    const result = streamText({
        model: openai(MODEL_DEFAULTS.scene_director_model),
        system: SCENE_DIRECTOR_SYSTEM_PROMPT,
        prompt: `
            scene: ${JSON.stringify(scene, null, 2)}
        `,
        tools: {
            generateDialogSingleShot,
            generateEstablishingShot,
            generateMasterShot,
            generateInsertShot,
            generatePOVShot,
            generateMediumReactionShot,
            generateIntenseReactionShot,
            generateActionShot,
            generateCutawayShot,
            // generateDialogTwoShot,
            generateOverTheShoulderDialogShots,
            markSceneComplete
        },
        toolChoice: 'required',
        stopWhen: ({steps}) => {
            return steps.some(step => {
                return step.toolResults.some(toolCall => toolCall.toolName === 'markSceneComplete');
            })
        },
        maxRetries: 1

    });

    // Stream tool results as they happen
    for await (const part of result.fullStream) {
        // if (part.type === 'tool-call') {
        //     console.log(`\n🎬 Calling: ${part.toolName}`);
        //     console.log(`   Args: ${JSON.stringify(part.input, null, 2)}`);
        // }
        
        if (part.type === 'tool-result') {
            console.log(`- Scene director called ${part.toolName}:`);
            console.log(`   ${JSON.stringify(part.output, null, 2)}`);
            
            if (part.toolName !== 'markSceneComplete') {
                shots.push(part.output as ShotOutput);
            }
        }
        // part.
        // if (part.type === 'finish-step') {
        //     console.log(`\n--- Step finished (${part.usage.promptTokens} in / ${part.usage.completionTokens} out) ---`);
        // }
    }

    return shots;
}