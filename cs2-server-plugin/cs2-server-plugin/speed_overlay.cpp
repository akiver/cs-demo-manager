#include "speed_overlay.h"

#include <atomic>
#include <cstddef>

static std::atomic<bool> isOverlayVisible{false};
static std::atomic<bool> isGraphVisible{false};
static std::atomic<float> spectatedPlayerSpeed{0.f};
static std::atomic<float> spectatedPlayerAccurateSpeed{0.f};

static void PushState();

bool IsSpeedOverlayVisible() { return isOverlayVisible; }

bool IsSpeedOverlayGraphVisible() { return isGraphVisible; }

void SetSpeedOverlayVisible(bool visible) {
    isOverlayVisible = visible;
    PushState();
}

void SetSpeedOverlayGraphVisible(bool visible) {
    isGraphVisible = visible;
    PushState();
}

void SetSpeedOverlayMovement(float speed, float accurateSpeed) {
    spectatedPlayerSpeed = speed;
    spectatedPlayerAccurateSpeed = accurateSpeed;
    PushState();
}

#ifdef _WIN32

#include "overlay.h"
#include "plugin.h"
#include "ui/speed_panel.h"

// The render thread reads the state directly at every frame, so there is nothing to push.
static void PushState() {}

void SpeedOverlayDrawFrame() {
    if (!isOverlayVisible || !isPlaybackActive) {
        return;
    }

    SpeedPanelState state = {};
    state.speed = spectatedPlayerSpeed;
    state.isGraphVisible = isGraphVisible;
    state.accurateSpeed = spectatedPlayerAccurateSpeed;
    DrawSpeedPanel(state, GetOverlayBackgroundOpacity(), GetOverlayScale());
}

void AddSpeedOverlaySamples(float speed, int count) { AddSpeedPanelSamples(speed, count); }

void MarkSpeedOverlaySampleKill(int ticksAgo) { MarkSpeedPanelSampleKill(ticksAgo); }

void ClearSpeedOverlaySamples() { ClearSpeedPanelSamples(); }

void SetSpeedOverlayPosition(float fractionX, float fractionY) { MoveSpeedPanelTo(fractionX, fractionY); }

void GetSpeedOverlayPosition(float* fractionX, float* fractionY) { GetSpeedPanelPlacement(fractionX, fractionY); }

#else

#include <dlfcn.h>

#include "maths.h"
#include "ui/playback_controls.h"

typedef void (*OverlaySetSpeedPanelFn)(int isVisible, int isGraphVisible, float speed, float accurateSpeed);
typedef void (*OverlayAddSpeedSamplesFn)(float speed, int count);
typedef void (*OverlayMarkSpeedSampleKillFn)(int ticksAgo);
typedef void (*OverlayClearSpeedSamplesFn)();
typedef void (*OverlaySetSpeedPanelPositionFn)(float fractionX, float fractionY);
typedef int (*OverlayGetSpeedPanelPositionFn)(float* fractionX, float* fractionY);

static OverlaySetSpeedPanelFn layerSetSpeedPanel = NULL;
static OverlayAddSpeedSamplesFn layerAddSpeedSamples = NULL;
static OverlayMarkSpeedSampleKillFn layerMarkSpeedSampleKill = NULL;
static OverlayClearSpeedSamplesFn layerClearSpeedSamples = NULL;
static OverlaySetSpeedPanelPositionFn layerSetSpeedPanelPosition = NULL;
static OverlayGetSpeedPanelPositionFn layerGetSpeedPanelPosition = NULL;

// The last position given, so it survives the layer not being loaded and is replayed when it connects.
static std::atomic<bool> hasGivenPanelPosition{false};
static std::atomic<float> panelFractionX{speedOverlayDefaultFractionX};
static std::atomic<float> panelFractionY{speedOverlayDefaultFractionY};

static void PushPanelPosition() {
    if (layerSetSpeedPanelPosition != NULL && hasGivenPanelPosition) {
        layerSetSpeedPanelPosition(panelFractionX, panelFractionY);
    }
}

// The layer only draws the panel during a demo playback, which it learns from the playback panel state.
static void PushState() {
    if (layerSetSpeedPanel != NULL) {
        layerSetSpeedPanel(isOverlayVisible ? 1 : 0, isGraphVisible ? 1 : 0, spectatedPlayerSpeed,
                           spectatedPlayerAccurateSpeed);
    }
}

bool SpeedOverlayConnectLayer(void* layerLib) {
    layerSetSpeedPanel = (OverlaySetSpeedPanelFn)dlsym(layerLib, "CsdmOverlaySetSpeedPanel");
    layerAddSpeedSamples = (OverlayAddSpeedSamplesFn)dlsym(layerLib, "CsdmOverlayAddSpeedSamples");
    layerMarkSpeedSampleKill = (OverlayMarkSpeedSampleKillFn)dlsym(layerLib, "CsdmOverlayMarkSpeedSampleKill");
    layerClearSpeedSamples = (OverlayClearSpeedSamplesFn)dlsym(layerLib, "CsdmOverlayClearSpeedSamples");
    layerSetSpeedPanelPosition = (OverlaySetSpeedPanelPositionFn)dlsym(layerLib, "CsdmOverlaySetSpeedPanelPosition");
    layerGetSpeedPanelPosition = (OverlayGetSpeedPanelPositionFn)dlsym(layerLib, "CsdmOverlayGetSpeedPanelPosition");
    if (layerSetSpeedPanel == NULL || layerAddSpeedSamples == NULL || layerMarkSpeedSampleKill == NULL ||
        layerClearSpeedSamples == NULL || layerSetSpeedPanelPosition == NULL || layerGetSpeedPanelPosition == NULL) {
        return false;
    }

    // The layer starts hidden and empty, so replay the current state. The samples of the graph are left out, because
    // it fills up again within seconds.
    PushPanelPosition();
    PushState();

    return true;
}

void SpeedOverlayDisconnectLayer() {
    if (layerSetSpeedPanel != NULL) {
        layerSetSpeedPanel(0, 0, 0.f, 0.f);
    }
    layerSetSpeedPanel = NULL;
    layerAddSpeedSamples = NULL;
    layerMarkSpeedSampleKill = NULL;
    layerClearSpeedSamples = NULL;
    layerSetSpeedPanelPosition = NULL;
    layerGetSpeedPanelPosition = NULL;
}

void AddSpeedOverlaySamples(float speed, int count) {
    if (layerAddSpeedSamples != NULL) {
        layerAddSpeedSamples(speed, count);
    }
}

void MarkSpeedOverlaySampleKill(int ticksAgo) {
    if (layerMarkSpeedSampleKill != NULL) {
        layerMarkSpeedSampleKill(ticksAgo);
    }
}

void ClearSpeedOverlaySamples() {
    if (layerClearSpeedSamples != NULL) {
        layerClearSpeedSamples();
    }
}

void SetSpeedOverlayPosition(float fractionX, float fractionY) {
    panelFractionX = ClampToRange(fractionX, 0.f, 1.f);
    panelFractionY = ClampToRange(fractionY, 0.f, 1.f);
    hasGivenPanelPosition = true;
    PushPanelPosition();
}

void GetSpeedOverlayPosition(float* fractionX, float* fractionY) {
    if (layerGetSpeedPanelPosition != NULL && layerGetSpeedPanelPosition(fractionX, fractionY) != 0) {
        return;
    }

    // Without a layer, or without a position from it, the answer is the last position given or the default.
    *fractionX = panelFractionX;
    *fractionY = panelFractionY;
}

#endif
