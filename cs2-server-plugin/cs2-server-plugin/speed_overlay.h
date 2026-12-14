#pragma once

void SetSpeedOverlayVisible(bool visible);
bool IsSpeedOverlayVisible();

void SetSpeedOverlayGraphVisible(bool visible);
bool IsSpeedOverlayGraphVisible();

// The speed of the spectated player in units per second, and the speed under which moving doesn't make their weapon
// less accurate, drawn as a line across the graph. The latter is 0 when there is none.
void SetSpeedOverlayMovement(float speed, float accurateSpeed);

// Adds the speed of the spectated player to the graph, for the `count` demo ticks that have just elapsed.
void AddSpeedOverlaySamples(float speed, int count);
// Marks the sample added `ticksAgo` ticks before the latest one as a kill of the spectated player.
void MarkSpeedOverlaySampleKill(int ticksAgo);
void ClearSpeedOverlaySamples();

// Moves the panel's bottom center to these fractions of the display size, clamped to [0, 1], so it keeps its place
// when the resolution changes.
void SetSpeedOverlayPosition(float fractionX, float fractionY);
void GetSpeedOverlayPosition(float* fractionX, float* fractionY);

#ifdef _WIN32
void SpeedOverlayDrawFrame();
#else
// Resolves the Vulkan layer exports the overlay pushes its state to and replays the current state. Returns false when
// the layer doesn't export them.
bool SpeedOverlayConnectLayer(void* layerLib);
void SpeedOverlayDisconnectLayer();
#endif
