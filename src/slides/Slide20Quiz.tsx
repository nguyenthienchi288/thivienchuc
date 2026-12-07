import { DECK_CONFIG } from '../config/deckConfig';
import { WebcamQuizSlide, type WebcamQuizSlideProps } from '../components/WebcamQuizSlide';

export type Slide20QuizProps = Omit<WebcamQuizSlideProps, 'group'>;

export function Slide20Quiz(props: Slide20QuizProps) {
  return <WebcamQuizSlide {...props} group={DECK_CONFIG.quizGroups.practice} />;
}
