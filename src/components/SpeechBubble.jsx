import { forwardRef } from "react";

const SpeechBubble = forwardRef(function SpeechBubble({ x = 0, y = 0, text, visible }, ref) {
  return (
    <foreignObject ref={ref} className={`guide-speech${visible ? " is-visible" : ""}`} x={x} y={y} width="210" height="64" aria-hidden={!visible}>
      <div xmlns="http://www.w3.org/1999/xhtml" className="guide-speech-content" role="status" aria-live="polite">
        {visible ? text : ""}
      </div>
    </foreignObject>
  );
});

export default SpeechBubble;
