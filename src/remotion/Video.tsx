import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, interpolate, spring, useVideoConfig } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Cairo';

const { fontFamily } = loadFont();

interface CaptionProps {
  text: string;
  startFrame: number;
  durationInFrames: number;
}

const Caption: React.FC<CaptionProps> = ({ text, startFrame, durationInFrames }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  
  const relativeFrame = frame - startFrame;
  
  const opacity = interpolate(
    relativeFrame,
    [0, 10, durationInFrames - 10, durationInFrames],
    [0, 1, 1, 0]
  );
  
  const scale = spring({
    frame: relativeFrame,
    fps,
    config: {
      damping: 15,
      stiffness: 100,
    },
  });

  const translateY = interpolate(
    relativeFrame,
    [0, 10],
    [20, 0],
    { extrapolateRight: 'clamp' }
  );

  return (
    <div
      style={{
        opacity,
        transform: `scale(${scale}) translateY(${translateY}px)`,
        fontFamily,
        fontSize: '80px',
        fontWeight: '800',
        color: 'white',
        textAlign: 'center',
        textShadow: '0 4px 30px rgba(0,0,0,0.8), 0 0 20px rgba(16, 185, 129, 0.3)',
        padding: '0 80px',
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
        direction: 'rtl',
        lineHeight: '1.3',
        letterSpacing: '0',
        wordBreak: 'keep-all',
      }}
    >
      <span style={{ whiteSpace: 'pre-wrap' }}>{text}</span>
    </div>
  );
};

export interface VideoSegment {
  text: string;
  durationInSeconds: number;
}

interface MainVideoProps {
  segments: VideoSegment[];
}

export const MainVideo: React.FC<MainVideoProps> = ({ segments }) => {
  const { fps } = useVideoConfig();
  
  let currentFrame = 0;

  return (
    <AbsoluteFill style={{ backgroundColor: '#000000' }}>
      {segments.map((segment, index) => {
        const durationInFrames = Math.floor(segment.durationInSeconds * fps);
        const startFrame = currentFrame;
        currentFrame += durationInFrames;

        return (
          <Sequence
            key={index}
            from={startFrame}
            durationInFrames={durationInFrames}
          >
            <AbsoluteFill>
              <Caption
                text={segment.text}
                startFrame={0}
                durationInFrames={durationInFrames}
              />
            </AbsoluteFill>
          </Sequence>
        );
      })}
    </AbsoluteFill>
  );
};
