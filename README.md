# Scene Generator

Generate scenes from text prose using generative AI. This tool takes a story description and transforms it into detailed scenes with story beats and shot lists.

## Features

- **Prose Normalization**: Cleans and standardizes input text
- **Scene Generation**: Automatically breaks prose into structured scenes
- **Story Beats**: Generates detailed story beats for each scene
- **Shot Lists**: Creates shot-by-shot breakdowns using an AI scene director agent

## Prerequisites

- Node.js (v18 or higher recommended)
- pnpm package manager
- API keys for:
  - Anthropic (Claude)
  - OpenAI (GPT)

## Installation

1. Clone the repository and navigate to the project directory:

   ```bash
   cd scene-generator
   ```

2. Install dependencies:

   ```bash
   pnpm install
   ```

3. Create a `.env` file in the project root with your API keys:

   ```env
   ANTHROPIC_API_KEY=your_anthropic_api_key_here
   OPENAI_API_KEY=your_openai_api_key_here
   ```

## Configuration

### Input Configuration

Edit `prompt-input.json` to specify your story and characters:

```json
{
  "promptText": "Your story prose goes here...",
  "characters": [
    {
      "name": "CHARACTER_NAME",
      "hero": true,
      "template": "Character description..."
    }
  ]
}
```

### Model Configuration

The AI models used can be configured in `config.ts`:

- `scene_director_model`: Model used for generating shots (default: GPT)
- `story_generation_model`: Model used for story/scene generation (default: Claude Sonnet)

## Usage

Run the scene generation script:

```bash
pnpm start
```

Or directly with tsx:

```bash
npx tsx generate-scenes.ts
```

The script will:

1. Normalize the input prose
2. Generate scenes from the normalized prose
3. Create story beats for each scene
4. Generate detailed shot lists via the scene director agent
5. Save the output to `generated-scenes/` as a JSON file

## Output

Generated scenes are saved to the `generated-scenes/` directory as JSON files with the naming convention:

```
{scene_name}_{timestamp}.json
```

The output includes:

- `source_prose`: Original input text
- `normalized_prose`: Processed prose
- `generated_scenes`: Array of scenes with story beats and shots
- `timestamp`: Generation timestamp

## Project Structure

```
├── generate-scenes.ts    # Main entry point
├── config.ts             # Model configuration
├── prompt-input.json     # Input prose and characters
├── agents/
│   └── scene-director.ts # AI agent for shot generation
├── prompts/
│   ├── sample-prose.ts   # Sample prose examples
│   └── system-prompts.ts # System prompts for AI models
├── schemas/
│   ├── enums.ts          # Enum definitions
│   ├── scene.ts          # Scene schema
│   ├── shots.ts          # Shot schema
│   └── story-beat.ts     # Story beat schema
├── tools/
│   └── shot-generator.ts # Shot generation utilities
└── generated-scenes/     # Output directory
```

## License

ISC
