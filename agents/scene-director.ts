import 'dotenv/config';
import { generateObject, generateText, streamObject, streamText, stepCountIs, tool } from "ai";
import { Scene } from "../schemas/scene";
import { anthropic } from "@ai-sdk/anthropic";
import { openai } from "@ai-sdk/openai";
import { z } from "zod";
import { generateActionShot, generateCutawayShot, generateDialogSingleShot, generateEstablishingShot, generateInsertShot, generateIntenseReactionShot, generateMasterShot, generateMediumReactionShot, generateOverTheShoulderDialogShots, generatePOVShot, markSceneComplete, ShotOutput } from '../tools/shot-generator';
import { SCENE_DIRECTOR_SYSTEM_PROMPT } from '../system-prompts';

export const sceneDirectorAgent = async (scene: Scene) => {
    const shots: ShotOutput[] = [];
    const result = await generateText({
        model: openai('gpt-5'),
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
        onStepFinish: ({toolCalls, toolResults, text, usage }) => {
            console.log(`\n--- Scene Director Step Completed ---`);
            
            // if (toolCalls?.length) {
            //     console.log('Tool calls:');
            //     for (const call of toolCalls) {
            //         console.log(`  - ${call.toolName}(${JSON.stringify(call.input, null, 2)})`);
            //     }
            // }
            
            if (toolResults?.length) {
                console.log('Scene Director Decision: ');
                for (const result of toolResults) {
                    console.log(`  - ${result.toolName}: ${JSON.stringify(result.output, null, 2)}`);
                }
            }
            
            if (text) {
                console.log('Text:', text);
            }
            
            if (usage) {
                console.log(`Tokens: ${usage.inputTokens} in / ${usage.outputTokens} out`);
            }
        },
        maxRetries: 1

    });

    for (const step of result.steps) {
        for (const toolResult of step.toolResults) {
            if (toolResult.toolName !== 'markSceneComplete') {
                shots.push(toolResult.output as ShotOutput);
            }
        }
    }
    return shots;
}