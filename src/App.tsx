import { useEffect, useRef, useState } from 'react';
import './App.css';

type Subject = {
  name: string;
  icon: string;
  description: string;
  book: string;
  part1: string[];
  part2: string[];
};

type Lesson = {
  title: string;
  type: string;
};

const classes = [7];

const subjects: Subject[] = [
  {
    name: 'Mathematics',
    icon: '📐',
    description: 'Understand concepts and solve problems step by step',
    book: 'Class 7 Mathematics',
    part1: [
      'Number Sense and Operations',
      'Fractions and Decimals',
      'Integers and Rational Numbers',
      'Patterns and Algebraic Thinking',
    ],
    part2: [
      'Geometry and Shapes',
      'Measurement',
      'Data Handling',
      'Mathematical Problem Solving',
    ],
  },
  {
    name: 'Science',
    icon: '🔬',
    description: 'Explore living things, materials, energy and our planet',
    book: 'Class 7 Science',
    part1: [
      'Scientific Observation and Investigation',
      'Living Organisms and Their Surroundings',
      'Human Body and Health',
      'Materials and Their Properties',
    ],
    part2: [
      'Heat, Light and Motion',
      'Electricity and Magnetism',
      'Earth, Environment and Resources',
      'Experiments and Scientific Thinking',
    ],
  },
  {
    name: 'Social Science',
    icon: '🌍',
    description: 'Learn history, geography, civics and society',
    book: 'Class 7 Social Science',
    part1: [
      'Tracing the Past and Historical Sources',
      'Kingdoms and Changing Societies',
      'India’s Cultural Heritage',
      'Earth and Its Features',
    ],
    part2: [
      'Weather, Climate and Environment',
      'Resources and Livelihoods',
      'Government and Democracy',
      'Communities and Citizenship',
    ],
  },
  {
    name: 'English',
    icon: '📖',
    description: 'Reading, writing, vocabulary, grammar and communication',
    book: 'Class 7 English',
    part1: [
      'Reading Comprehension',
      'Prose and Stories',
      'Vocabulary Building',
      'Grammar and Sentence Structure',
    ],
    part2: [
      'Poetry Appreciation',
      'Writing Skills',
      'Listening and Speaking',
      'Creative Expression',
    ],
  },
  {
    name: 'Kannada',
    icon: '📚',
    description: 'ಕನ್ನಡ ಓದು, ಬರವಣಿಗೆ, ವ್ಯಾಕರಣ ಮತ್ತು ಸಂವಹನ',
    book: 'Class 7 Kannada',
    part1: [
      'ಗದ್ಯ ಪಾಠಗಳ ಅರ್ಥಗ್ರಹಣ',
      'ಪದಸಂಪತ್ತು ಮತ್ತು ಪದಗಳ ಅರ್ಥ',
      'ವ್ಯಾಕರಣ ಮತ್ತು ವಾಕ್ಯ ರಚನೆ',
      'ಓದು ಮತ್ತು ಬರವಣಿಗೆ',
    ],
    part2: [
      'ಪದ್ಯ ಮತ್ತು ಕವನಗಳ ಅಭ್ಯಾಸ',
      'ಕೇಳುವಿಕೆ ಮತ್ತು ಮಾತನಾಡುವಿಕೆ',
      'ಸೃಜನಾತ್ಮಕ ಬರವಣಿಗೆ',
      'ಪುನರಾವರ್ತನೆ ಮತ್ತು ಅಭ್ಯಾಸ',
    ],
  },
  {
    name: 'Hindi',
    icon: '✍️',
    description: 'पाठ, शब्दार्थ, व्याकरण, पठन और लेखन',
    book: 'Class 7 Hindi',
    part1: [
      'गद्य पाठ और कहानी',
      'शब्दार्थ और शब्द भंडार',
      'व्याकरण और वाक्य रचना',
      'पठन कौशल',
    ],
    part2: [
      'कविता का भावार्थ',
      'लेखन कौशल',
      'सुनना और बोलना',
      'अभ्यास और पुनरावृत्ति',
    ],
  },
];

function cleanTextForSpeech(input: string): string {
  return input
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/!\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^\s{0,3}#{1,6}\s*/gm, '')
    .replace(/\*\*(.*?)\*\*/g, '$1')
    .replace(/__(.*?)__/g, '$1')
    .replace(/(?<!\*)\*([^*\n]+)\*(?!\*)/g, '$1')
    .replace(/(?<!_)_([^_\n]+)_(?!_)/g, '$1')
    .replace(/`([^`]*)`/g, '$1')
    .replace(/^\s*[-*+]\s+/gm, '')
    .replace(/^\s*\d+[.)]\s+/gm, '')
    .replace(/^\s*>+\s?/gm, '')
    .replace(/https?:\/\/\S+/g, '')
    .replace(/[ \t]+/g, ' ')
    .replace(/\n{2,}/g, '. ')
    .replace(/\n/g, ' ')
    .replace(/[|{}[\]#*_~]/g, '')
    .trim();
}

function App() {
  const [selectedClass, setSelectedClass] = useState(7);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [selectedPart, setSelectedPart] = useState<'part1' | 'part2'>('part1');

  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);

  const [tutorLanguage, setTutorLanguage] = useState('English');
  const [tutorQuestion, setTutorQuestion] = useState('');
  const [tutorAnswer, setTutorAnswer] = useState('');
  const [tutorLoading, setTutorLoading] = useState(false);
  const [tutorError, setTutorError] = useState('');

  const [teacherSpeaking, setTeacherSpeaking] = useState(false);
  const [teacherPaused, setTeacherPaused] = useState(false);
  const [speechStatus, setSpeechStatus] = useState('Ready to teach');
  const [listening, setListening] = useState(false);

  const recognitionRef = useRef<any>(null);
  const answerRef = useRef<HTMLDivElement>(null);

  const subject = subjects.find((item) => item.name === selectedSubject);

  const lessonList = subject
    ? selectedPart === 'part1'
      ? subject.part1
      : subject.part2
    : [];

  useEffect(() => {
    return () => {
      window.speechSynthesis?.cancel();
      recognitionRef.current?.stop?.();
    };
  }, []);

  const getSpeechLanguage = () => {
    if (tutorLanguage === 'Kannada') return 'kn-IN';
    if (tutorLanguage === 'Hindi') return 'hi-IN';
    return 'en-IN';
  };

  const stopTeacher = () => {
    window.speechSynthesis?.cancel();
    setTeacherSpeaking(false);
    setTeacherPaused(false);
    setSpeechStatus('Ready to teach');
  };

  const speakText = (rawText: string) => {
    const text = cleanTextForSpeech(rawText);

    if (!text) {
      setSpeechStatus('There is no text available to speak.');
      return;
    }

    if (!('speechSynthesis' in window)) {
      setSpeechStatus('Speech playback is not supported.');
      return;
    }

    window.speechSynthesis.cancel();

    const speech = new SpeechSynthesisUtterance(text);
    speech.lang = getSpeechLanguage();
    speech.rate = 0.88;
    speech.pitch = 1;
    speech.volume = 1;

    const voices = window.speechSynthesis.getVoices();
    const languageCode = getSpeechLanguage().toLowerCase();

    const selectedVoice =
      voices.find((voice) => voice.lang.toLowerCase() === languageCode) ||
      voices.find((voice) =>
        voice.lang.toLowerCase().startsWith(languageCode.slice(0, 2))
      );

    if (selectedVoice) {
      speech.voice = selectedVoice;
    }

    speech.onstart = () => {
      setTeacherSpeaking(true);
      setTeacherPaused(false);
      setSpeechStatus('Your virtual teacher is speaking...');
    };

    speech.onend = () => {
      setTeacherSpeaking(false);
      setTeacherPaused(false);
      setSpeechStatus('Explanation completed');
    };

    speech.onerror = () => {
      setTeacherSpeaking(false);
      setTeacherPaused(false);
      setSpeechStatus('Unable to play voice. Please try again.');
    };

    window.speechSynthesis.speak(speech);
  };

  const pauseTeacher = () => {
    if (window.speechSynthesis?.speaking) {
      window.speechSynthesis.pause();
      setTeacherPaused(true);
      setSpeechStatus('Explanation paused');
    }
  };

  const resumeTeacher = () => {
    if (window.speechSynthesis?.paused) {
      window.speechSynthesis.resume();
      setTeacherPaused(false);
      setSpeechStatus('Your teacher is speaking...');
    }
  };

  const startListening = () => {
    const SpeechRecognitionAPI =
      (window as any).SpeechRecognition ||
      (window as any).webkitSpeechRecognition;

    if (!SpeechRecognitionAPI) {
      setTutorError(
        'Voice input is not supported in this browser. Please use Chrome or type your question.'
      );
      return;
    }

    stopTeacher();

    recognitionRef.current?.stop?.();

    const recognition = new SpeechRecognitionAPI();

    recognition.lang = getSpeechLanguage();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => {
      setListening(true);
      setTutorError('');
    };

    recognition.onresult = (event: any) => {
      let finalText = '';
      let interimText = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalText += transcript;
        } else {
          interimText += transcript;
        }
      }

      setTutorQuestion((previous) => finalText || interimText || previous);
    };

    recognition.onerror = (event: any) => {
      setListening(false);

      setTutorError(
        event.error === 'not-allowed'
          ? 'Microphone permission was denied. Allow microphone access in browser settings.'
          : `Voice input issue: ${event.error}. You can type your question instead.`
      );
    };

    recognition.onend = () => {
      setListening(false);
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
    } catch {
      setListening(false);
      setTutorError('Microphone could not start. Please try again.');
    }
  };

  const stopListening = () => {
    recognitionRef.current?.stop?.();
    setListening(false);
  };

  const askAITutor = async (questionOverride?: string) => {
    const question = (questionOverride ?? tutorQuestion).trim();

    if (!selectedSubject) {
      setTutorError('Please select a subject first.');
      return;
    }

    if (!question) {
      setTutorError('Please type or speak your question first.');
      return;
    }

    stopListening();
    stopTeacher();

    setTutorLoading(true);
    setTutorError('');
    setTutorAnswer('');

    try {
      const response = await fetch('/api/ai-tutor', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          classNumber: selectedClass,
          subject: selectedSubject,
          textbook: subject?.book || '',
          lesson: activeLesson?.title || '',
          lessonType: activeLesson?.type || 'Topic',
          language: tutorLanguage,
          question,
          learningMode:
            'Detailed explanation, examples, practice questions and quiz support',
        }),
      });

      const rawResponse = await response.text();

      let data: {
        answer?: string;
        error?: string;
      };

      try {
        data = JSON.parse(rawResponse);
      } catch {
        throw new Error(
          'The AI service returned an invalid or empty response. Please check the backend.'
        );
      }

      if (!response.ok) {
        throw new Error(data.error || 'The AI Tutor could not answer.');
      }

      const answer =
        data.answer || 'No explanation was returned. Please try again.';

      setTutorAnswer(answer);

      window.setTimeout(() => {
        answerRef.current?.scrollIntoView({
          behavior: 'smooth',
          block: 'nearest',
        });
      }, 50);

      speakText(answer);
    } catch (error) {
      setTutorError(
        error instanceof Error ? error.message : 'Something went wrong.'
      );
    } finally {
      setTutorLoading(false);
    }
  };

  const chooseSubject = (name: string) => {
    stopTeacher();
    stopListening();

    setSelectedSubject(name);
    setSelectedPart('part1');
    setActiveLesson(null);
    setTutorQuestion('');
    setTutorAnswer('');
    setTutorError('');

    window.setTimeout(() => {
      document.getElementById('subject-content')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }, 50);
  };

  const openLesson = (title: string) => {
    stopTeacher();

    setActiveLesson({
      title,
      type: 'Learning topic',
    });

    setTutorQuestion(
      `Please teach me "${title}" from the Class ${selectedClass} ${selectedSubject} syllabus. Explain it step by step with examples, important points and five practice questions with answers.`
    );

    setTutorAnswer('');
    setTutorError('');

    window.setTimeout(() => {
      document.getElementById('ai-tutor')?.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
      });
    }, 50);
  };

  const playIntroduction = () => {
    const introduction =
      tutorLanguage === 'Kannada'
        ? 'ನಮಸ್ಕಾರ ವಿದ್ಯಾರ್ಥಿಗಳೇ! ನಿಮ್ಮ ವರ್ಚುವಲ್ ಶಿಕ್ಷಕರಿಗೆ ಸ್ವಾಗತ. ಇಂದು ನಾವು ಒಟ್ಟಿಗೆ ಕಲಿಯೋಣ.'
        : tutorLanguage === 'Hindi'
        ? 'नमस्ते विद्यार्थियों! आपके वर्चुअल शिक्षक की कक्षा में आपका स्वागत है। आइए आज मिलकर सीखते हैं।'
        : 'Hello students! Welcome to your virtual classroom. Choose a subject and topic. I will explain it with examples and ask you practice questions.';

    speakText(introduction);
  };

  return (
    <div className="app">
      <header className="navbar">
        <a className="brand" href="#home">
          <span className="brand-icon">🎓</span>
          <span>Smart Learning</span>
        </a>

        <button
          className="login-button"
          type="button"
          onClick={() =>
            window.alert('Student Login will be activated in the next phase.')
          }
        >
          Student Login
        </button>

        <nav className="nav-links" aria-label="Main navigation">
          <a href="#home">Home</a>
          <a href="#classes">Classes</a>
          <a href="#subjects">Subjects</a>
        </nav>
      </header>

      <main>
        <section className="hero" id="home">
          <span className="hero-label">KARNATAKA STATE BOARD • CLASS 7</span>

          <h1>
            Learn Better.
            <br />
            <span>Dream Bigger.</span>
          </h1>

          <p>
            Explore six subjects, learn with your virtual teacher, ask questions
            by voice and practise at your own pace.
          </p>

          <button
            className="explore-button"
            type="button"
            onClick={() =>
              document
                .getElementById('classes')
                ?.scrollIntoView({ behavior: 'smooth' })
            }
          >
            Explore Classes →
          </button>
        </section>

        <section className="content-section" id="classes">
          <div className="section-heading">
            <span>YOUR LEARNING JOURNEY</span>
            <h2>Select Your Class</h2>
            <p>Choose your standard to explore learning materials.</p>
          </div>

          <div className="class-grid">
            {classes.map((classNumber) => (
              <button
                type="button"
                key={classNumber}
                className={`class-card ${
                  selectedClass === classNumber ? 'active' : ''
                }`}
                onClick={() => {
                  setSelectedClass(classNumber);
                  setSelectedSubject('');
                  setActiveLesson(null);
                  stopTeacher();
                }}
              >
                <span className="class-icon">🎒</span>
                <strong>Class {classNumber}</strong>
                <small>Explore subjects →</small>
              </button>
            ))}
          </div>
        </section>

        <section className="content-section subjects-section" id="subjects">
          <div className="section-heading">
            <span>CLASS {selectedClass}</span>
            <h2>Explore Your Subjects</h2>
            <p>Select a subject to view its learning areas.</p>
          </div>

          <div className="subject-grid">
            {subjects.map((item) => (
              <button
                type="button"
                key={item.name}
                className={`subject-card ${
                  selectedSubject === item.name ? 'selected' : ''
                }`}
                aria-pressed={selectedSubject === item.name}
                onClick={() => chooseSubject(item.name)}
              >
                <span className="subject-icon">{item.icon}</span>
                <strong>{item.name}</strong>
                <small>{item.description}</small>
                <span className="subject-link">View learning areas →</span>
              </button>
            ))}
          </div>

          {subject && (
            <section className="curriculum-section" id="subject-content">
              <div className="curriculum-heading">
                <span className="curriculum-label">
                  CLASS 7 • {selectedSubject.toUpperCase()}
                </span>

                <h2>{selectedSubject} Learning Centre</h2>

                <p>{subject.book}</p>

                <div className="curriculum-note">
                  Choose a learning area below. Your AI teacher will prepare
                  explanations, examples and practice questions. These are
                  learning topics, not a verified official chapter list.
                </div>
              </div>

              <div className="semester-tabs">
                <button
                  type="button"
                  className={`semester-tab ${
                    selectedPart === 'part1' ? 'active' : ''
                  }`}
                  onClick={() => {
                    setSelectedPart('part1');
                    setActiveLesson(null);
                    stopTeacher();
                  }}
                >
                  Part 1 • Learning Areas
                </button>

                <button
                  type="button"
                  className={`semester-tab ${
                    selectedPart === 'part2' ? 'active' : ''
                  }`}
                  onClick={() => {
                    setSelectedPart('part2');
                    setActiveLesson(null);
                    stopTeacher();
                  }}
                >
                  Part 2 • Learning Areas
                </button>
              </div>

              <div className="part-card">
                <h3>
                  {selectedPart === 'part1'
                    ? 'Part 1 – Foundation and Concepts'
                    : 'Part 2 – Application and Practice'}
                </h3>

                <div className="unit-list">
                  {lessonList.map((title, index) => (
                    <article className="unit-card" key={title}>
                      <div className="unit-number">
                        Learning Area {index + 1}
                      </div>

                      <div className="lesson-details">
                        <span className="lesson-type">
                          {selectedSubject.toUpperCase()}
                        </span>

                        <h4>{title}</h4>

                        <p>
                          Understand the concept, explore examples and practise
                          with your virtual teacher.
                        </p>
                      </div>

                      <div className="lesson-actions">
                        <button type="button" onClick={() => openLesson(title)}>
                          Study this topic →
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              </div>

              <div className="curriculum-footer">
                <h3>{selectedSubject}</h3>
                <p>Learn • Understand • Practise • Revise</p>
              </div>
            </section>
          )}
        </section>

        {subject && (
          <section className="ai-tutor-section" id="ai-tutor">
            <div className="ai-tutor-heading">
              <span className="ai-tutor-icon">🤖</span>

              <div>
                <span className="curriculum-label">
                  YOUR PERSONAL LEARNING ASSISTANT
                </span>

                <h2>Meet Your AI Virtual Teacher</h2>

                <p>
                  Ask by typing or speaking. Your teacher can explain answers
                  aloud.
                </p>
              </div>
            </div>

            <div className="virtual-teacher-card">
              <div
                className={`teacher-avatar ${
                  teacherSpeaking ? 'teacher-speaking' : ''
                }`}
              >
                <div className="teacher-hair"></div>

                <div className="teacher-face">
                  <div className="teacher-eyes">
                    <span></span>
                    <span></span>
                  </div>
                  <div className="teacher-smile"></div>
                </div>

                <div className="teacher-body">👩🏻‍🏫</div>
              </div>

              <div className="teacher-introduction">
                <span className="curriculum-label">YOUR VIRTUAL TEACHER</span>

                <h3>Hello, Student!</h3>

                <p>
                  I am your learning companion for {selectedSubject}. Ask me a
                  question or choose a topic above.
                </p>

                <p className="teacher-status" aria-live="polite">
                  🔊 {speechStatus}
                </p>

                <button
                  type="button"
                  className="introduction-button"
                  onClick={playIntroduction}
                >
                  ▶ Hear Teacher Introduction
                </button>
              </div>
            </div>

            <div className="tutor-context">
              <span>Class: {selectedClass}</span>
              <span>Subject: {selectedSubject}</span>

              {activeLesson && <span>Topic: {activeLesson.title}</span>}
            </div>

            <label className="tutor-label" htmlFor="tutor-language">
              Choose explanation and voice language
            </label>

            <select
              id="tutor-language"
              className="tutor-language"
              value={tutorLanguage}
              onChange={(event) => {
                stopTeacher();
                stopListening();
                setTutorLanguage(event.target.value);
              }}
            >
              <option value="English">English</option>
              <option value="Kannada">ಕನ್ನಡ (Kannada)</option>
              <option value="Hindi">हिन्दी (Hindi)</option>
            </select>

            <label className="tutor-label" htmlFor="tutor-question">
              Ask your teacher
            </label>

            <textarea
              id="tutor-question"
              className="tutor-question"
              value={tutorQuestion}
              onChange={(event) => setTutorQuestion(event.target.value)}
              placeholder={`Type your ${selectedSubject} question, or use the microphone...`}
              rows={4}
            />

            <div className="interaction-controls">
              <button
                type="button"
                className="ask-tutor-button"
                onClick={() => askAITutor()}
                disabled={tutorLoading || listening}
              >
                {tutorLoading ? 'Thinking...' : 'Ask AI Tutor →'}
              </button>

              <button
                type="button"
                className="voice-input-button"
                onClick={listening ? stopListening : startListening}
                disabled={tutorLoading}
              >
                {listening ? '■ Stop Listening' : '🎙 Speak your question'}
              </button>
            </div>

            {listening && (
              <p className="listening-status" aria-live="polite">
                🎙 Listening... Speak clearly.
              </p>
            )}

            {tutorError && (
              <div className="tutor-error" role="alert">
                {tutorError}
              </div>
            )}

            {tutorLoading && (
              <div className="tutor-loading">
                Your AI Tutor is preparing an explanation...
              </div>
            )}

            {tutorAnswer && (
              <div className="tutor-answer" ref={answerRef}>
                <h3>📘 Teacher's Explanation</h3>

                <div className="tutor-answer-text">{tutorAnswer}</div>

                <p>
                  You can ask a follow-up question using the microphone or text
                  box.
                </p>

                <div className="teacher-voice-controls">
                  <button type="button" onClick={() => speakText(tutorAnswer)}>
                    ▶ Play Explanation
                  </button>

                  <button
                    type="button"
                    onClick={pauseTeacher}
                    disabled={!teacherSpeaking || teacherPaused}
                  >
                    ⏸ Pause
                  </button>

                  <button
                    type="button"
                    onClick={resumeTeacher}
                    disabled={!teacherPaused}
                  >
                    ▶ Resume
                  </button>

                  <button type="button" onClick={stopTeacher}>
                    ■ Stop / Interrupt
                  </button>
                </div>
              </div>
            )}

            <p className="tutor-note">
              Voice input depends on browser support and microphone permission.
              Voice playback depends on the languages available on your device.
              The Gemini backend must be connected for AI answers.
            </p>
          </section>
        )}

        <section className="learning-banner">
          <h2>Education for Every Student</h2>
          <p>Study anytime, anywhere. Make learning simple and enjoyable.</p>
        </section>
      </main>

      <footer className="footer">
        <div className="footer-brand">🎓 Smart Learning Portal</div>

        <p>© 2026 Smart Learning Portal. Learn • Practise • Succeed.</p>

        <small>Created for students of Karnataka State Board.</small>
      </footer>
    </div>
  );
}

export default App;
