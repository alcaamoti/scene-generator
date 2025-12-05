export const EXAMPLE_PROSE = `Rita is a spunky girl with great ambitions. In her village, her community always thought of her as someone who could become their leader. While she was a spunky, she had doubts that she could be what they wanted her to be. Her father, Saul, is known as a great man. Everyone looked up to him, and in her, they saw a future becoming a great person as well. It was a sunny day by the beach when a particular incident happened. Rita had been building a raft and she wanted to take it to sea. Saul was known as being one of the best rafters in the history of the village. He had great feats, having won many races. Rita saw taking a raft to sea as way to prove to herself and to everyone else that she could be the leader they see in her father. So she started building a raft. Before the day of the incident, Saul discovered Rita’s raft and confronted her about it. He didn’t her want to start rafting because he thought it would be too dangerous for her. He didn’t think she was ready, so when she explained her plan, he bitterly admonished her. Sad but undeterred, a few days after their confrontation, Rita took the raft to a remote part of the beach and she set sail on the raft. She did splendidly. The raft she designed worked exactly as she hoped and she rode the waves with confidence. Her glorious moment was, however, short lived. A giant wave came rushing towards Rita. It was so massive that she had no chance to outrun it. The giant wave wall came crashing down on her, destroying her raft and taking her out far away from the shore.`
export const EXAMPLE_NORMALIZED_PROSE = `The village pinned their hopes on Rita like a badge she never asked to wear. Everyone whispered about her father Saul's legendary rafting victories, watching Rita with expectant eyes that burned with the same fervor they once held for him. But Rita carried a secret weight—the gnawing fear that she would crumble under their golden expectations. Would she prove their faith justified, or would she become the village's greatest disappointment? Rita hammered and lashed wood together in secret, crafting her escape from doubt. Each plank of her raft represented a step toward proving herself worthy of her father's shadow. But when Saul discovered her hidden project, his fury erupted like a storm. He forbade her dangerous plan, his words cutting deeper than any wave could. Yet as he walked away, Rita's jaw set with determination—she would sail whether he blessed it or not. The raft sliced through the water like Rita's dreams had always imagined, carrying her beyond the safety of shallow waters. For precious moments, she was not Saul's daughter or the village's hope—she was simply Rita, master of her own destiny. The sun sparkled on the waves as she navigated with growing confidence, her heart soaring with vindication. Then the horizon darkened, and a monstrous wall of water rose before her like the ocean's final judgment. The wave towered above Rita like a liquid mountain, blotting out the sun and her newfound confidence in one terrible instant. Her raft—her proof, her rebellion, her hope—splintered into driftwood as the crushing water claimed everything. The ocean dragged her thrashing body away from shore, away from her village, away from anyone who might save her. Now Rita faced a question more terrifying than any doubt about leadership: would she even survive to disappoint them?`
export const EXAMPLE_PROSE_PART_1 = `Rita is a spunky girl with great ambitions. In her village, her community always thought of her as someone who could become their leader. While she was a spunky, she had doubts that she could be what they wanted her to be. Her father, Saul, is known as a great man. Everyone looked up to him, and in her, they saw a future becoming a great person as well. It was a sunny day by the beach when a particular incident happened.`;
export const EXAMPLE_PROSE_PART_2 = `Rita had been building a raft and she wanted to take it to sea. Saul was known as being one of the best rafters in the history of the village. He had great feats, having won many races. Rita saw taking a raft to sea as way to prove to herself and to everyone else that she could be the leader they see in her father. So she started building a raft.`;
export const EXAMPLE_PROSE_PART_3 = `Before the day of the incident, Saul discovered Rita’s raft and confronted her about it. He didn’t her want to start rafting because he thought it would be too dangerous for her. He didn’t think she was ready, so when she explained her plan, he bitterly admonished her.`;
export const EXAMPLE_PROSE_PART_4 = `Sad but undeterred, a few days after their confrontation, Rita took the raft to a remote part of the beach and she set sail on the raft. She did splendidly.`;
export const EXAMPLE_PROSE_PART_5 = `The raft she designed worked exactly as she hoped and she rode the waves with confidence.`;
export const EXAMPLE_PROSE_PART_6 = `Her glorious moment was, however, short lived. A giant wave came rushing towards Rita. It was so massive that she had no chance to outrun it. The giant wave wall came crashing down on her, destroying her raft and taking her out far away from the shore.`;

export const EXAMPLE_PROSE_CHARACTERS = ['RITA', 'SAUL'];


const testScene = `    {
      "order": 1,
      "name": "Filling Out Medical Forms",
      "summary": "Michael anxiously fills out medical forms in the waiting room, his hands trembling as he worries about what might be wrong with his eyes.",
      "prose": "Michael's hands trembled as he filled out the medical forms, each question a reminder that something might be seriously wrong with his eyes. What had started as a simple request from his optometrist now felt like walking toward an executioner's block. The waiting room walls seemed to close in as he wondered what hidden danger lurked behind his everyday vision. Would this routine visit destroy the life he'd built, or would he walk out with nothing more than a clean bill of health?",
      "scene": {
        "time_of_day": "DAY",
        "location": "DOCTOR'S OFFICE WAITING ROOM",
        "location_pov": "INTERIOR",
        "primary_characters": [
          "MICHAEL"
        ],
        "incidental_characters": [],
        "story_beats": [
          {
            "id": 1,
            "action": "Michael sits in the waiting room and begins filling out medical forms",
            "purpose": "To establish the setting and introduce Michael's nervous state as he prepares for his eye examination",
            "characters": [
              "MICHAEL"
            ],
            "has_dialog": false
          },
          {
            "id": 2,
            "action": "Michael's hands tremble as he fills out each question on the forms",
            "purpose": "To show Michael's growing anxiety and physical manifestation of his fear about potential eye problems",
            "characters": [
              "MICHAEL"
            ],
            "has_dialog": false
          },
          {
            "id": 3,
            "action": "Michael reflects on how this routine optometrist referral now feels ominous",
            "purpose": "To reveal the backstory of why he's there and contrast his initial expectations with current dread",
            "characters": [
              "MICHAEL"
            ],
            "has_dialog": false
          },
          {
            "id": 4,
            "action": "Michael feels the waiting room walls closing in as he contemplates worst-case scenarios",
            "purpose": "To intensify the claustrophobic atmosphere and show Michael's spiraling thoughts about his future",
            "characters": [
              "MICHAEL"
            ],
            "has_dialog": false
          }
        ]
      }
    }`;