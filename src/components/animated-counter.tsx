import { AnimatePresence, motion } from "motion/react";
import { motionTokens } from "../lib/motion-tokens";

interface RollingTextDigitsProps {
  text: string;
  direction: number;
  reduced: boolean;
}

/**
 * Renders a formatted number string with per-place rolling digits so only
 * changed digits turn when totals update (e.g. range switch or live sync).
 */
export function RollingTextDigits({
  text,
  direction,
  reduced,
}: RollingTextDigitsProps) {
  const chars = Array.from(text);
  const len = chars.length;

  return (
    <span className="inline-flex items-baseline tabular-nums">
      {chars.map((char, idx) => {
        // Key by place value from the right so tens/hundreds stay stable
        // when the total gains or loses a leading digit.
        const placeKey = len - idx;
        const isDigit = char >= "0" && char <= "9";

        if (!isDigit) {
          return (
            <span key={`sep-${placeKey}`} className="inline-block">
              {char}
            </span>
          );
        }

        return (
          <span
            key={`digit-${placeKey}`}
            className="relative inline-flex h-[1.15em] items-center justify-center overflow-hidden align-bottom"
          >
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={char}
                initial={
                  reduced
                    ? { opacity: 0 }
                    : {
                        y: `${direction >= 0 ? 0.55 : -0.55}em`,
                        opacity: 0,
                        filter: `blur(${motionTokens.blur.subtle}px)`,
                      }
                }
                animate={{ y: "0em", opacity: 1, filter: "blur(0px)" }}
                exit={
                  reduced
                    ? { opacity: 0, transition: { duration: 0 } }
                    : {
                        y: `${direction >= 0 ? -0.55 : 0.55}em`,
                        opacity: 0,
                        filter: `blur(${motionTokens.blur.subtle}px)`,
                        transition: {
                          duration: motionTokens.duration.instant,
                          ease: [...motionTokens.ease.standard],
                        },
                      }
                }
                transition={{
                  duration: reduced
                    ? motionTokens.duration.fast
                    : motionTokens.duration.standard,
                  ease: [...motionTokens.ease.enter],
                }}
                className="inline-block"
              >
                {char}
              </motion.span>
            </AnimatePresence>
          </span>
        );
      })}
    </span>
  );
}
