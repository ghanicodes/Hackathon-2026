import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const getDiagnosisPrompt = (symptoms, medicalHistory, age, gender) => {
  return `You are an AI medical assistant providing diagnostic suggestions for a doctor's reference only. IMPORTANT: These are suggestions only and doctors must make final diagnosis.

Patient Information:
- Age: ${age}
- Gender: ${gender}
- Symptoms: ${symptoms.join(", ")}
- Medical History: ${medicalHistory.length > 0 ? medicalHistory.join(", ") : "None reported"}

Based on this information, provide:
1. Probable condition(s) (list 2-3 most likely conditions)
2. Severity (MILD, MODERATE, SEVERE)
3. Recommended tests (list 3-5 tests)
4. Suggested medications (generic names only - for reference)
5. Brief explanation

Format your response as JSON:
{
  "probable_condition": "Primary condition (confidence: 60-80%)",
  "secondary_conditions": ["Condition 2", "Condition 3"],
  "severity": "MODERATE",
  "recommended_tests": ["Test 1", "Test 2", "Test 3"],
  "suggested_medication": ["Medication 1 - dosage", "Medication 2 - dosage"],
  "explanation": "Brief explanation of findings",
  "disclaimer": "This is an AI suggestion for doctor reference only. Final diagnosis must be made by qualified medical professional."
}`;
};

export const getAIDiagnosis = async (symptoms, medicalHistory, age, gender) => {
  try {
    if (!process.env.GEMINI_API_KEY) {
      return {
        success: false,
        message: "AI service not configured",
        fallbackResponse: getDefaultResponse()
      };
    }

    const startTime = Date.now();

    const model = genAI.getGenerativeModel({ model: "gemini-pro" });
    const prompt = getDiagnosisPrompt(symptoms, medicalHistory, age, gender);

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    const responseTime = Date.now() - startTime;

    // Parse JSON from response
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      return {
        success: false,
        message: "Could not parse AI response",
        fallbackResponse: getDefaultResponse()
      };
    }

    const diagnosis = JSON.parse(jsonMatch[0]);

    return {
      success: true,
      data: diagnosis,
      responseTime,
      aiUsed: true
    };

  } catch (error) {
    console.error("AI Diagnosis Error:", error);
    return {
      success: false,
      message: error.message,
      fallbackResponse: getDefaultResponse(),
      error: error.message
    };
  }
};

const getDefaultResponse = () => {
  return {
    probable_condition: "Unable to determine - Please consult with doctor",
    secondary_conditions: [],
    severity: "UNKNOWN",
    recommended_tests: ["Physical examination", "Vital signs check"],
    suggested_medication: ["No medicines suggested until proper diagnosis"],
    explanation: "AI service is currently unavailable. Please rely on doctor's clinical judgment.",
    disclaimer: "This is a fallback response. Final diagnosis must be made by qualified medical professional."
  };
};

export const validateDiagnosisInput = (symptoms, age, gender) => {
  const errors = [];

  if (!symptoms || symptoms.length === 0) {
    errors.push("At least one symptom is required");
  }

  if (!age || age < 0 || age > 150) {
    errors.push("Valid age is required");
  }

  if (!["MALE", "FEMALE", "OTHER"].includes(gender)) {
    errors.push("Valid gender is required");
  }

  return {
    isValid: errors.length === 0,
    errors
  };
};
