export const characterMapMessages = {
  mapText: {
    characterEmotion: {
      default: { label: 'Default' }, happy: { label: 'Happy' }, surprised: { label: 'Surprised' },
      sad: { label: 'Sad' }, angry: { label: 'Angry' }, thinking: { label: 'Thinking' },
    },
    loopMotion: {
      none: { label: 'None' }, bounce: { label: 'Bounce' }, shake: { label: 'Shake' },
      swing: { label: 'Swing' }, wobble: { label: 'Wobble' }, rotate: { label: 'Rotate (clockwise)' },
      rotateR: { label: 'Rotate reverse' }, rubberBand: { label: 'Rubber band' }, jello: { label: 'Jello' },
      tilt: { label: 'Tilt' }, headShake: { label: 'Head shake' }, pulse: { label: 'Pulse' },
      flash: { label: 'Flash' }, tada: { label: 'Tada!' }, combo: { label: 'Joy' },
      joyful: { label: 'Bouncy' }, gentle: { label: 'Gentle (breathing)' },
    },
    enterMotion: {
      none: { label: 'None' }, slideUp: { label: 'Slide up' }, slideDown: { label: 'Slide down' },
      slideLeft: { label: 'Slide left' }, slideRight: { label: 'Slide right' },
      flipInY: { label: 'Flip Y' }, flipX: { label: 'Flip X' }, rotateIn: { label: 'Rotate in' },
      zoomIn: { label: 'Zoom in' }, zoomInUp: { label: 'Zoom in from below' },
      zoomInDown: { label: 'Zoom in from above' }, backInUp: { label: 'Bounce in from below' },
      backInDown: { label: 'Bounce in from above' }, bounce: { label: 'Bounce in' }, fade: { label: 'Fade' },
    },
    displayMode: {
      comment: { label: 'Post to OneComme', description: 'Post to OneComme and read aloud' },
      voice: { label: 'Voice only', description: 'Read aloud without posting a comment' },
      none: { label: 'No readout', description: 'Neither post nor read aloud' },
    },
  },
} as const
