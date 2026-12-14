#include "icvar.h"
#include "log.h"
#include "overlay_positions.h"
#include "speed_overlay.h"
#include "ui/playback_controls.h"

static void OnSpeedOverlayPosChanged(CConVar<Vector2D>* convar, CSplitScreenSlot slot, const Vector2D* newValue,
                                     const Vector2D* oldValue) {
    if (IsMirroringOverlayPositions()) {
        return;
    }

    SetSpeedOverlayPosition(newValue->x, newValue->y);
    Log("Speed overlay moved to %.3f %.3f", newValue->x, newValue->y);
}

static CConVar<Vector2D> csdm_speed_overlay_pos(
    "csdm_speed_overlay_pos", FCVAR_RELEASE,
    "Position of the speed panel as fractions of the screen size, \"x y\" from 0 0 (top left) to 1 1 (bottom right).",
    Vector2D(speedOverlayDefaultFractionX, speedOverlayDefaultFractionY), true, Vector2D(0.f, 0.f), true,
    Vector2D(1.f, 1.f), OnSpeedOverlayPosChanged);
