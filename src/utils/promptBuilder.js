export default function buildPrompt(userData, userQuestion) {
  return `
User Health Data:
BMI: ${userData.bmi}
Sleep Hours: ${userData.sleep}
Stress Level: ${userData.stress}
Exercise: ${userData.exercise}
Hydration: ${userData.hydration}
Cycle Pattern: ${userData.cyclePattern}
PCOS Risk Probability: ${userData.pcosRisk}
Wellness Score: ${userData.wellnessScore}

User Question:
${userQuestion}
`;
}