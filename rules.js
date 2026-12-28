// RULES: turns the photo answer and the soil readings into advice.
// These are rules a person wrote. Only the photo answer comes from AI.

// Works out the days left before a plant droops, from three daily readings.
function predictDroop(readings, droopLevel) {
  if (readings.some(r => r === null)) return { state: "missing" };
  const today = readings[2];
  if (droopLevel === null) return { state: "noLevel", today };
  if (today <= droopLevel) return { state: "now", today };
  const dropPerDay = (readings[0] - readings[2]) / 2;
  if (dropPerDay <= 0) return { state: "notFalling", today };
  return { state: "falling", today, dropPerDay, days: (today - droopLevel) / dropPerDay };
}

function daysInWords(days) {
  if (days < 1) return "less than a day";
  const n = Math.round(days);
  return "about " + n + (n === 1 ? " day" : " days");
}

// label: "healthy", "thirsty" or "spotted". today: today's soil reading, or null.
function suggest(label, confidence, today, droop, s) {
  if (confidence < s.minConfidence)
    return { tone: "unsure", title: "Not sure", todo: "Take another photo in better light, with one leaf or plant filling the picture." };

  if (label === "spotted")
    return { tone: "act", title: "Possible disease, pest or feeding problem", todo: "Move it away from other plants, look under the leaves for insects, and ask a garden centre." };

  if (label === "thirsty") {
    if (today === null) return { tone: "act", title: "Looks thirsty", todo: "Check the soil before you water. A drooping plant in wet soil needs less water, not more." };
    if (today >= s.wetAt) return { tone: "act", title: "May be overwatered", todo: "Stop watering, and check that water can drain out of the pot." };
    if (today <= s.dryAt) return { tone: "act", title: "Thirsty now", todo: "Water slowly until it drains from the bottom of the pot." };
    return { tone: "unsure", title: "Photo and soil disagree", todo: "The plant looks thirsty but the soil isn't dry. Test the soil again in another spot, then check tomorrow." };
  }

  if (droop.state === "now") return { tone: "act", title: "Looks healthy, but the soil is very dry", todo: "Water today, before the plant starts to droop." };
  if (droop.state === "falling" && droop.days <= s.warnDays)
    return { tone: "warn", title: "Healthy now, thirst likely in " + daysInWords(droop.days), todo: "Water before then. The soil is drying even though the leaves look fine." };
  return { tone: "good", title: "Looks healthy", todo: "Nothing to do now. Check again in a few days." };
}
