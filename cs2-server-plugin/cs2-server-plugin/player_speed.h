#pragma once

// The state has no lock, so these must be called from the game thread.

// Called every frame with the current demo tick.
void UpdatePlayerSpeedState(int tick);

void ResetPlayerSpeedState();

void LogPlayerSpeedState();
