#include "ui/accuracy_panel.h"

#include <algorithm>
#include <atomic>
#include <cfloat>
#include <cmath>
#include <cstdint>
#include <cstdio>
#include <deque>
#include <mutex>
#include <vector>

#include "maths.h"

namespace {

constexpr float TICKS_PER_SECOND = 64.f;
// How much history is kept and drawn.
constexpr int HISTORY_TICKS = 3 * 64;
// Beyond this gap between two positions, the playback was seeked rather than played.
constexpr int MAX_GAP_TICKS = 32;
// Above sv_maxvelocity: a pawn covering more ground than this between two positions was teleported.
constexpr float MAX_PLAYER_SPEED = 5000.f;
constexpr int MAX_SMOOTHING_TICKS = 32;
constexpr uint64_t BUTTON_ATTACK = 0x1;

struct Position {
    int tick;
    float x;
    float y;
};

struct Sample {
    int tick;
    float speed;
};

struct Shot {
    int tick;
};

std::mutex dataMutex;
std::deque<Position> positions;
std::deque<Sample> samples;
std::deque<Shot> shots;
uint64_t lastButtons = 0;
// Ammo tracking, see AccuracyPanelAddAmmo.
int lastAmmoWeapon = -1;
int lastAmmo = -1;
int lastAmmoTick = 0;
bool isTrackingBullets = false;

std::atomic<bool> isVisible{false};
std::atomic<float> accuracyLimit{73.f};
std::atomic<float> smoothingTicks{10.f};

float Distance(const Position& a, const Position& b) {
    float dx = b.x - a.x;
    float dy = b.y - a.y;

    return sqrtf(dx * dx + dy * dy);
}

void ClearLocked() {
    positions.clear();
    samples.clear();
    shots.clear();
    lastAmmoWeapon = -1;
}

// Speed at a tick, from the samples around it. False while the samples don't reach that tick yet (a shot is judged
// half a smoothing window after it was fired) or when they start after it.
bool FindSpeedAtTick(const std::vector<Sample>& list, int tick, float* speed) {
    if (list.empty() || tick < list.front().tick || tick > list.back().tick) {
        return false;
    }

    size_t best = 0;
    int bestGap = INT32_MAX;
    for (size_t i = 0; i < list.size(); i++) {
        int gap = list[i].tick > tick ? list[i].tick - tick : tick - list[i].tick;
        if (gap < bestGap) {
            bestGap = gap;
            best = i;
        }
    }

    *speed = list[best].speed;

    return true;
}

}  // namespace

void SetAccuracyPanelVisible(bool visible) {
    isVisible = visible;
    AccuracyPanelReset();
}

bool IsAccuracyPanelVisible() { return isVisible; }

void SetAccuracyLimit(float limit) { accuracyLimit = limit; }

void SetAccuracySmoothingTicks(float ticks) { smoothingTicks = ticks; }

void AccuracyPanelReset() {
    std::lock_guard<std::mutex> lock(dataMutex);
    ClearLocked();
    lastButtons = 0;
}

void AccuracyPanelAddPosition(int tick, float x, float y, uint64_t buttons) {
    std::lock_guard<std::mutex> lock(dataMutex);

    bool isAttackPressed = (buttons & BUTTON_ATTACK) != 0 && (lastButtons & BUTTON_ATTACK) == 0;
    lastButtons = buttons;

    bool isNewTick = positions.empty() || tick != positions.back().tick;
    if (isNewTick) {
        Position position = {tick, x, y};
        if (!positions.empty()) {
            const Position& newest = positions.back();
            int elapsedTicks = tick - newest.tick;
            if (elapsedTicks < 0 || elapsedTicks > MAX_GAP_TICKS ||
                Distance(newest, position) > MAX_PLAYER_SPEED * elapsedTicks / TICKS_PER_SECOND) {
                // Seek or teleport: what was recorded doesn't lead to this position.
                ClearLocked();
            }
        }

        positions.push_back(position);
        while (positions.size() > (size_t)MAX_SMOOTHING_TICKS + 1) {
            positions.pop_front();
        }

        int window = (int)(ClampToRange(smoothingTicks, 2.f, (float)MAX_SMOOTHING_TICKS) + 0.5f);
        if (positions.size() > (size_t)window) {
            const Position& oldest = positions[positions.size() - 1 - window];
            float elapsedSeconds = (tick - oldest.tick) / TICKS_PER_SECOND;
            if (elapsedSeconds > 0.f) {
                // Stamped with the middle of the averaging window: the average describes the speed at that tick.
                samples.push_back({(oldest.tick + tick) / 2, Distance(oldest, position) / elapsedSeconds});
            }
        }

        while (!samples.empty() && tick - samples.front().tick > HISTORY_TICKS) {
            samples.pop_front();
        }
        while (!shots.empty() && tick - shots.front().tick > HISTORY_TICKS) {
            shots.pop_front();
        }
    }

    // Clicks only stand in for the bullets while the ammo can't be read.
    if (isAttackPressed && !isTrackingBullets) {
        shots.push_back({tick});
    }
}

void AccuracyPanelAddAmmo(int tick, int weaponId, int clip) {
    std::lock_guard<std::mutex> lock(dataMutex);

    isTrackingBullets = true;

    bool isSameWeapon = lastAmmoWeapon == weaponId;
    bool isContinuous = tick >= lastAmmoTick && tick - lastAmmoTick <= MAX_GAP_TICKS;
    if (isSameWeapon && isContinuous && clip >= 0 && lastAmmo > clip) {
        // A reload or a new magazine raises the count, so a drop is always bullets fired. Several of them in one
        // step (fast playback) are spread over the ticks since the last read.
        int bullets = std::min(lastAmmo - clip, 8);
        for (int i = 1; i <= bullets; i++) {
            shots.push_back({lastAmmoTick + (tick - lastAmmoTick) * i / bullets});
        }
    }

    lastAmmoWeapon = weaponId;
    lastAmmo = clip;
    lastAmmoTick = tick;
}

#ifdef _WIN32

#include "overlay_palette.h"

namespace {

// Highest speed of the vertical axis, above every weapon's maximum speed.
constexpr float GRAPH_MAX_SPEED = 260.f;

void AddLabel(ImDrawList* drawList, ImVec2 position, float fontSize, ImU32 color, const char* text) {
    drawList->AddText(ImGui::GetFont(), fontSize, position, color, text);
}

ImVec2 TextSize(float fontSize, const char* text) {
    return ImGui::GetFont()->CalcTextSizeA(fontSize, FLT_MAX, 0.f, text);
}

void DrawDashedHorizontalLine(ImDrawList* drawList, float left, float right, float y, ImU32 color, float dash,
                              float thickness) {
    for (float x = left; x < right; x += dash * 2.f) {
        drawList->AddLine(ImVec2(x, y), ImVec2(x + dash < right ? x + dash : right, y), color, thickness);
    }
}

}  // namespace

void DrawAccuracyPanel(ImVec2 anchorPosition, ImVec2 anchorSize, ImVec2 displaySize, float scale, float opacity) {
    if (!isVisible || displaySize.x <= 0.f || displaySize.y <= 0.f) {
        return;
    }

    std::vector<Sample> sampleCopy;
    std::vector<Shot> shotCopy;
    {
        std::lock_guard<std::mutex> lock(dataMutex);
        sampleCopy.assign(samples.begin(), samples.end());
        shotCopy.assign(shots.begin(), shots.end());
    }

    float limit = accuracyLimit;
    bool hasData = !sampleCopy.empty();
    int latestTick = hasData ? sampleCopy.back().tick : 0;
    float currentSpeed = hasData ? sampleCopy.back().speed : 0.f;

    float padding = 10.f * scale;
    float gap = 6.f * scale;
    float panelWidth = (anchorSize.x > 330.f * scale ? anchorSize.x : 330.f * scale);
    float panelHeight = 170.f * scale;
    float left = ClampToRange(anchorPosition.x + anchorSize.x - panelWidth, 0.f, displaySize.x - panelWidth);
    float top = anchorPosition.y - panelHeight - gap;
    if (top < 0.f) {
        top = anchorPosition.y + anchorSize.y + gap;
    }
    top = ClampToRange(top, 0.f, displaySize.y - panelHeight);

    ImDrawList* drawList = ImGui::GetForegroundDrawList();
    ImVec2 panelStart = ImVec2(left, top);
    ImVec2 panelEnd = ImVec2(left + panelWidth, top + panelHeight);
    drawList->AddRectFilled(panelStart, panelEnd,
                            ImGui::ColorConvertFloat4ToU32(ToBackgroundColor(overlayPanelBackgroundColor, opacity)),
                            8.f * scale);
    drawList->AddRect(panelStart, panelEnd, overlayBorderColor.ToU32(), 8.f * scale, 0, 2.f * scale);

    ImU32 orange = overlayTerroristColor.ToU32();
    ImU32 white = overlayTextColor.ToU32();
    ImU32 muted = overlayMutedTextColor.ToU32();

    // Header: verdict and distance to the limit on the left, speed on the right.
    float fontSize = ImGui::GetFontSize() * scale;
    float bigFontSize = fontSize * 1.8f;
    char text[64];
    if (hasData) {
        bool isAccurate = currentSpeed <= limit;
        AddLabel(drawList, ImVec2(left + padding, top + padding), fontSize * 1.2f,
                 isAccurate ? overlayActiveBorderColor.ToU32() : orange, isAccurate ? "ACCURATE" : "MOVING");
        snprintf(text, sizeof(text), "%d %s limit", (int)(fabsf(currentSpeed - limit) + 0.5f),
                 isAccurate ? "under" : "over");
        AddLabel(drawList, ImVec2(left + padding, top + padding + fontSize * 1.5f), fontSize * 0.9f, muted, text);

        snprintf(text, sizeof(text), "%d", (int)(currentSpeed + 0.5f));
        ImVec2 speedSize = TextSize(bigFontSize, text);
        AddLabel(drawList, ImVec2(panelEnd.x - padding - speedSize.x - fontSize * 2.4f, top + padding * 0.6f),
                 bigFontSize, white, text);
        AddLabel(drawList, ImVec2(panelEnd.x - padding - fontSize * 2.2f, top + padding + fontSize * 1.2f),
                 fontSize * 0.9f, muted, "u/s");
    } else {
        AddLabel(drawList, ImVec2(left + padding, top + padding), fontSize, muted, "Waiting for the player to move...");
    }

    // Graph area.
    float graphLeft = left + padding;
    float graphRight = panelEnd.x - padding;
    float graphTop = top + padding + fontSize * 3.3f;
    float graphBottom = panelEnd.y - padding - fontSize * 1.3f;
    float graphWidth = graphRight - graphLeft;
    float graphHeight = graphBottom - graphTop;
    if (graphWidth <= 0.f || graphHeight <= 0.f) {
        return;
    }

    auto toX = [&](int tick) {
        return graphRight - (float)(latestTick - tick) / (float)HISTORY_TICKS * graphWidth;
    };
    auto toY = [&](float speed) {
        return graphBottom - ClampToRange(speed / GRAPH_MAX_SPEED, 0.f, 1.f) * graphHeight;
    };

    drawList->AddLine(ImVec2(graphLeft, graphBottom), ImVec2(graphRight, graphBottom), overlayIdleBorderColor.ToU32(),
                      1.f * scale);

    float limitY = toY(limit);
    DrawDashedHorizontalLine(drawList, graphLeft, graphRight, limitY, muted, 4.f * scale, 1.5f * scale);

    for (size_t i = 1; i < sampleCopy.size(); i++) {
        const Sample& previous = sampleCopy[i - 1];
        const Sample& current = sampleCopy[i];
        drawList->AddLine(ImVec2(toX(previous.tick), toY(previous.speed)), ImVec2(toX(current.tick), toY(current.speed)),
                          current.speed > limit ? orange : white, 2.5f * scale);
    }

    float markerRadius = 5.5f * scale;
    float markerThickness = 2.f * scale;
    for (const Shot& shot : shotCopy) {
        float shotSpeed = 0.f;
        if (!FindSpeedAtTick(sampleCopy, shot.tick, &shotSpeed)) {
            continue;
        }

        ImVec2 center = ImVec2(toX(shot.tick), toY(shotSpeed));
        if (center.x < graphLeft - markerRadius) {
            continue;
        }

        if (shotSpeed <= limit) {
            drawList->AddCircleFilled(center, markerRadius, white);
        } else {
            drawList->AddLine(ImVec2(center.x - markerRadius, center.y - markerRadius),
                              ImVec2(center.x + markerRadius, center.y + markerRadius), white, markerThickness);
            drawList->AddLine(ImVec2(center.x + markerRadius, center.y - markerRadius),
                              ImVec2(center.x - markerRadius, center.y + markerRadius), white, markerThickness);
        }
    }

    snprintf(text, sizeof(text), "limit %d   X = fired too fast   O = fired accurately", (int)(limit + 0.5f));
    AddLabel(drawList, ImVec2(left + padding, graphBottom + 3.f * scale), fontSize * 0.8f, muted, text);
}

#endif
