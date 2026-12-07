import { Fragment } from "react";

/* Words wrapped in masks so each one can slide up from below its own line.
   Animate them with the [data-heading-word] selector. */
export function MaskedWords({ text }: { text: string }) {
  return (
    <>
      {text.split(" ").map((word, index) => (
        <Fragment key={`${index}-${word}`}>
          <span className="inline-block overflow-hidden pb-[0.12em] align-bottom">
            <span data-heading-word className="inline-block">
              {word}
            </span>
          </span>{" "}
        </Fragment>
      ))}
    </>
  );
}