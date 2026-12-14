#include "icvar.h"
#include "log.h"
#include "speed_overlay.h"

static void OnSpeedOverlayGraphChanged(CConVar<bool>* convar, CSplitScreenSlot slot, const bool* newValue,
                                       const bool* oldValue) {
    bool isEnabled = *newValue;
    SetSpeedOverlayGraphVisible(isEnabled);
    Log("Speed overlay graph %s", isEnabled ? "enabled" : "disabled");
}

static CConVar<bool> csdm_speed_overlay_graph(
    "csdm_speed_overlay_graph", FCVAR_RELEASE,
    "Plots the speed of the spectated player over the last seconds in the speed overlay, 0 to hide the graph, 1 to "
    "show it.",
    false, OnSpeedOverlayGraphChanged);
