# Medico Ai In Healthcare

Build a clickable, front-end-only prototype of "CareMind AI", an AI-powered healthcare assistant web app for a design thinking project. Everything must be simulated with realistic mock data (no real backend, no real medical advice). The goal is to demonstrate the user journey to stakeholders and test it with users.

TARGET USERS

1. Patients (primary): adults who want quick symptom guidance, appointment help and medication reminders.

2. Doctors (secondary): need AI-generated patient summaries and triage priority to save time.

DESIGN STYLE

- Clean, calming, trustworthy medical look. Teal/blue primary color, white background, soft rounded cards, generous spacing.

- Mobile-first, fully responsive. Accessible: high contrast, large readable text, clear buttons.

- Friendly tone. Include a visible disclaimer: "Prototype only. Not a substitute for professional medical advice."

PAGES / FEATURES

1. Landing page: hero section with headline "Healthcare guidance, faster and simpler", short explanation of how AI helps, 3 feature cards, and two buttons: "I'm a Patient" and "I'm a Doctor".

2. Patient Dashboard: greeting, upcoming appointment card, today's medication reminders (checkable), health summary cards (heart rate, sleep, steps with small charts using mock data), and quick actions.

3. AI Symptom Checker (main feature): a chat interface where the user types symptoms or taps suggested chips (headache, fever, cough, chest pain). Simulate AI replies with a typing animation. The bot asks 3 to 4 follow-up questions (duration, severity, other symptoms), then shows a result card with:

   - Possible causes (mock)

   - Urgency level: Low / Medium / High (color coded)

   - Recommended next step (self-care, book a doctor, emergency)

   - A "Why am I seeing this?" expandable section explaining the AI's reasoning (transparency)

   If the user mentions "chest pain" or "difficulty breathing", show a red emergency alert.

4. Book Appointment: choose a doctor from mock profiles (photo placeholder, specialty, rating, availability), pick a time slot, and see a confirmation screen.

5. Doctor Dashboard: patient queue sorted by AI triage priority, each patient card with an AI-generated summary of symptoms and history, and Accept / Reschedule buttons. Include a human-override note: "AI suggests, doctor decides."

6. Privacy & Trust page: simple explanation of how data is used, consent toggles, and an "AI limitations" section.

7. Feedback widget on every page: a floating button for users to rate their experience (1 to 5 stars + comment), to support user testing.

SIMULATION DETAILS

- Use local state and hardcoded mock data (JSON) only.

- Add a "Demo Mode" toggle in the navbar that pre-fills a sample patient scenario so I can present smoothly.

- Add smooth page transitions, loading skeletons and toast notifications.

- Use shadcn/ui components, Tailwind CSS and lucide-react icons, with React Router for navigation.

Start with the landing page, patient dashboard and symptom checker first, then I'll ask for more.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://medico-ai-in-healthcare.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/de4fcecc-8e10-5397-90e2-087c33dee35c).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
