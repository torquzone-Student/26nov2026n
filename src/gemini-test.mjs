import 'dotenv/config';
import { GoogleGenAI } from '@google/genai';

async function testGemini() {
  const apiKey = process.env.GEMINI_API_KEY;

  if (!apiKey) {
    console.error('ERROR: GEMINI_API_KEY was not found.');
    console.error('Please check src/.env.local');
    process.exit(1);
  }

  try {
    console.log('==================================');
    console.log(' SMART LEARNING PORTAL');
    console.log(' GEMINI AI CONNECTION TEST');
    console.log('==================================');
    console.log('Connecting to Google Gemini...');

    const ai = new GoogleGenAI({
      apiKey: apiKey,
    });

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash-lite',
      contents: `
You are a friendly and experienced Karnataka State Board
Class 7 English teacher.

Explain the concept of SELF-RELIANCE in simple English.

Requirements:
1. Explain the meaning in simple language.
2. Give three important points.
3. Give two examples suitable for a 12-year-old student.
4. Explain why self-reliance is important for students.
5. End with a short motivational message.

Keep the explanation clear and student-friendly.
`,
    });

    console.log('\n==================================');
    console.log(' SUCCESS! GEMINI RESPONDED');
    console.log('==================================\n');

    console.log(response.text || 'No text was returned.');

    console.log('\n==================================');
    console.log(' GEMINI CONNECTION TEST COMPLETED');
    console.log('==================================');
  } catch (error) {
    console.error('\n==================================');
    console.error(' GEMINI API TEST FAILED');
    console.error('==================================');
    console.error('Error:', error.message || error);
  }
}

testGemini();
