#pragma once

#include <cstdint>

// Points the buttons overlay at the spectated player. Called every frame.
void UpdateButtonsOverlayTarget();

// Shows `buttons` when `playerSlot` is the one the overlay points at.
void OnPlayerButtonsChanged(int playerSlot, uint64_t buttons);

// Clears the overlay target and forgets the players of the demo that was playing.
void ResetButtonsOverlayTarget();

void LogButtonsOverlayTargetState();
