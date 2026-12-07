import { DECK_CONFIG } from '../config/deckConfig';
import { WebcamQuizSlide, type WebcamQuizSlideProps } from '../components/WebcamQuizSlide';

export type Slide22TimeConversionProps = Omit<WebcamQuizSlideProps, 'group'>;

export function Slide22TimeConversion(props: Slide22TimeConversionProps) {
  return <WebcamQuizSlide {...props} group={DECK_CONFIG.quizGroups.application} />;
}
