import { z } from 'zod';
import { StoryBeatSchema } from './story-beat';
import { LocationPrefixEnum, TimeOfDayEnum } from './enums';



const ShotSchema = z.object({
  description: z.string()
});

const CharacterSchema = z.object({
  name: z.string(),
  template: z.string()
});

const IncidentalCharacterSchema = z.object({
  name: z.string(),
  character_description: z.string()
});

const SceneSchema = z.object({
  time_of_day: TimeOfDayEnum,
  location: z.string(),
  location_pov: LocationPrefixEnum,
  primary_characters: z.array(z.string()),
  incidental_characters: z.array(IncidentalCharacterSchema),
  story_beats: z.array(StoryBeatSchema).optional()
});

const SceneObjectSchema = z.object({
  order: z.number(),
  name: z.string(),
  summary: z.string(),
  prose: z.string(),
  scene: SceneSchema
});

export type SceneObject = z.infer<typeof SceneObjectSchema>;
export type Scene = z.infer<typeof SceneSchema>;
export type Character = z.infer<typeof CharacterSchema>;
export type IncidentalCharacter = z.infer<typeof IncidentalCharacterSchema>;
export type Shot = z.infer<typeof ShotSchema>;
export type TimeOfDay = z.infer<typeof TimeOfDayEnum>;
export type LocationPrefix = z.infer<typeof LocationPrefixEnum>;

export { SceneObjectSchema };