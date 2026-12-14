#include "icvar.h"
#include "log.h"
#include "speed_overlay.h"

static void OnSpeedOverlayChanged(CConVar<bool>* convar, CSplitScreenSlot slot, const bool* newValue,
                                  const bool* oldValue) {
    bool isEnabled = *newValue;
    SetSpeedOverlayVisible(isEnabled);
    Log("Speed overlay %s", isEnabled ? "enabled" : "disabled");
}

static CConVar<bool> csdm_speed_overlay(
    "csdm_speed_overlay", FCVAR_RELEASE,
    "Draws the speed of the currently spectated player, 0 to hide it, 1 to show it.", false, OnSpeedOverlayChanged);
