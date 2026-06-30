import { useEffect, useState } from "react";

/* ─────────────────────────────────────────────────────────────────────
   STORY SLIDES
   Drop the 8 provided images into:  src/assets/story/slide1.png … slide8.png
   (adjust the import paths below to match wherever you keep them)
   ───────────────────────────────────────────────────────────────────── */
import slide1 from "../assets/story/slide1.png";
import slide2 from "../assets/story/slide2.png";
import slide3 from "../assets/story/slide3.png";
import slide4 from "../assets/story/slide4.png";
import slide5 from "../assets/story/slide5.png";
import slide6 from "../assets/story/slide6.png";
import slide7 from "../assets/story/slide7.png";
import slide8 from "../assets/story/slide8.png";

export const STORY_SLIDES = [
  {
    id: 1,
    image: slide1,
    speaker: "आमा",
    nepali: `"आज म तिमीहरूलाई ख्याःको कथा सुनाउँछु। यो कथा धेरै पुरानो हो, जब यो टोल जीवनले भरिएको थियो।"`,
    english: `Aama: "Today I will tell you the story of Khyah. It is an old tale from a time when this tole was full of life."`,
  },
  {
    id: 2,
    image: slide2,
    speaker: "आमा",
    nepali: `"भनिन्छ, रात परेपछि ख्याः अन्धकारमा निस्कन्छ र बाटो बिराएकाहरूलाई पछ्याउँछ।"`,
    english: `Aama: "It is said that after nightfall, Khyah emerges from the darkness and follows those who lose their way."`,
  },
  {
    id: 3,
    image: slide3,
    speaker: null,
    nepali: `कथा सकिएपछि बालबालिकाहरू आफ्नो घरतर्फ लागे। रात बिस्तारै गाढा हुँदै गइरहेको थियो।`,
    english: `After the story ended, the children started walking home. The night was slowly growing darker.`,
  },
  {
    id: 4,
    image: slide4,
    speaker: null,
    nepali: `तर एक बालक आफ्ना साथीहरूबाट छुट्टियो र अनजान गल्लीहरूमा हरायो।`,
    english: `But one child became separated from the group and got lost in unfamiliar alleys.`,
  },
  {
    id: 5,
    image: slide5,
    speaker: null,
    nepali: `ऊ एउटा सुनसान र परित्यक्त टोलमा पुग्यो, जहाँ कुनै मानिस देखिँदैनथ्यो।`,
    english: `He arrived at an abandoned part of the tole where no one could be seen.`,
  },
  {
    id: 6,
    image: slide6,
    speaker: null,
    nepali: `पुरानो घरभित्र उसले एउटा बिग्रिएको तेलको बत्ती भेट्टायो र त्यसलाई बाल्न सफल भयो।`,
    english: `Inside an old house, he found a damaged oil lamp and managed to light it.`,
  },
  {
    id: 7,
    image: slide7,
    speaker: null,
    nepali: `बत्तीको उज्यालोमा उसले अनौठा छायाँहरू र टाढाबाट आउने फुसफुसाहट सुन्न थाल्यो।`,
    english: `In the lamp's light, he began to see strange shadows and hear whispers from afar.`,
  },
  {
    id: 8,
    image: slide8,
    speaker: null,
    nepali: `अब उसले रहस्य पत्ता लगाउन, आवश्यक वस्तुहरू सङ्कलन गर्न र ख्याःको श्रापबाट बच्नुपर्छ।`,
    english: `Now he must uncover the mystery, collect ritual items, and survive the curse of Khyah.`,
  },
  {
    id: 9,
    image: slide8,
    speaker: null,
    nepali: `उसको यात्रा अब सुरु हुँदैछ...`,
    english: `His journey begins now...`,
    isFinal: true,
  },
];

/* ─────────────────────────────────────────────────────────────────────
   NARRATIVE SCREEN
   Shown once, after the player presses "Begin The Night" on the main
   menu and before the game phase switches to "hunt".

   Usage in your top-level game state component:

     const [phase, setPhase] = useState("menu");
     ...
     {phase === "menu" && <Overlay phase={phase} onStart={() => setPhase("story")} />}
     {phase === "story" && <NarrativeScreen onComplete={() => setPhase("hunt")} />}

   Controls: Right Arrow / Space / Click = next slide, Left Arrow = back,
   Esc = skip straight to the game.
   ───────────────────────────────────────────────────────────────────── */
export function NarrativeScreen({ onComplete }) {
  const [index, setIndex] = useState(0);
  const slide = STORY_SLIDES[index];
  const isLast = index === STORY_SLIDES.length - 1;

  const goNext = () => {
    if (isLast) {
      onComplete();
    } else {
      setIndex((i) => i + 1);
    }
  };
  const goPrev = () => setIndex((i) => Math.max(0, i - 1));

  useEffect(() => {
    const handleKey = (e) => {
      if (e.code === "ArrowRight" || e.code === "Space" || e.code === "Enter") {
        e.preventDefault();
        goNext();
      } else if (e.code === "ArrowLeft") {
        goPrev();
      } else if (e.code === "Escape") {
        onComplete();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index]);

  return (
    <div className="screen-overlay narrative-overlay" onClick={goNext}>
      <button
        type="button"
        className="narrative-skip"
        onClick={(e) => {
          e.stopPropagation();
          onComplete();
        }}
      >
        Skip Intro »
      </button>

      <div className="narrative-frame" onClick={(e) => e.stopPropagation()}>
        <div className="narrative-image-wrap">
          <img
            key={slide.id}
            src={slide.image}
            alt={`Story slide ${slide.id}`}
            className="narrative-image"
          />
          <div className="narrative-image-gradient" />
        </div>

        <div className="narrative-text-box">
          {slide.speaker && <p className="narrative-speaker">{slide.speaker}</p>}
          <p className="narrative-nepali">{slide.nepali}</p>
          <p className="narrative-english">{slide.english}</p>
        </div>

        <div className="narrative-controls">
          <div className="narrative-dots">
            {STORY_SLIDES.map((s, i) => (
              <span key={s.id} className={`narrative-dot ${i === index ? "active" : ""}`} />
            ))}
          </div>

          <div className="narrative-buttons">
            {index > 0 && (
              <button
                type="button"
                className="start-button narrative-back"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
              >
                Back
              </button>
            )}
            <button
              type="button"
              className="start-button"
              onClick={(e) => {
                e.stopPropagation();
                goNext();
              }}
            >
              {isLast ? "▶️ Start Game / खेल सुरु गर्नुहोस्" : "Next"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default NarrativeScreen;