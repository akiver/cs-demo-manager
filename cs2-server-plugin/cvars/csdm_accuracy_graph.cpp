#include "icvar.h"
#include "log.h"
#include "ui/accuracy_panel.h"

static void OnAccuracyGraphChanged(CConVar<bool>* convar, CSplitScreenSlot slot, const bool* newValue,
                                   const bool* oldValue) {
    SetAccuracyPanelVisible(*newValue);
    Log("Accuracy graph %s", *newValue ? "enabled" : "disabled");
}

static CConVar<bool> csdm_accuracy_graph(
    "csdm_accuracy_graph", FCVAR_RELEASE,
    "Draws the speed of the spectated player, the accuracy limit and the shots above the keys panel. Needs "
    "csdm_buttons_overlay 1. 0 to hide it, 1 to show it.",
    false, OnAccuracyGraphChanged);

static void OnAccuracyLimitChanged(CConVar<float>* convar, CSplitScreenSlot slot, const float* newValue,
                                   const float* oldValue) {
    SetAccuracyLimit(*newValue);
    Log("Accuracy limit set to %g", *newValue);
}

static CConVar<float> csdm_accuracy_limit(
    "csdm_accuracy_limit", FCVAR_RELEASE,
    "Speed under which a shot is accurate, in units per second: 34% of the weapon's maximum speed. AK-47 73, M4A1-S "
    "77.",
    73.f, true, 10.f, true, 250.f, OnAccuracyLimitChanged);

static void OnAccuracySmoothingChanged(CConVar<float>* convar, CSplitScreenSlot slot, const float* newValue,
                                       const float* oldValue) {
    SetAccuracySmoothingTicks(*newValue);
    AccuracyPanelReset();
    Log("Accuracy graph smoothing set to %g ticks", *newValue);
}

static CConVar<float> csdm_accuracy_smoothing(
    "csdm_accuracy_smoothing", FCVAR_RELEASE,
    "Number of ticks the speed of the accuracy graph is averaged over, from 2 (reactive, noisy) to 32 (smooth, "
    "delayed).",
    10.f, true, 2.f, true, 32.f, OnAccuracySmoothingChanged);
