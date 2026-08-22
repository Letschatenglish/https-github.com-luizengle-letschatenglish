import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { EXERCISES, getExercise } from "../../../lib/daily-challenge";
import { getPracticeQuestionBank } from "../../../lib/practice-question-bank";
import { Footer, Header } from "../../site-chrome";
import ExercisePractice from "./ExercisePractice";

export function generateStaticParams() { return EXERCISES.map((exercise) => ({ slug: exercise.slug })); }

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const exercise = getExercise(slug);
  return exercise ? { title: `${exercise.title} Exercise | Let’s Chat English`, description: exercise.description, alternates: { canonical: `https://letschatenglish.net/exercises/${slug}/` } } : {};
}

export default async function ExercisePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const exercise = getExercise(slug);
  if (!exercise) notFound();
  const publicExercise = { slug: exercise.slug, title: exercise.title, description: exercise.description, topic: exercise.topic, level: exercise.level, minutes: exercise.minutes, questions: exercise.questions.map(({ id, topic, level, prompt, options, correct, explanation }) => ({ id, topic, level, prompt, options: [...options], correct, explanation })) };
  const questionBank = getPracticeQuestionBank(exercise.bankTopics).map(({ id, prompt, options, correct, explanation }) => ({ id, prompt, options: [...options], correct, explanation }));
  return <><a className="skip-link" href="#main">Skip to main content</a><Header /><main id="main"><ExercisePractice exercise={publicExercise} questionBank={questionBank} /></main><Footer /></>;
}
