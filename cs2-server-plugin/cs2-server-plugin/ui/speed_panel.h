#pragma once

struct SpeedPanelState {
    float speed;  // Spectated player's speed in units per second.
    bool isGraphVisible;
    // The speed under which moving doesn't make the spectated player's weapon less accurate, 0 when there is none.
    float accurateSpeed;
};

void DrawSpeedPanel(const SpeedPanelState& state, float backgroundOpacity, float scale);

// Moves the panel's bottom center to these fractions of the display size, clamped to [0, 1], the next time it is
// drawn.
void MoveSpeedPanelTo(float fractionX, float fractionY);
void GetSpeedPanelPlacement(float* fractionX, float* fractionY);

// The graph plots one sample per demo tick. The panel keeps them itself, so that on Linux the plugin only hands the
// new ones to the Vulkan layer. These can be called from the game thread while the render thread draws the panel.

// Adds the speed of the spectated player for the `count` ticks that have just elapsed.
void AddSpeedPanelSamples(float speed, int count);
// Marks the sample added `ticksAgo` ticks before the latest one as a kill of the spectated player.
void MarkSpeedPanelSampleKill(int ticksAgo);
void ClearSpeedPanelSamples();
