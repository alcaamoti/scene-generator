# Character Profiler

An interactive command-line tool for creating detailed character profiles through a structured questionnaire across three phases.

## Features

- **Phase 1: Physical Characteristics** - Name, species, race, age, gender, height, build, appearance, and distinctive features
- **Phase 2: Background & Social Standing** - Occupation, education, social status, living situation, beliefs, reputation, interests, and authority relationships  
- **Phase 3: Behavioral & Personality Scenarios** - 8 situational questions to reveal character psychology, followed by premise generation guidance
- **Processing between phases** - Simulated analysis time between each phase
- **Complete character summary** - Organized output of all responses for easy reference

## Usage

Run the character profiler using one of these methods:

```bash
# Using tsx directly
npx tsx generate-character-profile.ts

# Or if you add the npm script to package.json
npm run profile
```

## Output

The program will guide you through:

1. **Phase 1**: Basic physical characteristics and demographics
2. **Phase 2**: Social background, occupation, beliefs, and community standing  
3. **Phase 3**: Behavioral scenarios that reveal personality traits and motivations
4. **Analysis Phase**: Guidance for creating a Pre-Transformation Premise

At the end, you'll receive a complete character profile summary and framework for developing your character's core premise in the format:

> "[Character's driving motivation/disposition] leads to [what they gain/lose]"

## Example Premises

- "Marcus's obsessive need for control leads to professional success but destroys his relationships"
- "Sarah's blind trust in others leads to deep friendships but repeated betrayals"  
- "Jake's fear of commitment leads to freedom but perpetual loneliness"

## Technical Details

- Built with TypeScript and Node.js
- Uses readline interface for interactive prompts
- Compatible with ES modules
- Exports `CharacterProfiler` class and `CharacterProfile` interface for programmatic use