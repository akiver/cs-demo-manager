import React, { useState } from 'react';
import { useViewerContext } from '../use-viewer-context';
import { PlaybackBarButton } from './playback-bar-button';
import { VerticalSlider } from './vertical-slider';
import { useKeyboardShortcut } from 'csdm/ui/keyboard/use-keyboard-shortcut';
import { Popover, PopoverContent, PopoverTrigger } from 'csdm/ui/components/popover/popover';

export function SpeedButton() {
  const [isSliderVisible, setIsSliderVisible] = useState(false);
  const { speed, setSpeed } = useViewerContext();
  const min = 0.5;
  const max = 4;
  const interval = 0.5;

  useKeyboardShortcut('viewerIncreaseSpeed', () => {
    setSpeed(Math.min(speed + interval, max));
  });
  useKeyboardShortcut('viewerDecreaseSpeed', () => {
    setSpeed(Math.max(speed - interval, min));
  });

  return (
    <Popover open={isSliderVisible} onOpenChange={setIsSliderVisible} openOnHover={true}>
      <PopoverTrigger asChild={true}>
        <PlaybackBarButton
          onClick={() => {
            setIsSliderVisible(!isSliderVisible);
          }}
        >
          <p>{`${speed}x`}</p>
        </PlaybackBarButton>
      </PopoverTrigger>
      <PopoverContent>
        <VerticalSlider
          min={min}
          max={max}
          step={interval}
          value={speed}
          onChange={(event: React.ChangeEvent<HTMLInputElement>) => {
            setSpeed(+event.target.value);
          }}
        />
      </PopoverContent>
    </Popover>
  );
}
