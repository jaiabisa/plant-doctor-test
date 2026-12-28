// SETTINGS: the student edits this file. Nothing else needs to change.
const SETTINGS = {
  // 1. The AI model. Leave "" for demo mode.
  //    Use "model/" after putting model.json, weights.bin and metadata.json in a folder called model,
  //    or paste the Teachable Machine link, ending with a slash.
  model: "",

  // 2. Below this confidence (in %) the app says "Not sure".
  minConfidence: 70,

  // 3. Soil meter numbers, on a 1 to 10 scale. Check that they suit your meter.
  dryAt: 4,       // this number or lower counts as dry
  wetAt: 7,       // this number or higher counts as wet
  warnDays: 5,    // warn when drooping is this many days away, or fewer

  // 4. Droop level for each plant: the average reading on the day it first drooped.
  //    2 is only an EXAMPLE until you measure it. null means not measured.
  plants: [
    { name: "Bush bean", droopLevel: 2, isExample: true },
    { name: "Basil", droopLevel: null },
    { name: "Lettuce", droopLevel: null },
    { name: "Another plant", droopLevel: null }
  ],

  // 5. Your results. null means not measured yet, and the app says so.
  accuracy: { plainA: null, plainB: null, realA: null, realB: null }, // percent
  daysGained: { soil: null, ai: null }                                // average days before your eyes noticed
};
