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
  
  const relativeFrame = frame - startFrame;
  
  const opacity = interpolate(
    relativeFrame,
    [0, 10, durationInFrames - 10, durationInFrames],
    [0, 1, 1, 0]
  );

  return (
    <div
      style={{
        opacity,
        fontFamily,
        fontSize: '75px',
        fontWeight: '800',
        color: 'white',
        textAlign: 'center',
        padding: '0 80px',
        width: '100%',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '100%',
        direction: 'rtl',
        lineHeight: '1.3',
        textShadow: '0 4px 20px rgba(0,0,0,0.6)',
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
