#pragma once

#include <cstdint>

// Accuracy graph: the speed of the spectated player over the last seconds, the weapon's accuracy limit, and a marker
// for each shot (X = fired above the limit, filled circle = fired at or below it).
//
// The data side builds on every platform. The drawing side is Windows only for now (ImGui drawn by the plugin).

void SetAccuracyPanelVisible(bool visible);
bool IsAccuracyPanelVisible();

// Accuracy limit in units per second: 34% of the weapon's maximum speed (AK-47 215 -> 73, M4A1-S 225 -> 77).
void SetAccuracyLimit(float limit);

// Number of demo ticks the speed is averaged over.
void SetAccuracySmoothingTicks(float ticks);

// Called from the game thread for every frame of the spectated player. Only the first call of each demo tick adds a
// speed sample. `buttons` is an InputBitMask_t value, a rising edge of the attack button counts as a shot.
void AccuracyPanelAddPosition(int tick, float x, float y, uint64_t buttons);

// Called after AccuracyPanelAddPosition with the weapon the player holds and the bullets left in its magazine. A
// magazine that loses bullets while the weapon stays the same means bullets were fired, one shot per bullet, which
// includes every bullet of a spray. Once this has been called, clicks no longer count as shots.
void AccuracyPanelAddAmmo(int tick, int weaponId, int clip);

// Forgets everything, on a seek, a player change or when the panel is switched on.
void AccuracyPanelReset();

#ifdef _WIN32
#include "imgui.h"

// Draws the panel above the keys panel (below it when there is no room). `scale` is the resolution based scale times
// the user's overlay scale, `opacity` the background opacity of the overlays.
void DrawAccuracyPanel(ImVec2 anchorPosition, ImVec2 anchorSize, ImVec2 displaySize, float scale, float opacity);
#endif
