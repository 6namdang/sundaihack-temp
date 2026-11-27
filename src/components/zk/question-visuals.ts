import paperPrototype from '@/assets/question-examples/paper-prototype.webp.asset.json';
import calmCooking from '@/assets/question-examples/calm-cooking.webp.asset.json';
import testingFirstScreen from '@/assets/question-examples/testing-first-screen.webp.asset.json';
import gardenConversation from '@/assets/question-examples/garden-conversation.webp.asset.json';
import welcomingClub from '@/assets/question-examples/welcoming-club.webp.asset.json';
import repeatedWords from '@/assets/question-examples/repeated-words.webp.asset.json';
import staplerInspiration from '@/assets/question-examples/stapler-inspiration.webp.asset.json';
import laundromatPlace from '@/assets/question-examples/laundromat-place.webp.asset.json';
import studyRelay from '@/assets/question-examples/study-relay.webp.asset.json';
import reliefAndRest from '@/assets/question-examples/relief-and-rest.webp.asset.json';
import halfOpenDoor from '@/assets/question-examples/half-open-door.webp.asset.json';
import expressiveDrawing from '@/assets/question-examples/expressive-drawing.webp.asset.json';
import type { FlavorId, PlannedActivity } from '@/lib/zikelato';

type ExampleVisual = { src: string; alt: string };

// Match the specific example caption, not just the flavour's general mood.
const EXAMPLE_VISUALS: Record<FlavorId, readonly ExampleVisual[]> = {
  tinker: [
    { src: paperPrototype.url, alt: 'Hands folding a paper phone with three sketched reading-app screens.' },
    { src: calmCooking.url, alt: 'A calm cooking workspace with a mood-based recipe notebook and no timer.' },
    { src: testingFirstScreen.url, alt: 'A friend pointing at the first screen of a paper app prototype.' },
  ],
  reflect: [
    { src: gardenConversation.url, alt: 'Two neighbours talking together beside their shared garden.' },
    { src: welcomingClub.url, alt: 'A young student finding a welcoming creative club.' },
    { src: repeatedWords.url, alt: 'The word slow appears three times in a notebook, circled in lavender.' },
  ],
  spark: [
    { src: staplerInspiration.url, alt: 'A stapler beside an app sketch with a checkmark for a clear moment of completion.' },
    { src: laundromatPlace.url, alt: 'Strangers waiting together in a warm late-night laundromat.' },
    { src: studyRelay.url, alt: 'A study group passing a bundle of notes like a relay baton.' },
  ],
  express: [
    { src: reliefAndRest.url, alt: 'A person resting comfortably on a sofa, expressing the relief of finally being allowed to rest.' },
    { src: halfOpenDoor.url, alt: 'Warm daylight through a half-open door, expressing almost ready.' },
    { src: expressiveDrawing.url, alt: 'An expressive drawing of tangled strokes beside a neat notebook.' },
  ],
};

export function questionExampleVisual(activity: PlannedActivity): ExampleVisual | undefined {
  return EXAMPLE_VISUALS[activity.flavor][activity.index];
}