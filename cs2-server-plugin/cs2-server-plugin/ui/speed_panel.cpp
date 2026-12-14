#include "speed_panel.h"

#include <atomic>
#include <cstdio>
#include <mutex>

#include "imgui.h"
#include "maths.h"
#include "overlay_palette.h"
#include "playback_controls.h"

constexpr ImU32 graphBackgroundColor = overlayIdleColor.ToU32();
constexpr ImU32 graphBorderColor = overlayIdleBorderColor.ToU32();
constexpr ImU32 textColor = overlayTextColor.ToU32();
constexpr ImU32 mutedTextColor = overlayMutedTextColor.ToU32();
constexpr ImU32 speedLineColor = overlayHighlightedBorderColor.ToU32();
constexpr ImU32 killMarkEdgeColor = IM_COL32(0, 0, 0, 220);

constexpr int GRAPH_SECONDS = 3;
constexpr int GRAPH_SAMPLE_COUNT = GRAPH_SECONDS * playbackTickrate;
// The speed at the top of the graph, above the 250 u/s of a player running with a knife. Anything faster, a bunny hop
// for example, is drawn against the top edge.
constexpr float GRAPH_MAX_SPEED = 280.f;

// A ring of the last samples, one per demo tick.
static std::mutex samplesMutex;
static float samples[GRAPH_SAMPLE_COUNT];
static bool sampleKills[GRAPH_SAMPLE_COUNT];
static int sampleCount = 0;
static int nextSampleIndex = 0;

// The panel is placed by its bottom center, as a fraction of the display size, so it keeps its relative place when the
// resolution changes and stays put when the graph is shown or hidden. The first draw goes through a request for the
// default place.
static std::atomic<bool> hasRequestedPlacement{true};
static std::atomic<float> requestedFractionX{speedOverlayDefaultFractionX};
static std::atomic<float> requestedFractionY{speedOverlayDefaultFractionY};
// Where the panel is, which is the last request applied or where the user dragged it since.
static std::atomic<float> placedFractionX{speedOverlayDefaultFractionX};
static std::atomic<float> placedFractionY{speedOverlayDefaultFractionY};

// What the last frame drew, to tell when the layout changed and when the user dragged the panel. Only the render
// thread touches it, so it needs no lock.
static ImVec2 lastDisplaySize;
static ImVec2 lastPanelPosition;
static ImVec2 lastPanelSize;

void AddSpeedPanelSamples(float speed, int count) {
    std::lock_guard<std::mutex> lock(samplesMutex);
    if (count > GRAPH_SAMPLE_COUNT) {
        count = GRAPH_SAMPLE_COUNT;
    }

    // Only the speed reached at the last of the ticks is known, so the ones before it are spread between the previous
    // sample and that speed.
    int previousIndex = (nextSampleIndex - 1 + GRAPH_SAMPLE_COUNT) % GRAPH_SAMPLE_COUNT;
    float previousSpeed = sampleCount > 0 ? samples[previousIndex] : speed;
    for (int i = 1; i <= count; i++) {
        samples[nextSampleIndex] = previousSpeed + (speed - previousSpeed) * (float)i / (float)count;
        sampleKills[nextSampleIndex] = false;
        nextSampleIndex = (nextSampleIndex + 1) % GRAPH_SAMPLE_COUNT;
        if (sampleCount < GRAPH_SAMPLE_COUNT) {
            sampleCount++;
        }
    }
}

void MarkSpeedPanelSampleKill(int ticksAgo) {
    std::lock_guard<std::mutex> lock(samplesMutex);
    if (ticksAgo < 0 || ticksAgo >= sampleCount) {
        return;
    }

    int index = (nextSampleIndex - 1 - ticksAgo + GRAPH_SAMPLE_COUNT) % GRAPH_SAMPLE_COUNT;
    sampleKills[index] = true;
}

void ClearSpeedPanelSamples() {
    std::lock_guard<std::mutex> lock(samplesMutex);
    sampleCount = 0;
}

static void DrawSpeed(ImDrawList* drawList, ImVec2 position, ImVec2 size, float speed, float scale) {
    char value[16];
    snprintf(value, sizeof(value), "%d", (int)(speed + 0.5f));
    const char* unit = " u/s";

    ImFont* font = ImGui::GetFont();
    float valueFontSize = ImGui::GetFontSize() * scale * 1.6f;
    float unitFontSize = ImGui::GetFontSize() * scale;
    ImVec2 valueSize = font->CalcTextSizeA(valueFontSize, FLT_MAX, 0.f, value);
    ImVec2 unitSize = font->CalcTextSizeA(unitFontSize, FLT_MAX, 0.f, unit);

    float valueLeft = position.x + (size.x - valueSize.x - unitSize.x) * 0.5f;
    float valueTop = position.y + (size.y - valueSize.y) * 0.5f;
    drawList->AddText(font, valueFontSize, ImVec2(valueLeft, valueTop), textColor, value);
    drawList->AddText(font, unitFontSize, ImVec2(valueLeft + valueSize.x, valueTop + valueSize.y - unitSize.y),
                      mutedTextColor, unit);
}

static float GetGraphY(float speed, float top, float height) {
    return top + height * (1.f - ClampToRange(speed / GRAPH_MAX_SPEED, 0.f, 1.f));
}

static void DrawAccurateSpeedLine(ImDrawList* drawList, ImVec2 position, ImVec2 size, float accurateSpeed,
                                  float scale) {
    float y = GetGraphY(accurateSpeed, position.y, size.y);
    float right = position.x + size.x;
    float dashLength = 4.f * scale;
    for (float x = position.x; x < right; x += dashLength * 2) {
        float dashEnd = x + dashLength < right ? x + dashLength : right;
        drawList->AddLine(ImVec2(x, y), ImVec2(dashEnd, y), mutedTextColor, 1.5f * scale);
    }

    char label[32];
    snprintf(label, sizeof(label), "ACCURATE %d", (int)(accurateSpeed + 0.5f));
    ImFont* font = ImGui::GetFont();
    float fontSize = ImGui::GetFontSize() * scale * 0.75f;
    ImVec2 labelSize = font->CalcTextSizeA(fontSize, FLT_MAX, 0.f, label);
    drawList->AddText(font, fontSize, ImVec2(position.x, y - labelSize.y - scale), mutedTextColor, label);
}

// Each stroke is drawn twice, a wider dark one under the white one, so that the cross stands out from the line.
static void DrawKillMark(ImDrawList* drawList, ImVec2 center, float scale) {
    float halfSize = 4.f * scale;
    ImVec2 topLeft = ImVec2(center.x - halfSize, center.y - halfSize);
    ImVec2 bottomRight = ImVec2(center.x + halfSize, center.y + halfSize);
    ImVec2 topRight = ImVec2(center.x + halfSize, center.y - halfSize);
    ImVec2 bottomLeft = ImVec2(center.x - halfSize, center.y + halfSize);
    drawList->AddLine(topLeft, bottomRight, killMarkEdgeColor, 4.5f * scale);
    drawList->AddLine(topRight, bottomLeft, killMarkEdgeColor, 4.5f * scale);
    drawList->AddLine(topLeft, bottomRight, textColor, 2.f * scale);
    drawList->AddLine(topRight, bottomLeft, textColor, 2.f * scale);
}

static void DrawGraph(ImDrawList* drawList, ImVec2 position, ImVec2 size, float accurateSpeed, float scale) {
    ImVec2 end = ImVec2(position.x + size.x, position.y + size.y);
    float rounding = 4.f * scale;
    drawList->AddRectFilled(position, end, graphBackgroundColor, rounding);
    drawList->AddRect(position, end, graphBorderColor, rounding, 0, 2.f * scale);

    // Keeps the line off the border when the player stands still or runs at full speed.
    float inset = 6.f * scale;
    ImVec2 plotPosition = ImVec2(position.x + inset, position.y + inset);
    ImVec2 plotSize = ImVec2(size.x - inset * 2, size.y - inset * 2);

    if (accurateSpeed > 0.f) {
        DrawAccurateSpeedLine(drawList, plotPosition, plotSize, accurateSpeed, scale);
    }

    ImVec2 points[GRAPH_SAMPLE_COUNT];
    int pointCount = 0;
    ImVec2 killPoints[GRAPH_SAMPLE_COUNT];
    int killPointCount = 0;
    {
        std::lock_guard<std::mutex> lock(samplesMutex);
        pointCount = sampleCount;
        int oldestIndex = (nextSampleIndex - sampleCount + GRAPH_SAMPLE_COUNT) % GRAPH_SAMPLE_COUNT;
        // The latest sample is against the right edge, so the line grows to the left until the graph is full.
        float step = plotSize.x / (float)(GRAPH_SAMPLE_COUNT - 1);
        for (int i = 0; i < pointCount; i++) {
            int sampleIndex = (oldestIndex + i) % GRAPH_SAMPLE_COUNT;
            points[i] = ImVec2(plotPosition.x + plotSize.x - step * (float)(pointCount - 1 - i),
                               GetGraphY(samples[sampleIndex], plotPosition.y, plotSize.y));
            if (sampleKills[sampleIndex]) {
                killPoints[killPointCount] = points[i];
                killPointCount++;
            }
        }
    }

    if (pointCount >= 2) {
        drawList->AddPolyline(points, pointCount, speedLineColor, ImDrawFlags_None, 2.f * scale);
    }

    for (int i = 0; i < killPointCount; i++) {
        DrawKillMark(drawList, killPoints[i], scale);
    }
}

static ImVec2 BottomCenterFraction(ImVec2 position, ImVec2 size, ImVec2 displaySize) {
    return ImVec2((position.x + size.x * 0.5f) / displaySize.x, (position.y + size.y) / displaySize.y);
}

void DrawSpeedPanel(const SpeedPanelState& state, float backgroundOpacity, float userScale) {
    ImVec2 displaySize = ImGui::GetIO().DisplaySize;
    if (displaySize.x <= 0.f || displaySize.y <= 0.f) {
        return;
    }

    // The sizes below are those at 1080p, so they follow the resolution, times the factor the user set.
    float scale = displaySize.y / 1080.f * userScale;
    float padding = 12.f * scale;
    float spacing = 6.f * scale;
    float speedHeight = 34.f * scale;
    ImVec2 graphSize = ImVec2(300.f * scale, 74.f * scale);
    // Without the graph the panel is as wide as the fastest speed it can show, so it doesn't resize as the speed
    // changes.
    ImVec2 contentSize = state.isGraphVisible ? ImVec2(graphSize.x, speedHeight + spacing + graphSize.y)
                                              : ImVec2(100.f * scale, speedHeight);
    // ImGui keeps its windows on whole pixels.
    ImVec2 panelSize = ImVec2((float)(int)(contentSize.x + padding * 2), (float)(int)(contentSize.y + padding * 2));

    // ImGui only knows the top left corner of the window, so the panel is placed again when what its bottom center
    // depends on changes. A placement requested with MoveSpeedPanelTo takes precedence. The request is only cleared
    // once the panel has been drawn there, so GetSpeedPanelPlacement never answers with the old place in between.
    bool isApplyingRequest = hasRequestedPlacement;
    ImVec2 appliedFraction = ImVec2(requestedFractionX, requestedFractionY);
    bool hasLayoutChanged = panelSize.x != lastPanelSize.x || panelSize.y != lastPanelSize.y ||
                            displaySize.x != lastDisplaySize.x || displaySize.y != lastDisplaySize.y;
    bool isPlacing = isApplyingRequest || hasLayoutChanged;
    if (isPlacing) {
        ImVec2 fraction = isApplyingRequest ? appliedFraction : ImVec2(placedFractionX, placedFractionY);
        ImVec2 position =
            ImVec2(fraction.x * displaySize.x - panelSize.x * 0.5f, fraction.y * displaySize.y - panelSize.y);
        position.x = ClampToRange(position.x, 0.f, displaySize.x - panelSize.x);
        position.y = ClampToRange(position.y, 0.f, displaySize.y - panelSize.y);
        ImGui::SetNextWindowPos(position, ImGuiCond_Always);
    }
    ImGui::SetNextWindowSize(panelSize, ImGuiCond_Always);

    ImGui::PushStyleVar(ImGuiStyleVar_WindowPadding, ImVec2(0.f, 0.f));
    ImGui::PushStyleVar(ImGuiStyleVar_WindowRounding, 8.f * scale);
    ImGui::PushStyleVar(ImGuiStyleVar_WindowBorderSize, 2.f * scale);
    ImGui::PushStyleVar(ImGuiStyleVar_WindowMinSize, ImVec2(1.f, 1.f));
    ImGui::PushStyleColor(ImGuiCol_WindowBg, ToBackgroundColor(overlayPanelBackgroundColor, backgroundOpacity));
    ImGui::PushStyleColor(ImGuiCol_Border, overlayBorderColor.ToVec4());

    // NoMove is left out so that ImGui moves the window when the user drags it.
    ImGuiWindowFlags flags = ImGuiWindowFlags_NoTitleBar | ImGuiWindowFlags_NoResize | ImGuiWindowFlags_NoScrollbar |
                             ImGuiWindowFlags_NoScrollWithMouse | ImGuiWindowFlags_NoCollapse |
                             ImGuiWindowFlags_NoSavedSettings | ImGuiWindowFlags_NoNav |
                             ImGuiWindowFlags_NoFocusOnAppearing;
    // When ImGui skips the window, nothing is recorded and the panel is placed again on the next frame.
    if (ImGui::Begin("csdm_speed", NULL, flags)) {
        ImVec2 panelPosition = ImGui::GetWindowPos();
        if (isApplyingRequest) {
            placedFractionX = appliedFraction.x;
            placedFractionY = appliedFraction.y;
            // A newer request may have come in the meantime. The flag then stays set, so that it is applied on the
            // next frame.
            if (requestedFractionX == appliedFraction.x && requestedFractionY == appliedFraction.y) {
                hasRequestedPlacement = false;
            }
        } else if (!isPlacing && (panelPosition.x != lastPanelPosition.x || panelPosition.y != lastPanelPosition.y)) {
            // The user dragged the panel. ImGui lets it go partly off screen, so the fractions are clamped.
            ImVec2 fraction = BottomCenterFraction(panelPosition, panelSize, displaySize);
            placedFractionX = ClampToRange(fraction.x, 0.f, 1.f);
            placedFractionY = ClampToRange(fraction.y, 0.f, 1.f);
        }
        lastDisplaySize = displaySize;
        lastPanelPosition = panelPosition;
        lastPanelSize = panelSize;

        ImDrawList* drawList = ImGui::GetWindowDrawList();
        ImVec2 contentPosition = ImVec2(panelPosition.x + padding, panelPosition.y + padding);
        DrawSpeed(drawList, contentPosition, ImVec2(contentSize.x, speedHeight), state.speed, scale);
        if (state.isGraphVisible) {
            DrawGraph(drawList, ImVec2(contentPosition.x, contentPosition.y + speedHeight + spacing), graphSize,
                      state.accurateSpeed, scale);
        }
    }
    ImGui::End();

    ImGui::PopStyleColor(2);
    ImGui::PopStyleVar(4);
}

void MoveSpeedPanelTo(float fractionX, float fractionY) {
    requestedFractionX = ClampToRange(fractionX, 0.f, 1.f);
    requestedFractionY = ClampToRange(fractionY, 0.f, 1.f);
    hasRequestedPlacement = true;
}

void GetSpeedPanelPlacement(float* fractionX, float* fractionY) {
    if (hasRequestedPlacement) {
        *fractionX = requestedFractionX;
        *fractionY = requestedFractionY;

        return;
    }

    *fractionX = placedFractionX;
    *fractionY = placedFractionY;
}
