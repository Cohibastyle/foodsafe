// Curriculum content for the Ontario Food Handler study site.
// Original educational material covering the standard topics common to
// accredited Ontario food handler certification programs. Not copied from
// any single provider's copyrighted guide.

export interface QuestionSeed {
  prompt: string;
  explanation: string;
  difficulty: number;
  choices: { text: string; correct?: boolean }[];
  isExam?: boolean;
}

export interface FlashcardSeed {
  front: string;
  back: string;
}

export interface SectionSeed {
  heading: string;
  body: string;
}

export interface ModuleSeed {
  slug: string;
  title: string;
  description: string;
  icon: string;
  study: {
    title: string;
    sections: SectionSeed[];
    flashcards: FlashcardSeed[];
  };
  quiz: {
    title: string;
    questions: QuestionSeed[];
  };
}

export const modules: ModuleSeed[] = [
  {
    slug: 'intro-food-safety',
    title: 'Intro to Food Safety',
    description: 'Why food safety matters and what foodborne illness is.',
    icon: '🍎',
    study: {
      title: 'Food Safety Basics',
      sections: [
        {
          heading: 'What is food safety?',
          body:
            'Food safety means handling, preparing, and storing food in ways that prevent foodborne illness. A **food handler** is anyone who works with food, food equipment, or food-contact surfaces. In Ontario, food premises are regulated under the *Health Protection and Promotion Act* and **O. Reg. 493/17 (Food Premises)**, and many premises must have at least one certified food handler on site during operating hours.',
        },
        {
          heading: 'Foodborne illness',
          body:
            'A **foodborne illness** is a sickness caused by eating contaminated food. Common symptoms include nausea, vomiting, diarrhea, abdominal cramps, and fever. Symptoms can appear within hours or take several days. Most cases are preventable through good hygiene and temperature control.',
        },
        {
          heading: 'High-risk groups',
          body:
            'Some people are more vulnerable to severe illness. Remember the acronym **YOPI**: the **Y**oung, the **O**lder adults, **P**regnant people, and the **I**mmunocompromised. Food served to these groups deserves extra care.',
        },
        {
          heading: 'Potentially hazardous foods',
          body:
            'A **potentially hazardous food (PHF)**, also called a **TCS food** (Time/Temperature Control for Safety), supports the rapid growth of harmful bacteria. Examples include meat, poultry, fish, eggs, dairy, cooked rice and pasta, cut leafy greens, and cut tomatoes. These foods need strict temperature control.',
        },
      ],
      flashcards: [
        { front: 'What does YOPI stand for?', back: 'Young, Older adults, Pregnant, Immunocompromised — the highest-risk groups.' },
        { front: 'What is a TCS / potentially hazardous food?', back: 'A food that supports rapid bacterial growth and needs time/temperature control (e.g., meat, dairy, cooked rice).' },
        { front: 'Which Ontario regulation governs food premises?', back: 'O. Reg. 493/17 (Food Premises) under the Health Protection and Promotion Act.' },
        { front: 'What is a food handler?', back: 'Anyone who works with food, food equipment, or food-contact surfaces.' },
      ],
    },
    quiz: {
      title: 'Intro Quiz',
      questions: [
        {
          prompt: 'Which group is NOT part of the YOPI high-risk population?',
          explanation: 'YOPI = Young, Older adults, Pregnant, Immunocompromised. Healthy adults are not in this group.',
          difficulty: 1,
          choices: [
            { text: 'Young children' },
            { text: 'Healthy adults aged 25–40', correct: true },
            { text: 'Pregnant people' },
            { text: 'Immunocompromised individuals' },
          ],
          isExam: true,
        },
        {
          prompt: 'Which of the following is a potentially hazardous (TCS) food?',
          explanation: 'Cooked rice supports rapid bacterial growth (e.g., Bacillus cereus) and is a TCS food. Dry, low-moisture foods are not.',
          difficulty: 1,
          choices: [
            { text: 'Dry crackers' },
            { text: 'Cooked rice', correct: true },
            { text: 'Granulated sugar' },
            { text: 'Uncut whole lemon' },
          ],
          isExam: true,
        },
        {
          prompt: 'Foodborne illness is best described as:',
          explanation: 'It is illness caused by consuming contaminated food or drink.',
          difficulty: 1,
          choices: [
            { text: 'An allergy to food additives' },
            { text: 'Sickness caused by eating contaminated food', correct: true },
            { text: 'A reaction to spicy food' },
            { text: 'Indigestion from overeating' },
          ],
        },
        {
          prompt: 'Which Ontario regulation primarily governs food premises?',
          explanation: 'O. Reg. 493/17 (Food Premises) is made under the Health Protection and Promotion Act.',
          difficulty: 2,
          choices: [
            { text: 'O. Reg. 493/17 (Food Premises)', correct: true },
            { text: 'The Smoke-Free Ontario Act' },
            { text: 'The Liquor Licence Act' },
            { text: 'O. Reg. 213/91 (Construction)' },
          ],
          isExam: true,
        },
        {
          prompt: 'Symptoms of foodborne illness:',
          explanation: 'Onset varies widely — symptoms may appear within hours or take several days depending on the pathogen.',
          difficulty: 2,
          choices: [
            { text: 'Always appear within 10 minutes' },
            { text: 'Can appear within hours or take several days', correct: true },
            { text: 'Only ever include a skin rash' },
            { text: 'Never include fever' },
          ],
        },
      ],
    },
  },
  {
    slug: 'hazards-microbiology',
    title: 'Hazards & Microbes',
    description: 'Biological, chemical, and physical hazards, and how bacteria grow.',
    icon: '🦠',
    study: {
      title: 'Food Hazards & Bacteria',
      sections: [
        {
          heading: 'Three types of hazards',
          body:
            'Food can be contaminated by three hazard types:\n\n- **Biological** — bacteria, viruses, parasites, fungi (the most common cause of foodborne illness).\n- **Chemical** — cleaners, sanitizers, pesticides, or toxic metals leaching from equipment.\n- **Physical** — foreign objects like glass, metal, bone, hair, or jewellery.',
        },
        {
          heading: 'Bacteria vs. viruses vs. parasites',
          body:
            '**Bacteria** can multiply rapidly in food and some produce heat-stable toxins. **Viruses** (e.g., Norovirus, Hepatitis A) do not grow in food but are easily spread by infected handlers. **Parasites** (e.g., Trichinella, Anisakis) are often associated with undercooked meat and fish.',
        },
        {
          heading: 'FATTOM — what bacteria need to grow',
          body:
            'Bacteria need six conditions, remembered as **FATTOM**:\n\n- **F**ood — protein/carbohydrate-rich foods\n- **A**cidity — neutral to slightly acidic (pH 4.6–7.5)\n- **T**emperature — the danger zone, **4 °C to 60 °C**\n- **T**ime — about 2 hours to multiply to dangerous levels\n- **O**xygen — some need it, some do not\n- **M**oisture — measured as water activity (aw)\n\nControlling any one of these slows or stops growth.',
        },
        {
          heading: 'Spores and toxins',
          body:
            'Some bacteria such as *Clostridium botulinum* and *Bacillus cereus* form **spores** that survive normal cooking. Certain toxins (e.g., from *Staphylococcus aureus*) are **heat-stable** and are not destroyed by cooking — which is why preventing growth in the first place is essential.',
        },
      ],
      flashcards: [
        { front: 'What does FATTOM stand for?', back: 'Food, Acidity, Temperature, Time, Oxygen, Moisture — the conditions bacteria need to grow.' },
        { front: 'Name the three hazard types.', back: 'Biological, Chemical, and Physical.' },
        { front: 'Do viruses grow in food?', back: 'No. Viruses do not multiply in food but spread easily from infected handlers.' },
        { front: 'Why are spore-forming bacteria dangerous?', back: 'Their spores can survive normal cooking temperatures and later grow if food is mishandled.' },
        { front: 'What is the temperature danger zone?', back: '4 °C to 60 °C (40 °F to 140 °F).' },
      ],
    },
    quiz: {
      title: 'Hazards Quiz',
      questions: [
        {
          prompt: 'A piece of glass found in food is which type of hazard?',
          explanation: 'Foreign objects like glass, metal, and bone are physical hazards.',
          difficulty: 1,
          choices: [
            { text: 'Biological' },
            { text: 'Chemical' },
            { text: 'Physical', correct: true },
            { text: 'Nutritional' },
          ],
          isExam: true,
        },
        {
          prompt: 'In FATTOM, the two "T"s stand for:',
          explanation: 'FATTOM = Food, Acidity, Temperature, Time, Oxygen, Moisture.',
          difficulty: 2,
          choices: [
            { text: 'Texture and Taste' },
            { text: 'Temperature and Time', correct: true },
            { text: 'Toxin and Transport' },
            { text: 'Touch and Temperature' },
          ],
          isExam: true,
        },
        {
          prompt: 'Why is cooking not always enough to make food safe?',
          explanation: 'Some bacteria form heat-resistant spores and some produce heat-stable toxins that survive cooking.',
          difficulty: 2,
          choices: [
            { text: 'Cooking always kills everything' },
            { text: 'Some spores and toxins survive cooking temperatures', correct: true },
            { text: 'Cooking adds bacteria' },
            { text: 'Heat makes toxins stronger every time' },
          ],
          isExam: true,
        },
        {
          prompt: 'Norovirus in a kitchen is most often spread by:',
          explanation: 'Viruses do not grow in food; they spread from infected food handlers, often via unwashed hands.',
          difficulty: 2,
          choices: [
            { text: 'Bacteria multiplying in food' },
            { text: 'An infected handler with poor hand hygiene', correct: true },
            { text: 'Freezing food too long' },
            { text: 'Using too much sanitizer' },
          ],
        },
        {
          prompt: 'Controlling bacterial growth can be achieved by:',
          explanation: 'Removing or limiting any FATTOM factor (e.g., keeping food out of the danger zone) slows growth.',
          difficulty: 1,
          choices: [
            { text: 'Removing or limiting any FATTOM condition', correct: true },
            { text: 'Adding more moisture' },
            { text: 'Keeping food at room temperature' },
            { text: 'Increasing the time food sits out' },
          ],
        },
      ],
    },
  },
  {
    slug: 'personal-hygiene',
    title: 'Personal Hygiene',
    description: 'Handwashing, employee health, and good personal practices.',
    icon: '🧼',
    study: {
      title: 'Hygiene & Employee Health',
      sections: [
        {
          heading: 'Handwashing — the single most important step',
          body:
            'Wash hands at a designated **handwashing sink** (never a food-prep or dish sink). The steps: wet with warm water, apply soap, scrub all surfaces for at least **20 seconds**, rinse, and dry with a single-use paper towel. Use the towel to turn off the tap.',
        },
        {
          heading: 'When to wash',
          body:
            'Wash hands: before starting work and handling food; after using the washroom; after touching the face, hair, or body; after handling raw meat/poultry/fish; after coughing, sneezing, or smoking; after taking out garbage; and after any task that may contaminate hands.',
        },
        {
          heading: 'Employee health & reporting',
          body:
            'Food handlers who are ill should not work with food. The "big" symptoms that require staying home are **vomiting, diarrhea, jaundice, fever with sore throat, and infected cuts/wounds**. Handlers diagnosed with certain illnesses (e.g., *Salmonella*, *E. coli*, Hepatitis A, Norovirus) must be excluded and report to a supervisor.',
        },
        {
          heading: 'Personal practices',
          body:
            'Wear clean clothing and effective hair restraints. Keep fingernails short, clean, and unpolished. Cover cuts with a **waterproof bandage** and a single-use glove. Do not wear jewellery (except a plain band). Never eat, chew gum, or spit in food-prep areas. Gloves are not a substitute for handwashing and must be changed between tasks.',
        },
      ],
      flashcards: [
        { front: 'How long should you scrub when washing hands?', back: 'At least 20 seconds, covering all surfaces.' },
        { front: 'Name the "big" symptoms that require staying home.', back: 'Vomiting, diarrhea, jaundice, fever with sore throat, and infected cuts.' },
        { front: 'Can gloves replace handwashing?', back: 'No. Gloves are not a substitute for handwashing and must be changed between tasks.' },
        { front: 'How should a cut on the hand be handled?', back: 'Cover it with a waterproof bandage and wear a single-use glove over it.' },
      ],
    },
    quiz: {
      title: 'Hygiene Quiz',
      questions: [
        {
          prompt: 'How long should you scrub your hands with soap?',
          explanation: 'Scrub all surfaces for at least 20 seconds before rinsing.',
          difficulty: 1,
          choices: [
            { text: 'At least 20 seconds', correct: true },
            { text: '2 seconds' },
            { text: 'Exactly 5 minutes' },
            { text: 'Only until they look wet' },
          ],
          isExam: true,
        },
        {
          prompt: 'A food handler has diarrhea. They should:',
          explanation: 'Diarrhea is a "big" symptom; the handler must not work with food and should report to a supervisor.',
          difficulty: 1,
          choices: [
            { text: 'Keep working but wear gloves' },
            { text: 'Not handle food and report to a supervisor', correct: true },
            { text: 'Only handle packaged food' },
            { text: 'Work as normal if they feel okay' },
          ],
          isExam: true,
        },
        {
          prompt: 'Which sink should be used for handwashing?',
          explanation: 'Only the designated handwashing sink should be used — never food-prep or dish sinks.',
          difficulty: 1,
          choices: [
            { text: 'The food-prep sink' },
            { text: 'The designated handwashing sink', correct: true },
            { text: 'The dishwashing sink' },
            { text: 'Any sink that is closest' },
          ],
          isExam: true,
        },
        {
          prompt: 'Wearing gloves means you:',
          explanation: 'Gloves do not replace handwashing and must be changed between tasks and when torn.',
          difficulty: 2,
          choices: [
            { text: 'Never need to wash your hands' },
            { text: 'Still must wash hands and change gloves between tasks', correct: true },
            { text: 'Can handle raw and ready-to-eat food without changing them' },
            { text: 'Can reuse them all day' },
          ],
        },
        {
          prompt: 'A small cut on a food handler\u2019s finger should be:',
          explanation: 'Cover with a waterproof bandage and a single-use glove to prevent contamination.',
          difficulty: 1,
          choices: [
            { text: 'Left uncovered' },
            { text: 'Covered with a waterproof bandage and a glove', correct: true },
            { text: 'Rinsed and ignored' },
            { text: 'Covered only with a cloth towel' },
          ],
        },
      ],
    },
  },
  {
    slug: 'receiving-storage',
    title: 'Receiving & Storage',
    description: 'Inspecting deliveries, FIFO, and safe storage order.',
    icon: '📦',
    study: {
      title: 'Purchasing, Receiving & Storage',
      sections: [
        {
          heading: 'Buy from approved sources',
          body:
            'Purchase food only from **approved, inspected suppliers**. Reject food from unapproved sources, home kitchens, or vehicles that are dirty or at the wrong temperature.',
        },
        {
          heading: 'Receiving & inspection',
          body:
            'Check deliveries promptly. **Reject** food that is: above safe temperature (cold food above 4 °C, frozen food showing signs of thawing/refreezing), in damaged or swollen cans, leaking packages, past expiry, or showing pests/off odours. Cold TCS food should arrive at **4 °C or colder** and frozen food **frozen solid**.',
        },
        {
          heading: 'FIFO — First In, First Out',
          body:
            '**FIFO** means using older stock before newer stock. Label and date items, and rotate so the oldest usable product is at the front. This minimizes spoilage and waste.',
        },
        {
          heading: 'Storage order in the fridge',
          body:
            'Store food to prevent drips from raw onto ready-to-eat items. Top to bottom by safe cooking temperature:\n\n1. **Ready-to-eat** foods (top)\n2. Whole fish/seafood\n3. Whole cuts of beef and pork\n4. Ground meats\n5. **Poultry** (bottom)\n\nKeep raw meat below and away from produce and cooked foods. Store chemicals **separately**, never above food.',
        },
      ],
      flashcards: [
        { front: 'What does FIFO mean?', back: 'First In, First Out — use older stock before newer stock.' },
        { front: 'At what temperature should cold TCS food be received?', back: '4 °C (40 °F) or colder.' },
        { front: 'What goes on the bottom shelf of the fridge?', back: 'Raw poultry (highest required cooking temperature), to prevent drips onto other foods.' },
        { front: 'Where should cleaning chemicals be stored?', back: 'Separately from food, and never above food or food-contact surfaces.' },
      ],
    },
    quiz: {
      title: 'Storage Quiz',
      questions: [
        {
          prompt: 'In a cooler, raw poultry should be stored:',
          explanation: 'Poultry has the highest cooking temperature, so it goes on the bottom to prevent drips onto other foods.',
          difficulty: 1,
          choices: [
            { text: 'On the top shelf' },
            { text: 'On the bottom shelf, below other foods', correct: true },
            { text: 'Next to ready-to-eat salads' },
            { text: 'Above raw beef' },
          ],
          isExam: true,
        },
        {
          prompt: 'FIFO stock rotation means:',
          explanation: 'First In, First Out — the oldest usable stock is used first.',
          difficulty: 1,
          choices: [
            { text: 'Fastest In, Fastest Out' },
            { text: 'First In, First Out — use oldest stock first', correct: true },
            { text: 'Freeze It, Forget It Often' },
            { text: 'Fresh Items For Office' },
          ],
          isExam: true,
        },
        {
          prompt: 'You receive chicken at 10 °C. You should:',
          explanation: 'Cold TCS food must arrive at 4 °C or colder; 10 °C is in the danger zone and should be rejected.',
          difficulty: 2,
          choices: [
            { text: 'Accept it and cool it later' },
            { text: 'Reject the delivery', correct: true },
            { text: 'Cook it immediately and store it' },
            { text: 'Freeze it right away' },
          ],
          isExam: true,
        },
        {
          prompt: 'A can of food is swollen and bulging. You should:',
          explanation: 'Swollen cans can indicate dangerous gas-producing bacteria (e.g., botulism). Reject and discard.',
          difficulty: 1,
          choices: [
            { text: 'Use it quickly before it spoils' },
            { text: 'Reject/discard it', correct: true },
            { text: 'Open it to check the smell' },
            { text: 'Store it for later' },
          ],
        },
        {
          prompt: 'Cleaning chemicals should be stored:',
          explanation: 'Chemicals must be stored separately and never above food or food-contact surfaces.',
          difficulty: 1,
          choices: [
            { text: 'Above the food prep table' },
            { text: 'Separately, away from and below food', correct: true },
            { text: 'Inside the walk-in cooler with produce' },
            { text: 'On the same shelf as dry goods' },
          ],
        },
      ],
    },
  },
  {
    slug: 'temperature-control',
    title: 'Temperature Control',
    description: 'The danger zone, cooking, cooling, reheating, and holding.',
    icon: '🌡️',
    study: {
      title: 'Time & Temperature Control',
      sections: [
        {
          heading: 'The temperature danger zone',
          body:
            'The **danger zone** is **4 °C to 60 °C (40 °F–140 °F)** — the range where bacteria multiply fastest. Keep cold food **at or below 4 °C** and hot food **at or above 60 °C**. TCS food should not spend more than **2 hours** total in the danger zone.',
        },
        {
          heading: 'Safe internal cooking temperatures',
          body:
            'Cook to these minimum internal temperatures (verified with a clean, calibrated probe thermometer):\n\n- **Poultry, stuffed foods, casseroles:** 74 °C (165 °F)\n- **Ground meat, mechanically tenderized meat:** 71 °C (160 °F)\n- **Pork, whole cuts of beef/veal/lamb:** 71 °C (160 °F)\n- **Fish:** 70 °C (158 °F)\n- **Whole-muscle roast beef (medium-rare):** 63 °C (145 °F) held appropriately',
        },
        {
          heading: 'Cooling — the 2-stage rule',
          body:
            'Cool hot TCS food quickly through the danger zone:\n\n- **Stage 1:** from 60 °C to 20 °C within **2 hours**\n- **Stage 2:** from 20 °C to 4 °C within the next **4 hours** (6 hours total)\n\nSpeed cooling using shallow pans, ice baths, ice paddles, or by dividing food into smaller portions.',
        },
        {
          heading: 'Reheating & holding',
          body:
            '**Reheat** cooked TCS food rapidly to **74 °C (165 °F)** within 2 hours before hot-holding. Reheat only once. **Hot-hold** at 60 °C or above and **cold-hold** at 4 °C or below. Check temperatures regularly with a calibrated thermometer. Calibrate probes using the **ice-point method** (0 °C in ice water).',
        },
      ],
      flashcards: [
        { front: 'What is the temperature danger zone?', back: '4 °C to 60 °C (40 °F–140 °F).' },
        { front: 'Minimum internal temperature for poultry?', back: '74 °C (165 °F).' },
        { front: 'What is the 2-stage cooling rule?', back: '60→20 °C within 2 hours, then 20→4 °C within 4 more hours (6 hours total).' },
        { front: 'Reheat cooked TCS food to what temperature?', back: '74 °C (165 °F) within 2 hours, and reheat only once.' },
        { front: 'How do you calibrate a probe thermometer?', back: 'Ice-point method: place in ice water and adjust to read 0 °C.' },
      ],
    },
    quiz: {
      title: 'Temperature Quiz',
      questions: [
        {
          prompt: 'What is the temperature danger zone?',
          explanation: 'Bacteria grow fastest between 4 °C and 60 °C.',
          difficulty: 1,
          choices: [
            { text: '0 °C to 4 °C' },
            { text: '4 °C to 60 °C', correct: true },
            { text: '60 °C to 100 °C' },
            { text: '-18 °C to 0 °C' },
          ],
          isExam: true,
        },
        {
          prompt: 'The minimum internal cooking temperature for chicken is:',
          explanation: 'Poultry must reach 74 °C (165 °F).',
          difficulty: 1,
          choices: [
            { text: '60 °C (140 °F)' },
            { text: '71 °C (160 °F)' },
            { text: '74 °C (165 °F)', correct: true },
            { text: '63 °C (145 °F)' },
          ],
          isExam: true,
        },
        {
          prompt: 'Hot TCS food must be cooled from 60 °C to 20 °C within:',
          explanation: 'Stage 1 of two-stage cooling is 60→20 °C within 2 hours.',
          difficulty: 2,
          choices: [
            { text: '2 hours', correct: true },
            { text: '6 hours' },
            { text: '30 minutes' },
            { text: '8 hours' },
          ],
          isExam: true,
        },
        {
          prompt: 'Reheated TCS food must reach what temperature, and how often can it be reheated?',
          explanation: 'Reheat to 74 °C (165 °F) within 2 hours, and only reheat once.',
          difficulty: 2,
          choices: [
            { text: '60 °C, unlimited times' },
            { text: '74 °C, only once', correct: true },
            { text: '40 °C, twice' },
            { text: '100 °C, three times' },
          ],
          isExam: true,
        },
        {
          prompt: 'Hot food on a buffet should be held at:',
          explanation: 'Hot-hold at 60 °C (140 °F) or above to stay out of the danger zone.',
          difficulty: 1,
          choices: [
            { text: '60 °C or above', correct: true },
            { text: '20 °C or above' },
            { text: '4 °C or below' },
            { text: 'Room temperature' },
          ],
        },
        {
          prompt: 'The best way to calibrate a probe thermometer is the:',
          explanation: 'Ice-point method: in ice water it should read 0 °C.',
          difficulty: 2,
          choices: [
            { text: 'Ice-point method (0 °C in ice water)', correct: true },
            { text: 'Guessing method' },
            { text: 'Freezer method (-18 °C)' },
            { text: 'Boiling-only method at 50 °C' },
          ],
        },
      ],
    },
  },
  {
    slug: 'cross-contamination-allergens',
    title: 'Cross-Contamination',
    description: 'Preventing cross-contamination and managing allergens.',
    icon: '🔀',
    study: {
      title: 'Cross-Contamination & Allergens',
      sections: [
        {
          heading: 'What is cross-contamination?',
          body:
            '**Cross-contamination** is the transfer of harmful microorganisms or allergens from one surface or food to another. Common routes: raw food touching ready-to-eat food, shared cutting boards/knives, dirty hands, and contaminated cloths.',
        },
        {
          heading: 'Preventing cross-contamination',
          body:
            'Separate raw and ready-to-eat foods. Use **colour-coded cutting boards** and separate utensils. Clean and sanitize surfaces between tasks. Store raw meats below ready-to-eat foods. Wash hands between handling raw and cooked items. Use separate cloths for cleaning vs. sanitizing.',
        },
        {
          heading: 'The priority food allergens',
          body:
            'Health Canada recognizes priority allergens. Remember them as common triggers: **milk, eggs, peanuts, tree nuts, sesame, soy, wheat/gluten, fish, crustaceans/shellfish, mustard, and sulphites.** Even a tiny amount can cause a severe reaction (**anaphylaxis**).',
        },
        {
          heading: 'Managing allergens',
          body:
            'Know the ingredients in every dish. Prevent allergen cross-contact by using clean, sanitized equipment and washed hands. Never guess — if unsure, tell the customer you cannot guarantee a dish is allergen-free. Anaphylaxis is a medical emergency; if it occurs, call **911**.',
        },
      ],
      flashcards: [
        { front: 'Define cross-contamination.', back: 'The transfer of harmful microorganisms or allergens from one food/surface to another.' },
        { front: 'How do colour-coded cutting boards help?', back: 'They keep raw and ready-to-eat foods separate, reducing cross-contamination.' },
        { front: 'Name several priority food allergens.', back: 'Milk, eggs, peanuts, tree nuts, sesame, soy, wheat, fish, shellfish, mustard, sulphites.' },
        { front: 'What is anaphylaxis?', back: 'A severe, potentially fatal allergic reaction — a medical emergency requiring 911.' },
      ],
    },
    quiz: {
      title: 'Cross-Contamination Quiz',
      questions: [
        {
          prompt: 'Using the same unwashed knife to cut raw chicken then lettuce is an example of:',
          explanation: 'Transferring bacteria from raw chicken to ready-to-eat lettuce is cross-contamination.',
          difficulty: 1,
          choices: [
            { text: 'Proper FIFO' },
            { text: 'Cross-contamination', correct: true },
            { text: 'Safe cooling' },
            { text: 'Calibration' },
          ],
          isExam: true,
        },
        {
          prompt: 'Colour-coded cutting boards are used to:',
          explanation: 'They separate raw proteins from ready-to-eat foods to prevent cross-contamination.',
          difficulty: 1,
          choices: [
            { text: 'Make the kitchen look nice' },
            { text: 'Keep raw and ready-to-eat foods separate', correct: true },
            { text: 'Cook food faster' },
            { text: 'Replace handwashing' },
          ],
          isExam: true,
        },
        {
          prompt: 'Which of these is a priority food allergen?',
          explanation: 'Peanuts are a priority allergen recognized by Health Canada.',
          difficulty: 1,
          choices: [
            { text: 'White rice' },
            { text: 'Peanuts', correct: true },
            { text: 'Iceberg lettuce' },
            { text: 'Olive oil' },
          ],
          isExam: true,
        },
        {
          prompt: 'A customer asks if a dish is nut-free and you are unsure. You should:',
          explanation: 'Never guess with allergens. Check ingredients or tell the customer you cannot guarantee it is allergen-free.',
          difficulty: 2,
          choices: [
            { text: 'Guess that it is probably fine' },
            { text: 'Check the ingredients or say you cannot guarantee it', correct: true },
            { text: 'Tell them all food has nuts' },
            { text: 'Ignore the question' },
          ],
        },
        {
          prompt: 'To prevent cross-contamination in storage, raw meat should be:',
          explanation: 'Store raw meat below and separate from ready-to-eat foods so juices do not drip onto them.',
          difficulty: 2,
          choices: [
            { text: 'Above ready-to-eat foods' },
            { text: 'Below and separate from ready-to-eat foods', correct: true },
            { text: 'Mixed in with salads' },
            { text: 'On the counter at room temperature' },
          ],
        },
      ],
    },
  },
  {
    slug: 'cleaning-sanitizing',
    title: 'Cleaning & Sanitizing',
    description: 'The difference between cleaning and sanitizing, and dishwashing.',
    icon: '🧴',
    study: {
      title: 'Cleaning & Sanitizing',
      sections: [
        {
          heading: 'Cleaning vs. sanitizing',
          body:
            '**Cleaning** removes visible dirt, grease, and food debris with detergent and water. **Sanitizing** reduces microorganisms on a clean surface to safe levels. You must **clean before you sanitize** — sanitizer does not work on dirty surfaces.',
        },
        {
          heading: 'The proper sequence',
          body:
            'For food-contact surfaces: **1) Scrape, 2) Wash with detergent, 3) Rinse, 4) Sanitize, 5) Air dry.** Air drying is preferred because towels can recontaminate surfaces.',
        },
        {
          heading: 'Sanitizer types & concentrations',
          body:
            'Common chemical sanitizers (always follow the label and test with strips):\n\n- **Chlorine (bleach):** ~100–200 ppm, ~7 °C+ water, 10–45 sec contact\n- **Quaternary ammonium (quats):** ~200 ppm per label\n- **Iodine:** ~12.5–25 ppm\n\nToo little sanitizer is ineffective; too much can be unsafe. **Heat sanitizing** uses hot water (e.g., a final rinse of at least **82 °C / 180 °F** in mechanical dishwashers).',
        },
        {
          heading: 'Manual dishwashing — three-sink method',
          body:
            'Use three sinks in order: **1) Wash** (detergent, ~43 °C+), **2) Rinse** (clean water), **3) Sanitize** (chemical solution or 77 °C+ hot water). Then **air dry**. Change water when it becomes dirty or cold.',
        },
      ],
      flashcards: [
        { front: 'What is the difference between cleaning and sanitizing?', back: 'Cleaning removes visible soil; sanitizing reduces microorganisms on an already-clean surface.' },
        { front: 'List the food-contact surface sequence.', back: 'Scrape, Wash, Rinse, Sanitize, Air dry.' },
        { front: 'Chlorine sanitizer concentration?', back: 'Roughly 100–200 ppm — always test with strips and follow the label.' },
        { front: 'What are the three sinks, in order?', back: 'Wash, Rinse, Sanitize (then air dry).' },
        { front: 'Why air dry instead of towel dry?', back: 'Towels can recontaminate the sanitized surface.' },
      ],
    },
    quiz: {
      title: 'Cleaning Quiz',
      questions: [
        {
          prompt: 'Which must happen first?',
          explanation: 'You must clean a surface before sanitizing; sanitizer does not work on soiled surfaces.',
          difficulty: 1,
          choices: [
            { text: 'Sanitize, then clean' },
            { text: 'Clean, then sanitize', correct: true },
            { text: 'They can be done in any order' },
            { text: 'Only sanitizing is needed' },
          ],
          isExam: true,
        },
        {
          prompt: 'The correct order for a three-compartment sink is:',
          explanation: 'Wash, Rinse, Sanitize — then air dry.',
          difficulty: 1,
          choices: [
            { text: 'Rinse, Wash, Sanitize' },
            { text: 'Wash, Rinse, Sanitize', correct: true },
            { text: 'Sanitize, Wash, Rinse' },
            { text: 'Wash, Sanitize, Rinse' },
          ],
          isExam: true,
        },
        {
          prompt: 'Sanitizing is best described as:',
          explanation: 'Sanitizing reduces microorganisms on a clean surface to safe levels.',
          difficulty: 1,
          choices: [
            { text: 'Removing visible grease only' },
            { text: 'Reducing microorganisms on a clean surface to safe levels', correct: true },
            { text: 'Drying dishes with a towel' },
            { text: 'Rinsing with cold water' },
          ],
          isExam: true,
        },
        {
          prompt: 'How should you verify sanitizer concentration?',
          explanation: 'Use test strips appropriate to the sanitizer and follow the manufacturer label.',
          difficulty: 2,
          choices: [
            { text: 'By smell' },
            { text: 'Using test strips and the product label', correct: true },
            { text: 'By guessing' },
            { text: 'By colour of the water only' },
          ],
        },
        {
          prompt: 'After sanitizing, dishes should be:',
          explanation: 'Air dried — towels can recontaminate the surface.',
          difficulty: 1,
          choices: [
            { text: 'Towel dried immediately' },
            { text: 'Air dried', correct: true },
            { text: 'Stacked while wet and warm' },
            { text: 'Wiped with the cleaning cloth' },
          ],
        },
      ],
    },
  },
  {
    slug: 'pest-facility',
    title: 'Pests & Facility',
    description: 'Pest control, equipment, and facility maintenance.',
    icon: '🐀',
    study: {
      title: 'Pest Control & Facilities',
      sections: [
        {
          heading: 'Why pests matter',
          body:
            'Pests like rodents, cockroaches, and flies carry pathogens and contaminate food and surfaces. Signs include droppings, gnaw marks, grease tracks, egg cases, and live or dead insects.',
        },
        {
          heading: 'Integrated Pest Management (IPM)',
          body:
            'IPM focuses on prevention: **Deny entry** (seal gaps, screen windows, close doors), **deny food and shelter** (clean spills, store food sealed and off the floor, remove garbage), and **work with a licensed pest control operator** for monitoring and treatment. Pesticides in food premises must be applied by licensed professionals.',
        },
        {
          heading: 'Facility & equipment',
          body:
            'Food-contact surfaces must be smooth, non-toxic, non-absorbent, and easy to clean. Maintain equipment in good repair. Keep floors, walls, and ceilings clean and intact. Provide adequate lighting, ventilation, and hot/cold running water. Garbage areas should be clean and have tight-fitting lids.',
        },
        {
          heading: 'Water & waste',
          body:
            'Use only **potable (drinkable) water** for food preparation and cleaning. Dispose of garbage and wastewater properly to avoid attracting pests and contaminating food.',
        },
      ],
      flashcards: [
        { front: 'What does IPM stand for?', back: 'Integrated Pest Management — a prevention-focused approach to pests.' },
        { front: 'Name some signs of pests.', back: 'Droppings, gnaw marks, grease tracks, egg cases, and live/dead insects.' },
        { front: 'Who should apply pesticides in a food premises?', back: 'A licensed pest control professional.' },
        { front: 'What kind of water must be used for food prep?', back: 'Potable (drinkable) water only.' },
      ],
    },
    quiz: {
      title: 'Pests Quiz',
      questions: [
        {
          prompt: 'IPM (Integrated Pest Management) focuses primarily on:',
          explanation: 'IPM emphasizes prevention — denying pests entry, food, and shelter.',
          difficulty: 1,
          choices: [
            { text: 'Spraying pesticide everywhere daily' },
            { text: 'Prevention: denying entry, food, and shelter', correct: true },
            { text: 'Ignoring small infestations' },
            { text: 'Using more food to distract pests' },
          ],
          isExam: true,
        },
        {
          prompt: 'Which is a sign of a pest problem?',
          explanation: 'Droppings and gnaw marks are clear evidence of pests.',
          difficulty: 1,
          choices: [
            { text: 'Clean, sealed floors' },
            { text: 'Droppings and gnaw marks', correct: true },
            { text: 'Properly dated stock' },
            { text: 'Calibrated thermometers' },
          ],
          isExam: true,
        },
        {
          prompt: 'Water used to prepare food must be:',
          explanation: 'Only potable (drinkable) water may be used for food preparation and cleaning.',
          difficulty: 1,
          choices: [
            { text: 'Potable (drinkable)', correct: true },
            { text: 'Any temperature of pond water' },
            { text: 'Rainwater collected outside' },
            { text: 'Greywater from dishwashing' },
          ],
          isExam: true,
        },
        {
          prompt: 'Food-contact surfaces should be:',
          explanation: 'They must be smooth, non-toxic, non-absorbent, and easy to clean.',
          difficulty: 2,
          choices: [
            { text: 'Rough and absorbent' },
            { text: 'Smooth, non-toxic, non-absorbent, and easy to clean', correct: true },
            { text: 'Made of untreated wood' },
            { text: 'Porous to hold moisture' },
          ],
        },
        {
          prompt: 'To deny pests entry you should:',
          explanation: 'Seal gaps, screen windows, and keep doors closed to keep pests out.',
          difficulty: 1,
          choices: [
            { text: 'Leave doors propped open for airflow' },
            { text: 'Seal gaps, screen windows, and keep doors closed', correct: true },
            { text: 'Store garbage indoors uncovered' },
            { text: 'Leave food out overnight' },
          ],
        },
      ],
    },
  },
  {
    slug: 'food-safety-management',
    title: 'Food Safety Systems',
    description: 'HACCP basics, inspections, and Ontario regulations.',
    icon: '📋',
    study: {
      title: 'Food Safety Management & HACCP',
      sections: [
        {
          heading: 'What is HACCP?',
          body:
            '**HACCP** (Hazard Analysis Critical Control Points) is a preventive system that identifies hazards and controls them at key steps. It is built on **7 principles**: 1) conduct a hazard analysis, 2) identify critical control points (CCPs), 3) set critical limits, 4) monitor CCPs, 5) establish corrective actions, 6) verify the system, and 7) keep records.',
        },
        {
          heading: 'Critical control points',
          body:
            'A **critical control point (CCP)** is a step where control is essential to prevent or eliminate a hazard — for example, **cooking** to a safe internal temperature, **cooling** within time limits, or **hot/cold holding**. Each CCP has a measurable **critical limit** (e.g., poultry to 74 °C).',
        },
        {
          heading: 'Ontario rules & inspections',
          body:
            'In Ontario, **O. Reg. 493/17 (Food Premises)** sets requirements for food premises, and **public health inspectors** conduct inspections. Many premises must have a **certified food handler** present during operating hours. Inspectors may issue orders, and serious violations can lead to closure. Toronto and other regions post inspection results publicly (e.g., DineSafe).',
        },
        {
          heading: 'Active managerial control',
          body:
            'Beyond passing inspections, operators should practice **active managerial control** — proactively building food safety into daily routines through training, standard operating procedures, monitoring, and record-keeping. A documented food safety plan protects customers and the business.',
        },
      ],
      flashcards: [
        { front: 'What does HACCP stand for?', back: 'Hazard Analysis Critical Control Points — a preventive food safety system.' },
        { front: 'How many HACCP principles are there?', back: 'Seven.' },
        { front: 'Give an example of a critical control point (CCP).', back: 'Cooking to a safe internal temperature; cooling within time limits; hot/cold holding.' },
        { front: 'Who conducts food premises inspections in Ontario?', back: 'Public health inspectors, under O. Reg. 493/17.' },
      ],
    },
    quiz: {
      title: 'Management Quiz',
      questions: [
        {
          prompt: 'HACCP stands for:',
          explanation: 'Hazard Analysis Critical Control Points.',
          difficulty: 1,
          choices: [
            { text: 'Hazard Analysis Critical Control Points', correct: true },
            { text: 'Healthy And Clean Cooking Process' },
            { text: 'Hot And Cold Control Points' },
            { text: 'Hand And Counter Cleaning Protocol' },
          ],
          isExam: true,
        },
        {
          prompt: 'A critical control point (CCP) is:',
          explanation: 'A step where control is essential to prevent or eliminate a food safety hazard, like cooking.',
          difficulty: 2,
          choices: [
            { text: 'A spot where customers wait' },
            { text: 'A step where control is essential to prevent a hazard', correct: true },
            { text: 'The cash register' },
            { text: 'Any random kitchen task' },
          ],
          isExam: true,
        },
        {
          prompt: 'How many principles make up HACCP?',
          explanation: 'HACCP is built on 7 principles.',
          difficulty: 1,
          choices: [
            { text: '3' },
            { text: '5' },
            { text: '7', correct: true },
            { text: '12' },
          ],
          isExam: true,
        },
        {
          prompt: 'In Ontario, food premises are inspected by:',
          explanation: 'Public health inspectors enforce O. Reg. 493/17.',
          difficulty: 1,
          choices: [
            { text: 'Public health inspectors', correct: true },
            { text: 'Firefighters only' },
            { text: 'The food handlers themselves alone' },
            { text: 'Customers' },
          ],
        },
        {
          prompt: 'Setting "poultry must reach 74 °C" is an example of a:',
          explanation: 'A measurable critical limit at the cooking CCP.',
          difficulty: 2,
          choices: [
            { text: 'Critical limit', correct: true },
            { text: 'Marketing slogan' },
            { text: 'Cleaning schedule' },
            { text: 'Pest control method' },
          ],
        },
      ],
    },
  },
];

// Additional exam-only questions to deepen the exam pool beyond per-lesson questions.
export const extraExamQuestions: { moduleSlug: string; question: QuestionSeed }[] = [
  {
    moduleSlug: 'temperature-control',
    question: {
      prompt: 'Cold TCS food on display should be held at or below:',
      explanation: 'Cold-hold at 4 °C (40 °F) or below to stay out of the danger zone.',
      difficulty: 1,
      isExam: true,
      choices: [
        { text: '4 °C (40 °F)', correct: true },
        { text: '10 °C (50 °F)' },
        { text: '15 °C (59 °F)' },
        { text: '20 °C (68 °F)' },
      ],
    },
  },
  {
    moduleSlug: 'temperature-control',
    question: {
      prompt: 'The maximum total time TCS food should spend in the danger zone is about:',
      explanation: 'TCS food should not be in the danger zone for more than ~2 hours total.',
      difficulty: 2,
      isExam: true,
      choices: [
        { text: '2 hours', correct: true },
        { text: '8 hours' },
        { text: '12 hours' },
        { text: '24 hours' },
      ],
    },
  },
  {
    moduleSlug: 'personal-hygiene',
    question: {
      prompt: 'You should wash your hands after all of the following EXCEPT:',
      explanation: 'Handwashing is required after using the washroom, handling raw meat, and coughing/sneezing — not "after putting on a clean apron" alone.',
      difficulty: 2,
      isExam: true,
      choices: [
        { text: 'Using the washroom' },
        { text: 'Handling raw meat' },
        { text: 'Putting on a clean apron', correct: true },
        { text: 'Coughing or sneezing into your hand' },
      ],
    },
  },
  {
    moduleSlug: 'cross-contamination-allergens',
    question: {
      prompt: 'The safest way to thaw frozen chicken is:',
      explanation: 'Thaw in the refrigerator (4 °C), under cold running water, in the microwave (if cooked immediately), or as part of cooking — never on the counter.',
      difficulty: 2,
      isExam: true,
      choices: [
        { text: 'On the counter at room temperature' },
        { text: 'In the refrigerator at 4 °C', correct: true },
        { text: 'In warm standing water all day' },
        { text: 'On a sunny windowsill' },
      ],
    },
  },
  {
    moduleSlug: 'cleaning-sanitizing',
    question: {
      prompt: 'A wiping cloth used on food-contact surfaces should be stored:',
      explanation: 'Store wiping cloths in a sanitizer solution at the correct concentration between uses.',
      difficulty: 2,
      isExam: true,
      choices: [
        { text: 'In a sanitizer solution between uses', correct: true },
        { text: 'Crumpled on the counter' },
        { text: 'In a pocket' },
        { text: 'In plain warm water for hours' },
      ],
    },
  },
  {
    moduleSlug: 'hazards-microbiology',
    question: {
      prompt: 'Which pathogen is commonly associated with undercooked poultry?',
      explanation: 'Salmonella and Campylobacter are commonly linked to undercooked poultry.',
      difficulty: 2,
      isExam: true,
      choices: [
        { text: 'Salmonella', correct: true },
        { text: 'The common cold virus' },
        { text: 'Athlete\u2019s foot fungus' },
        { text: 'None — poultry is always safe' },
      ],
    },
  },
  {
    moduleSlug: 'intro-food-safety',
    question: {
      prompt: 'Which of the following is a ready-to-eat food?',
      explanation: 'A fresh garden salad is ready to eat and needs protection from contamination.',
      difficulty: 1,
      isExam: true,
      choices: [
        { text: 'Raw chicken breast' },
        { text: 'A fresh garden salad', correct: true },
        { text: 'Raw ground beef' },
        { text: 'Uncooked dried beans' },
      ],
    },
  },
  {
    moduleSlug: 'receiving-storage',
    question: {
      prompt: 'Frozen food that arrives partially thawed with large ice crystals should be:',
      explanation: 'Large ice crystals suggest thawing and refreezing; reject the delivery.',
      difficulty: 2,
      isExam: true,
      choices: [
        { text: 'Accepted and refrozen' },
        { text: 'Rejected', correct: true },
        { text: 'Cooked and served immediately' },
        { text: 'Left out to fully thaw' },
      ],
    },
  },
];

export const badges = [
  { slug: 'first-lesson', title: 'First Bite', description: 'Complete your first lesson.', icon: '🥗', order: 1 },
  { slug: 'perfect-quiz', title: 'Flawless', description: 'Get a perfect score on a quiz.', icon: '💯', order: 2 },
  { slug: 'module-master', title: 'Module Master', description: 'Complete every lesson in a module.', icon: '🏅', order: 3 },
  { slug: 'streak-7', title: 'On Fire', description: 'Reach a 7-day study streak.', icon: '🔥', order: 4 },
  { slug: 'level-5', title: 'Rising Star', description: 'Reach level 5.', icon: '⭐', order: 5 },
  { slug: 'level-10', title: 'Food Safety Pro', description: 'Reach level 10.', icon: '🌟', order: 6 },
  { slug: 'exam-passed', title: 'Certified Ready', description: 'Pass the sample exam.', icon: '🎓', order: 7 },
  { slug: 'all-modules', title: 'Completionist', description: 'Complete every module.', icon: '👑', order: 8 },
];
