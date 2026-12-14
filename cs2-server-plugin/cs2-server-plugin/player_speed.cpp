#include "player_speed.h"

#include <cstdint>

#include "log.h"
#include "playback_overlay.h"
#include "player_controllers.h"
#include "speed_overlay.h"

// The graph of the speed overlay holds one sample per demo tick. A frame further than this from the previous one comes
// after a seek, so the graph starts over rather than draw the ticks in between.
constexpr int MAX_SAMPLE_GAP_TICKS = 32;

static int controllerEntityIndex = 0;
static uint64_t steamId = 0;
// The tick the speed was last read at, -1 when it hasn't been since the last reset.
static int speedTick = -1;
static float lastSpeed = 0.f;
static float lastAccurateSpeed = 0.f;

static void SetMovement(float speed, float accurateSpeed) {
    lastSpeed = speed;
    lastAccurateSpeed = accurateSpeed;
    SetSpeedOverlayMovement(speed, accurateSpeed);
}

static void ResetSpeed() {
    if (speedTick == -1) {
        return;
    }

    speedTick = -1;
    SetMovement(0.f, 0.f);
    ClearSpeedOverlaySamples();
}

void ResetPlayerSpeedState() {
    controllerEntityIndex = 0;
    steamId = 0;
    ResetSpeed();
}

// `lastTick` must be the latest tick added to the graph, because a sample is found by its distance from that tick.
static void MarkKills(int firstTick, int lastTick) {
    int killTicks[MAX_SAMPLE_GAP_TICKS];
    int killCount = GetPlaybackKillTicks(steamId, firstTick, lastTick, killTicks, MAX_SAMPLE_GAP_TICKS);
    for (int i = 0; i < killCount; i++) {
        MarkSpeedOverlaySampleKill(lastTick - killTicks[i]);
    }
}

void UpdatePlayerSpeedState(int tick) {
    if (!IsSpeedOverlayVisible()) {
        ResetPlayerSpeedState();
        return;
    }

    SpectatedPlayer spectated;
    bool isSpectatingSomeone = GetSpectatedPlayer(&spectated);
    int spectatedControllerEntityIndex = isSpectatingSomeone ? spectated.controllerEntityIndex : 0;
    uint64_t spectatedSteamId = isSpectatingSomeone ? spectated.steamId : 0;
    if (spectatedControllerEntityIndex != controllerEntityIndex || spectatedSteamId != steamId) {
        controllerEntityIndex = spectatedControllerEntityIndex;
        steamId = spectatedSteamId;
        ResetSpeed();
    }

    if (controllerEntityIndex == 0) {
        return;
    }

    // Demo playback is paused or more than one frame in the same tick.
    if (tick == speedTick) {
        return;
    }

    bool isGraphVisible = IsSpeedOverlayGraphVisible();
    PawnMovement movement;
    if (!GetPlayerPawnMovement(controllerEntityIndex, steamId, isGraphVisible, &movement)) {
        ResetSpeed();
        return;
    }

    int elapsedTicks = speedTick == -1 ? 1 : tick - speedTick;
    if (elapsedTicks < 0 || elapsedTicks > MAX_SAMPLE_GAP_TICKS) {
        ClearSpeedOverlaySamples();
        elapsedTicks = 1;
    }
    speedTick = tick;

    SetMovement(movement.speed, movement.accurateSpeed);
    // The graph has one sample per demo tick. Several ticks pass between two frames when the playback is sped up or
    // the game renders slowly, so each of them gets a sample. The samples are added while the graph is hidden too, so
    // that the line is already drawn when the graph is turned on.
    AddSpeedOverlaySamples(movement.speed, elapsedTicks);
    if (isGraphVisible) {
        MarkKills(tick - elapsedTicks + 1, tick);
    }
}

void LogPlayerSpeedState() {
    Log("Speed overlay: %s, speed %.1f, accurate speed %.1f, graph %s", IsSpeedOverlayVisible() ? "shown" : "hidden",
        lastSpeed, lastAccurateSpeed, IsSpeedOverlayGraphVisible() ? "shown" : "hidden");
}
