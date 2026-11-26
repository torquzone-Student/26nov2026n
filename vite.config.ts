
import { defineConfig, loadEnv } from 'vite';
import { GoogleGenAI } from '@google/genai';

const sleep = (ms: number) =>
  new Promise((resolve) => setTimeout(resolve, ms));

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');

  return {
    plugins: [
      {
        name: 'smart-learning-ai-tutor',

        configureServer(server) {
          server.middlewares.use(async (req, res, next) => {
            if (
              req.url !== '/api/ai-tutor' ||
              req.method !== 'POST'
            ) {
              return next();
            }

            res.setHeader('Content-Type', 'application/json');

            try {
              const apiKey = env.GEMINI_API_KEY;

              if (!apiKey) {
                res.statusCode = 500;
                res.end(JSON.stringify({
                  error: 'Gemini API key is missing. Check .env.local.'
                }));
                return;
              }

              let body = '';

              await new Promise<void>((resolve, reject) => {
                req.on('data', (chunk) => {
                  body += chunk.toString();
                });

                req.on('end', resolve);
                req.on('error', reject);
              });

              const requestData = JSON.parse(body || '{}');

              const {
                classNumber,
                subject,
                lesson,
                lessonType,
                language,
                question
              } = requestData;

              if (!subject || !question) {
                res.statusCode = 400;
                res.end(JSON.stringify({
                  error: 'Please provide a subject and question.'
                }));
                return;
              }

              const ai = new GoogleGenAI({
                apiKey
              });

              const prompt = `
You are a friendly and patient virtual teacher
for Karnataka State Board Class ${classNumber || 7}.

SUBJECT: ${subject}
LESSON: ${lesson || 'General learning'}
LESSON TYPE: ${lessonType || 'General explanation'}
STUDENT LANGUAGE: ${language || 'English'}

STUDENT QUESTION:
${question}

TEACHING REQUIREMENTS:

1. Explain everything in simple language suitable for Class 7.
2. Teach step by step, beginning with basic concepts.
3. Use relatable everyday examples.
4. Explain difficult words.
5. For Mathematics, show calculations step by step.
6. For Science, explain concepts using practical examples.
7. For Social Science, explain important facts and events.
8. For English, explain vocabulary, grammar and comprehension.
9. For Kannada and Hindi, use the selected language.
10. Include important revision points.
11. Provide five practice questions with answers.
12. Encourage the student to ask follow-up questions.
13. Do not invent textbook quotations.
14. Use clear headings and structured explanations.

Write the explanation in ${language || 'English'}.
Make it easy for a Class 7 student to understand.
`;

              // Gemini 4 Hydrogen - Interactions API
              const maxAttempts = 4;
              let answer = '';

              for (let attempt = 1; attempt <= maxAttempts; attempt++) {
                try {
                  const interaction = await ai.interactions.create({
                    model: 'gemini-4-hydrogen',
                    input: prompt
                  });

                  answer = interaction.output_text?.trim() || '';

                  if (!answer) {
                    throw new Error(
                      'Gemini returned an empty explanation.'
                    );
                  }

                  break;
                } catch (error) {
                  const errorText = String(error).toLowerCase();

                  const temporaryError =
                    /503|429|500|502|504|unavailable|overloaded|high demand|timeout/.test(
                      errorText
                    );

                  if (!temporaryError || attempt === maxAttempts) {
                    throw error;
                  }

                  await sleep(2000 * Math.pow(2, attempt - 1));
                }
              }

              res.statusCode = 200;
              res.end(JSON.stringify({ answer }));

            } catch (error) {
              console.error('Gemini Interactions API error:', error);

              res.statusCode = 500;
              res.end(JSON.stringify({
                error: error instanceof Error
                  ? error.message
                  : 'The AI Tutor could not generate an answer. Please try again.'
              }));
            }
          });
        }
      }
    ]
  };
});
