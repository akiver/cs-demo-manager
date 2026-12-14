#include "vulkan_overlay.h"

#include <algorithm>
#include <atomic>
#include <cfloat>
#include <chrono>
#include <cstdio>
#include <cstring>
#include <deque>
#include <mutex>
#include <variant>
#include <vector>

#include "../ui/buttons_panel.h"
#include "../ui/overlay_font.h"
#include "../ui/overlay_toasts.h"
#include "../ui/playback_panel.h"
#include "../ui/speed_panel.h"
#include "../ui/voice_indicator_panel.h"
#include "imgui.h"
#include "imgui_impl_vulkan.h"
#include "log.h"

static char gameDirectory[1024] = {};
static std::atomic<bool> hasGameDirectory{false};

// State pushed by the plugin, read by the render thread at every frame.
static std::atomic<bool> isOverlayVisible{false};
static std::atomic<uint64_t> pressedButtons{0};
// The buttons panel's right middle point as fractions of the display size.
static std::atomic<float> panelFractionX{buttonsOverlayDefaultFractionX};
static std::atomic<float> panelFractionY{buttonsOverlayDefaultFractionY};

static std::atomic<bool> isPanelHighlighted{false};

// Where the panel was last drawn, in display (swapchain) pixels, published by the render thread so the plugin can
// hit-test mouse events. Unlike on Windows, the plugin can't compute this itself: only the layer knows the display
// size.
static std::atomic<bool> hasPanelRect{false};
static std::atomic<float> panelRectX{0.f};
static std::atomic<float> panelRectY{0.f};
static std::atomic<float> panelRectWidth{0.f};
static std::atomic<float> panelRectHeight{0.f};
static std::atomic<float> panelDisplayWidth{0.f};
static std::atomic<float> panelDisplayHeight{0.f};

// Playback panel state.
static std::atomic<bool> isPlaybackPanelVisible{false};
static std::atomic<float> backgroundOpacity{overlayDefaultBackgroundOpacity};
static std::atomic<float> overlayScale{overlayDefaultScale};
static std::atomic<bool> areTooltipsEnabled{true};
static std::atomic<int> playbackTick{0};
static std::atomic<int> playbackTotalTicks{0};
static std::atomic<bool> isPlaybackPaused{false};
static std::atomic<bool> isPlaybackInProgress{false};
static std::atomic<float> playbackSpeed{1.f};
static std::atomic<bool> isPlaybackXrayEnabled{true};
static std::atomic<bool> playbackButtonsOverlayVisible{false};
static std::atomic<bool> playbackSpeedOverlayVisible{false};
static std::atomic<bool> playbackSpeedGraphVisible{false};
static std::atomic<bool> playbackVoiceIndicatorVisible{false};
static std::atomic<bool> playbackMatchTimelineVisible{true};
static std::atomic<bool> playbackRoundTimelineVisible{true};
static std::atomic<bool> playbackRoundTimelineSpectatedOnly{false};
static std::atomic<bool> playbackFollowKillerEnabled{false};
static std::atomic<float> playbackAutoHideDelay{playbackPanelDefaultAutoHideDelay};
static std::atomic<int> playbackSkipSeconds{playbackDefaultSkipSeconds};
static std::atomic<uint64_t> playbackSpectatedSteamId{0};
static std::atomic<int> playbackSpectatedSlot{-1};
static std::atomic<uint64_t> playbackLockedSteamId{0};
static std::atomic<int> playbackLockedSlot{-1};
static std::atomic<int> playbackLoopStartTick{-1};
static std::atomic<int> playbackLoopEndTick{-1};
static std::atomic<int> playbackSequenceStartTick{-1};
static std::atomic<bool> playbackAppConnected{false};
static std::atomic<int> playbackRoundDurationSeconds{0};
static std::atomic<int> playbackBombTimerSeconds{0};
// Speed panel state.
static std::atomic<bool> isSpeedPanelVisible{false};
static std::atomic<bool> isSpeedGraphVisible{false};
static std::atomic<float> spectatedPlayerSpeed{0.f};
static std::atomic<float> spectatedPlayerAccurateSpeed{0.f};
// Voice indicator state. The player list doesn't fit in an atomic, so a mutex guards it.
static std::atomic<bool> isVoiceIndicatorVisible{false};
static std::mutex voiceIndicatorMutex;
static VoiceIndicatorState voiceIndicatorState;
// Timeline of the seek bar.
static std::mutex playbackTimelineMutex;
static PlaybackTimeline playbackTimeline = {};
// Voice menu of the playback panel, behind a mutex for the same reason as the voice indicator.
static std::mutex playbackVoiceMutex;
static uint32_t playbackVoiceMaskLow = 0;
static uint32_t playbackVoiceMaskHigh = 0;
static int playbackPlayerCount = 0;
static PlaybackPlayer playbackPlayers[playbackMaxPlayers];
// Camera menu of the playback panel.
static std::mutex playbackCamerasMutex;
static int playbackCameraCount = 0;
static PlaybackCamera playbackCameras[playbackMaxCameras];
static int playbackCurrentCameraIndex = -1;
// Receives the user's actions on the playback panel. Called from the render thread.
static std::atomic<PlaybackActionCallback> playbackActionCallback{NULL};

struct MouseMoveEvent {
    float x;
    float y;
};

struct MouseButtonEvent {
    OverlayMouseButton button;
    bool isDown;
};

struct KeyEvent {
    OverlayKey key;
    bool isDown;
};

struct CharacterEvent {
    unsigned int character;
};

struct FocusLostEvent {};

using InputEvent = std::variant<MouseMoveEvent, MouseButtonEvent, KeyEvent, CharacterEvent, FocusLostEvent>;

template <class... Handlers>
struct InputEventVisitor : Handlers... {
    using Handlers::operator()...;
};
template <class... Handlers>
InputEventVisitor(Handlers...) -> InputEventVisitor<Handlers...>;

// Input events arrive on the SDL thread, but ImGui must only be used from the render thread. They wait here until the
// next frame. The lock is only held to push or swap, so the SDL thread never waits for a frame to finish.
static std::mutex inputEventQueueMutex;
static std::vector<InputEvent> pendingInputEvents;
static std::atomic<bool> imguiWantsMouse{false};
static std::atomic<bool> imguiWantsTextInput{false};

static ImGuiMouseButton ToImGuiMouseButton(OverlayMouseButton button) {
    return button == OVERLAY_MOUSE_BUTTON_RIGHT ? ImGuiMouseButton_Right : ImGuiMouseButton_Left;
}

static ImGuiKey ToImGuiKey(OverlayKey key) {
    switch (key) {
        case OVERLAY_KEY_ENTER:
            return ImGuiKey_Enter;
        case OVERLAY_KEY_ESCAPE:
            return ImGuiKey_Escape;
        case OVERLAY_KEY_BACKSPACE:
            return ImGuiKey_Backspace;
        case OVERLAY_KEY_DELETE:
            return ImGuiKey_Delete;
        case OVERLAY_KEY_LEFT:
            return ImGuiKey_LeftArrow;
        case OVERLAY_KEY_RIGHT:
            return ImGuiKey_RightArrow;
        case OVERLAY_KEY_HOME:
            return ImGuiKey_Home;
        case OVERLAY_KEY_END:
            return ImGuiKey_End;
    }

    return ImGuiKey_None;
}

static void DrainInputEvents() {
    std::vector<InputEvent> events;
    {
        std::lock_guard<std::mutex> lock(inputEventQueueMutex);
        events.swap(pendingInputEvents);
    }

    ImGuiIO& io = ImGui::GetIO();
    const auto visitor = InputEventVisitor{
        [&io](const MouseMoveEvent& event) { io.AddMousePosEvent(event.x, event.y); },
        [&io](const MouseButtonEvent& event) {
            io.AddMouseButtonEvent(ToImGuiMouseButton(event.button), event.isDown);
        },
        [&io](const KeyEvent& event) { io.AddKeyEvent(ToImGuiKey(event.key), event.isDown); },
        [&io](const CharacterEvent& event) { io.AddInputCharacter(event.character); },
        // Releases the keys and buttons held when the game lost the focus, their release will never arrive.
        [&io](const FocusLostEvent&) { io.AddFocusEvent(false); },
    };
    for (const InputEvent& event : events) {
        std::visit(visitor, event);
    }
}

static void QueueInputEvent(const InputEvent& event) {
    std::lock_guard<std::mutex> lock(inputEventQueueMutex);
    pendingInputEvents.push_back(event);
}

// One per swapchain image. The game may have several frames in flight, so none of this can be shared between images.
struct FrameResources {
    VkImageView imageView;
    VkFramebuffer framebuffer;
    VkCommandBuffer commandBuffer;
    // Signalled once the previous frame using this image has drawn its panel, so the command buffer can be recorded
    // again.
    VkFence fence;
    // Signalled when the panel is drawn, waited on by the present.
    VkSemaphore renderFinishedSemaphore;
};

struct SwapchainResources {
    VkSwapchainKHR swapchain;
    VkFormat format;
    VkRenderPass renderPass;
    VkCommandPool commandPool;
    VkExtent2D extent;
    std::vector<FrameResources> frames;
};

// Guards everything below. Presents come from the render thread, swapchain and device destruction from the main thread.
static std::mutex overlayMutex;
static DeviceData* overlayDeviceData = NULL;
static SwapchainResources overlayResources = {};
static bool isImGuiContextCreated = false;
static bool isImGuiVulkanInitialized = false;
// A swapchain the resources couldn't be built for, remembered so it isn't attempted again at every frame.
static VkSwapchainKHR failedSwapchain = VK_NULL_HANDLE;

// The image the frames the game captures are converted into and the panels drawn on, see OverlayRecordCapture. Kept
// across captures, and across swapchains since it doesn't depend on them, and rebuilt when the frame size changes.
struct CaptureResources {
    DeviceData* deviceData;
    VkFormat format;
    VkExtent2D extent;
    VkImage image;
    VkDeviceMemory memory;
    VkImageView imageView;
    VkRenderPass renderPass;
    VkFramebuffer framebuffer;
};

// ImGui cycles through drawSlotCount vertex and index buffers, one per RenderDrawData, and rewrites or reallocates the
// next one right away. One entry per draw that may still read its buffers, oldest first, so the next draw reuses the
// buffers of the first.
struct DrawSlotUse {
    // The game's command buffer the panels were drawn in for a capture, VK_NULL_HANDLE for a present.
    VkCommandBuffer commandBuffer;
    // Present: the swapchain image drawn on, whose fence signals once the panels are drawn.
    uint32_t imageIndex;
    // Capture: signals once the game's submission of the command buffer is done, VK_NULL_HANDLE until it is submitted.
    VkFence fence;
    // Capture: the draw is done, or will never run because the game recorded the command buffer again unsubmitted.
    bool isDone;
};

static std::deque<DrawSlotUse> drawSlotUses;
static uint32_t drawSlotCount = 0;
static std::vector<VkFence> freeCaptureFences;
// Read without the lock by the hooks on the game's hot paths, which have nothing to do while it is 0.
static std::atomic<int> unsubmittedCaptureCount{0};

static CaptureResources captureResources = {};
// Whether captureResources couldn't be built for that size, remembered so it isn't attempted again at every frame.
static bool hasCaptureFailed = false;
static VkExtent2D failedCaptureExtent = {};
// The camera previews show the game only, so the plugin turns the panels off while it takes one.
static std::atomic<bool> arePanelsDrawnInCaptures{true};
static std::chrono::steady_clock::time_point previousFrameTime;
static bool hasPreviousFrameTime = false;

bool IsOverlayVisible() {
    return ((isOverlayVisible || isSpeedPanelVisible) && isPlaybackInProgress) || isPlaybackPanelVisible ||
           isVoiceIndicatorVisible;
}

// ImGui resolves its Vulkan functions through this, from the chain below the layer, so its own calls don't come back
// through the hooks installed here.
static PFN_vkVoidFunction LoadVulkanFunction(const char* name, void* userData) {
    DeviceData* data = (DeviceData*)userData;
    PFN_vkVoidFunction function = data->nextGetDeviceProcAddr(data->device, name);
    if (function == NULL) {
        function = data->nextGetInstanceProcAddr(data->instance, name);
    }

    return function;
}

static bool IsUnsubmittedCapture(const DrawSlotUse& use) {
    return use.commandBuffer != VK_NULL_HANDLE && use.fence == VK_NULL_HANDLE && !use.isDone;
}

// Callers must hold overlayMutex.
static bool WaitForDraw(DrawSlotUse& use) {
    DeviceData* data = overlayDeviceData;
    DeviceDispatch& dispatch = data->dispatch;
    if (use.commandBuffer == VK_NULL_HANDLE) {
        // A newer present on that image may have resubmitted the fence since, which signals after this draw anyway.
        VkFence fence = overlayResources.frames[use.imageIndex].fence;
        return dispatch.WaitForFences(data->device, 1, &fence, VK_TRUE, UINT64_MAX) == VK_SUCCESS;
    }

    if (use.isDone) {
        return true;
    }

    // Not submitted yet, there is nothing to wait on.
    if (use.fence == VK_NULL_HANDLE ||
        dispatch.WaitForFences(data->device, 1, &use.fence, VK_TRUE, UINT64_MAX) != VK_SUCCESS ||
        dispatch.ResetFences(data->device, 1, &use.fence) != VK_SUCCESS) {
        return false;
    }

    freeCaptureFences.push_back(use.fence);
    use.fence = VK_NULL_HANDLE;
    use.isDone = true;

    return true;
}

// Waits until the buffers the next RenderDrawData rewrites are no longer read. Returns false when that can't be known
// yet, in which case the panels must not be drawn. Callers must hold overlayMutex.
static bool ReserveDrawSlot() {
    if (drawSlotUses.size() < drawSlotCount) {
        return true;
    }

    if (!WaitForDraw(drawSlotUses.front())) {
        static bool isLogged = false;
        if (!isLogged) {
            isLogged = true;
            LayerLog("Overlay: the game hasn't submitted a frame it captures yet, the panels are skipped meanwhile");
        }
        return false;
    }

    drawSlotUses.pop_front();

    return true;
}

// The device must be idle: every fence submitted has signalled. Callers must hold overlayMutex.
static void ReleaseDrawSlots(DeviceData* data) {
    for (const DrawSlotUse& use : drawSlotUses) {
        if (use.fence != VK_NULL_HANDLE) {
            data->dispatch.DestroyFence(data->device, use.fence, NULL);
        }
    }
    for (VkFence fence : freeCaptureFences) {
        data->dispatch.DestroyFence(data->device, fence, NULL);
    }

    drawSlotUses.clear();
    freeCaptureFences.clear();
    drawSlotCount = 0;
    unsubmittedCaptureCount = 0;
}

static void DestroyResources() {
    DeviceData* data = overlayDeviceData;
    if (data == NULL) {
        return;
    }

    DeviceDispatch& dispatch = data->dispatch;
    dispatch.DeviceWaitIdle(data->device);
    ReleaseDrawSlots(data);

    if (isImGuiVulkanInitialized) {
        ImGui_ImplVulkan_Shutdown();
        isImGuiVulkanInitialized = false;
    }

    for (FrameResources& frame : overlayResources.frames) {
        if (frame.framebuffer != VK_NULL_HANDLE) {
            dispatch.DestroyFramebuffer(data->device, frame.framebuffer, NULL);
        }
        if (frame.imageView != VK_NULL_HANDLE) {
            dispatch.DestroyImageView(data->device, frame.imageView, NULL);
        }
        if (frame.fence != VK_NULL_HANDLE) {
            dispatch.DestroyFence(data->device, frame.fence, NULL);
        }
        if (frame.renderFinishedSemaphore != VK_NULL_HANDLE) {
            dispatch.DestroySemaphore(data->device, frame.renderFinishedSemaphore, NULL);
        }
    }

    if (overlayResources.commandPool != VK_NULL_HANDLE) {
        dispatch.DestroyCommandPool(data->device, overlayResources.commandPool, NULL);
    }
    if (overlayResources.renderPass != VK_NULL_HANDLE) {
        dispatch.DestroyRenderPass(data->device, overlayResources.renderPass, NULL);
    }

    overlayResources = SwapchainResources();
    overlayDeviceData = NULL;
    hasPreviousFrameTime = false;
}

static bool CreateRenderPass(DeviceData* data, VkFormat format) {
    VkAttachmentDescription attachment = {};
    attachment.format = format;
    attachment.samples = VK_SAMPLE_COUNT_1_BIT;
    attachment.loadOp = VK_ATTACHMENT_LOAD_OP_LOAD;
    attachment.storeOp = VK_ATTACHMENT_STORE_OP_STORE;
    attachment.stencilLoadOp = VK_ATTACHMENT_LOAD_OP_DONT_CARE;
    attachment.stencilStoreOp = VK_ATTACHMENT_STORE_OP_DONT_CARE;
    attachment.initialLayout = VK_IMAGE_LAYOUT_PRESENT_SRC_KHR;
    attachment.finalLayout = VK_IMAGE_LAYOUT_PRESENT_SRC_KHR;

    VkAttachmentReference colorAttachment = {};
    colorAttachment.attachment = 0;
    colorAttachment.layout = VK_IMAGE_LAYOUT_COLOR_ATTACHMENT_OPTIMAL;

    VkSubpassDescription subpass = {};
    subpass.pipelineBindPoint = VK_PIPELINE_BIND_POINT_GRAPHICS;
    subpass.colorAttachmentCount = 1;
    subpass.pColorAttachments = &colorAttachment;

    VkSubpassDependency dependency = {};
    dependency.srcSubpass = VK_SUBPASS_EXTERNAL;
    dependency.dstSubpass = 0;
    dependency.srcStageMask = VK_PIPELINE_STAGE_COLOR_ATTACHMENT_OUTPUT_BIT;
    dependency.dstStageMask = VK_PIPELINE_STAGE_COLOR_ATTACHMENT_OUTPUT_BIT;
    dependency.srcAccessMask = 0;
    dependency.dstAccessMask = VK_ACCESS_COLOR_ATTACHMENT_WRITE_BIT;

    VkRenderPassCreateInfo createInfo = {};
    createInfo.sType = VK_STRUCTURE_TYPE_RENDER_PASS_CREATE_INFO;
    createInfo.attachmentCount = 1;
    createInfo.pAttachments = &attachment;
    createInfo.subpassCount = 1;
    createInfo.pSubpasses = &subpass;
    createInfo.dependencyCount = 1;
    createInfo.pDependencies = &dependency;

    return data->dispatch.CreateRenderPass(data->device, &createInfo, NULL, &overlayResources.renderPass) == VK_SUCCESS;
}

static bool CreateFrames(DeviceData* data, VkSwapchainKHR swapchain, const SwapchainInfo& info,
                         uint32_t queueFamilyIndex) {
    DeviceDispatch& dispatch = data->dispatch;

    uint32_t imageCount = 0;
    if (dispatch.GetSwapchainImagesKHR(data->device, swapchain, &imageCount, NULL) != VK_SUCCESS || imageCount == 0) {
        return false;
    }

    std::vector<VkImage> images(imageCount);
    if (dispatch.GetSwapchainImagesKHR(data->device, swapchain, &imageCount, images.data()) != VK_SUCCESS) {
        return false;
    }

    VkCommandPoolCreateInfo poolCreateInfo = {};
    poolCreateInfo.sType = VK_STRUCTURE_TYPE_COMMAND_POOL_CREATE_INFO;
    poolCreateInfo.flags = VK_COMMAND_POOL_CREATE_RESET_COMMAND_BUFFER_BIT;
    poolCreateInfo.queueFamilyIndex = queueFamilyIndex;
    if (dispatch.CreateCommandPool(data->device, &poolCreateInfo, NULL, &overlayResources.commandPool) != VK_SUCCESS) {
        return false;
    }

    std::vector<VkCommandBuffer> commandBuffers(imageCount);
    VkCommandBufferAllocateInfo commandBufferAllocateInfo = {};
    commandBufferAllocateInfo.sType = VK_STRUCTURE_TYPE_COMMAND_BUFFER_ALLOCATE_INFO;
    commandBufferAllocateInfo.commandPool = overlayResources.commandPool;
    commandBufferAllocateInfo.level = VK_COMMAND_BUFFER_LEVEL_PRIMARY;
    commandBufferAllocateInfo.commandBufferCount = imageCount;
    if (dispatch.AllocateCommandBuffers(data->device, &commandBufferAllocateInfo, commandBuffers.data()) !=
        VK_SUCCESS) {
        return false;
    }

    overlayResources.frames.resize(imageCount);
    for (uint32_t i = 0; i < imageCount; i++) {
        FrameResources& frame = overlayResources.frames[i];
        frame = FrameResources();
        frame.commandBuffer = commandBuffers[i];

        VkImageViewCreateInfo imageViewCreateInfo = {};
        imageViewCreateInfo.sType = VK_STRUCTURE_TYPE_IMAGE_VIEW_CREATE_INFO;
        imageViewCreateInfo.image = images[i];
        imageViewCreateInfo.viewType = VK_IMAGE_VIEW_TYPE_2D;
        imageViewCreateInfo.format = info.format;
        imageViewCreateInfo.subresourceRange.aspectMask = VK_IMAGE_ASPECT_COLOR_BIT;
        imageViewCreateInfo.subresourceRange.levelCount = 1;
        imageViewCreateInfo.subresourceRange.layerCount = 1;
        if (dispatch.CreateImageView(data->device, &imageViewCreateInfo, NULL, &frame.imageView) != VK_SUCCESS) {
            return false;
        }

        VkFramebufferCreateInfo framebufferCreateInfo = {};
        framebufferCreateInfo.sType = VK_STRUCTURE_TYPE_FRAMEBUFFER_CREATE_INFO;
        framebufferCreateInfo.renderPass = overlayResources.renderPass;
        framebufferCreateInfo.attachmentCount = 1;
        framebufferCreateInfo.pAttachments = &frame.imageView;
        framebufferCreateInfo.width = info.extent.width;
        framebufferCreateInfo.height = info.extent.height;
        framebufferCreateInfo.layers = 1;
        if (dispatch.CreateFramebuffer(data->device, &framebufferCreateInfo, NULL, &frame.framebuffer) != VK_SUCCESS) {
            return false;
        }

        // Created signalled: the first frame using this image has nothing to wait for.
        VkFenceCreateInfo fenceCreateInfo = {};
        fenceCreateInfo.sType = VK_STRUCTURE_TYPE_FENCE_CREATE_INFO;
        fenceCreateInfo.flags = VK_FENCE_CREATE_SIGNALED_BIT;
        if (dispatch.CreateFence(data->device, &fenceCreateInfo, NULL, &frame.fence) != VK_SUCCESS) {
            return false;
        }

        VkSemaphoreCreateInfo semaphoreCreateInfo = {};
        semaphoreCreateInfo.sType = VK_STRUCTURE_TYPE_SEMAPHORE_CREATE_INFO;
        if (dispatch.CreateSemaphore(data->device, &semaphoreCreateInfo, NULL, &frame.renderFinishedSemaphore) !=
            VK_SUCCESS) {
            return false;
        }
    }

    return true;
}

static void InitializeImGui(DeviceData* data, VkQueue queue, uint32_t queueFamilyIndex, const SwapchainInfo& info,
                            uint32_t imageCount) {
    if (!isImGuiContextCreated) {
        ImGui::CreateContext();
        ImGuiIO& io = ImGui::GetIO();
        // The plugin feeds the mouse and there is no platform backend to change the cursor.
        io.ConfigFlags |= ImGuiConfigFlags_NoMouseCursorChange;
        // Don't write imgui.ini/imgui_log.txt in the working directory of the game.
        io.IniFilename = NULL;
        io.LogFilename = NULL;
        io.DisplaySize = ImVec2((float)info.extent.width, (float)info.extent.height);
        ImGui::StyleColorsDark();
        isImGuiContextCreated = true;
    }

    ImGui_ImplVulkan_LoadFunctions(data->apiVersion, &LoadVulkanFunction, data);

    ImGui_ImplVulkan_InitInfo initInfo = {};
    initInfo.ApiVersion = data->apiVersion;
    initInfo.Instance = data->instance;
    initInfo.PhysicalDevice = data->physicalDevice;
    initInfo.Device = data->device;
    initInfo.QueueFamily = queueFamilyIndex;
    initInfo.Queue = queue;
    // Lets the backend create its own descriptor pool for the font atlas.
    initInfo.DescriptorPoolSize = IMGUI_IMPL_VULKAN_MINIMUM_SAMPLED_IMAGE_POOL_SIZE;
    initInfo.MinImageCount = info.minImageCount < 2 ? 2 : info.minImageCount;
    // The vertex buffers ImGui cycles through, see DrawSlotUse. The captures can make two draws per frame, twice as
    // many keep the presents from waiting on them.
    initInfo.ImageCount = 2 * (imageCount < initInfo.MinImageCount ? initInfo.MinImageCount : imageCount);
    drawSlotCount = initInfo.ImageCount;
    initInfo.PipelineInfoMain.RenderPass = overlayResources.renderPass;
    initInfo.PipelineInfoMain.Subpass = 0;
    initInfo.PipelineInfoMain.MSAASamples = VK_SAMPLE_COUNT_1_BIT;

    isImGuiVulkanInitialized = ImGui_ImplVulkan_Init(&initInfo);
}

static bool CreateResources(DeviceData* data, VkQueue queue, VkSwapchainKHR swapchain, const SwapchainInfo& info) {
    uint32_t queueFamilyIndex = 0;
    if (!FindQueueFamily(data, queue, &queueFamilyIndex)) {
        LayerLog("Overlay: the queue the game presents with is unknown, nothing will be drawn");
        return false;
    }

    overlayDeviceData = data;
    overlayResources.swapchain = swapchain;
    overlayResources.format = info.format;
    overlayResources.extent = info.extent;

    if (!CreateRenderPass(data, info.format)) {
        LayerLog("Overlay: render pass creation failed");
        return false;
    }

    if (!CreateFrames(data, swapchain, info, queueFamilyIndex)) {
        LayerLog("Overlay: swapchain resources creation failed");
        return false;
    }

    InitializeImGui(data, queue, queueFamilyIndex, info, (uint32_t)overlayResources.frames.size());
    if (!isImGuiVulkanInitialized) {
        LayerLog("Overlay: the ImGui Vulkan backend failed to initialize");
        return false;
    }

    LayerLog("Overlay initialized, %ux%u, %u images", info.extent.width, info.extent.height,
             (unsigned int)overlayResources.frames.size());

    return true;
}

static float GetDeltaTime() {
    auto now = std::chrono::steady_clock::now();
    float deltaTime = 1.f / 60.f;
    if (hasPreviousFrameTime) {
        deltaTime = std::chrono::duration<float>(now - previousFrameTime).count();
    }

    previousFrameTime = now;
    hasPreviousFrameTime = true;

    // ImGui wants a strictly positive delta, and a huge one after a stall throws its timers off.
    if (deltaTime <= 0.f || deltaTime > 1.f) {
        deltaTime = 1.f / 60.f;
    }

    return deltaTime;
}

// The font comes from the files of the game, which only the plugin knows the path of, and it can be pushed after the
// ImGui context has been created. So it is loaded on the first frame that has it, before anything is drawn.
static void LoadFontOnce() {
    static bool isFontLoaded = false;
    if (isFontLoaded || !hasGameDirectory) {
        return;
    }

    isFontLoaded = true;
    if (!LoadOverlayFont(gameDirectory)) {
        LayerLog(
            "Overlay: the font of the game can't be read, names written in another script than Latin will be drawn as "
            "question marks");
    }
}

static void BuildFrame(const SwapchainInfo& info) {
    LoadFontOnce();

    ImGuiIO& io = ImGui::GetIO();
    io.DisplaySize = ImVec2((float)info.extent.width, (float)info.extent.height);
    io.DeltaTime = GetDeltaTime();

    DrainInputEvents();
    ImGui_ImplVulkan_NewFrame();
    ImGui::NewFrame();
    imguiWantsMouse = io.WantCaptureMouse;
    imguiWantsTextInput = io.WantTextInput;

    if (isOverlayVisible && isPlaybackInProgress) {
        ButtonsPanelState state = {};
        state.buttons = pressedButtons;
        state.fractionX = panelFractionX;
        state.fractionY = panelFractionY;
        state.isHighlighted = isPanelHighlighted;
        state.backgroundOpacity = backgroundOpacity;
        state.scale = overlayScale;
        ButtonsPanelLayout layout = DrawButtonsPanel(state, io.DisplaySize);

        panelRectX = layout.position.x;
        panelRectY = layout.position.y;
        panelRectWidth = layout.size.x;
        panelRectHeight = layout.size.y;
        panelDisplayWidth = io.DisplaySize.x;
        panelDisplayHeight = io.DisplaySize.y;
        hasPanelRect = true;
    } else {
        // Stops the plugin's input hook from hit-testing a hidden panel.
        panelRectWidth = 0.f;
    }

    if (isSpeedPanelVisible && isPlaybackInProgress) {
        SpeedPanelState state = {};
        state.speed = spectatedPlayerSpeed;
        state.isGraphVisible = isSpeedGraphVisible;
        state.accurateSpeed = spectatedPlayerAccurateSpeed;
        DrawSpeedPanel(state, backgroundOpacity, overlayScale);
    }

    if (isPlaybackPanelVisible) {
        PlaybackPanelState state = {};
        state.isPlaying = isPlaybackInProgress;
        state.tick = playbackTick;
        state.totalTicks = playbackTotalTicks;
        state.isPaused = isPlaybackPaused;
        state.speed = playbackSpeed;
        state.isXrayEnabled = isPlaybackXrayEnabled;
        state.isButtonsOverlayVisible = playbackButtonsOverlayVisible;
        state.isSpeedOverlayVisible = playbackSpeedOverlayVisible;
        state.isSpeedGraphVisible = playbackSpeedGraphVisible;
        state.isVoiceIndicatorVisible = playbackVoiceIndicatorVisible;
        state.isMatchTimelineVisible = playbackMatchTimelineVisible;
        state.isRoundTimelineVisible = playbackRoundTimelineVisible;
        state.isRoundTimelineSpectatedOnly = playbackRoundTimelineSpectatedOnly;
        state.isFollowKillerEnabled = playbackFollowKillerEnabled;
        state.backgroundOpacity = backgroundOpacity;
        state.scale = overlayScale;
        state.areTooltipsEnabled = areTooltipsEnabled;
        state.autoHideDelay = playbackAutoHideDelay;
        state.skipSeconds = playbackSkipSeconds;
        state.spectatedSteamId = playbackSpectatedSteamId;
        state.spectatedSlot = playbackSpectatedSlot;
        state.lockedSteamId = playbackLockedSteamId;
        state.lockedSlot = playbackLockedSlot;
        state.loopStartTick = playbackLoopStartTick;
        state.loopEndTick = playbackLoopEndTick;
        state.sequenceStartTick = playbackSequenceStartTick;
        state.isAppConnected = playbackAppConnected;
        state.roundDurationSeconds = playbackRoundDurationSeconds;
        state.bombTimerSeconds = playbackBombTimerSeconds;
        {
            std::lock_guard<std::mutex> lock(playbackVoiceMutex);
            state.voiceMaskLow = playbackVoiceMaskLow;
            state.voiceMaskHigh = playbackVoiceMaskHigh;
            state.playerCount = playbackPlayerCount;
            memcpy(state.players, playbackPlayers, sizeof(PlaybackPlayer) * playbackPlayerCount);
        }
        {
            std::lock_guard<std::mutex> lock(playbackCamerasMutex);
            state.cameraCount = playbackCameraCount;
            memcpy(state.cameras, playbackCameras, sizeof(PlaybackCamera) * playbackCameraCount);
            state.currentCameraIndex = playbackCurrentCameraIndex;
        }

        PlaybackPanelActions actions;
        {
            std::lock_guard<std::mutex> lock(playbackTimelineMutex);
            actions = DrawPlaybackPanel(state, playbackTimeline);
        }
        PlaybackActionCallback callback = playbackActionCallback;
        if (callback != NULL) {
            for (int i = 0; i < actions.count; i++) {
                callback(&actions.actions[i]);
            }
        }
    }

    if (isVoiceIndicatorVisible) {
        VoiceIndicatorState state;
        {
            std::lock_guard<std::mutex> lock(voiceIndicatorMutex);
            state = voiceIndicatorState;
        }
        DrawVoiceIndicatorPanel(state, backgroundOpacity, overlayScale);
    }

    ImVec2 playbackPanelPosition;
    ImVec2 playbackPanelSize;
    bool hasPlaybackPanel = GetPlaybackPanelRect(&playbackPanelPosition, &playbackPanelSize);
    DrawOverlayToasts(backgroundOpacity, overlayScale, hasPlaybackPanel, playbackPanelPosition, playbackPanelSize);
    ImGui::Render();
}

// Stops drawing over that swapchain until the game builds another one, which it does whenever the resolution or the
// display mode changes. Callers must hold overlayMutex.
static void GiveUpOnSwapchain(VkSwapchainKHR swapchain) {
    DestroyResources();
    failedSwapchain = swapchain;
    LayerLog("Overlay: drawing the panel failed, it won't be drawn again until the swapchain is built again");
}

bool OverlayRender(DeviceData* data, VkQueue queue, VkSwapchainKHR swapchain, const SwapchainInfo& info,
                   uint32_t imageIndex, uint32_t waitSemaphoreCount, const VkSemaphore* waitSemaphores,
                   VkSemaphore* renderFinishedSemaphore) {
    std::lock_guard<std::mutex> lock(overlayMutex);

    if (swapchain == failedSwapchain) {
        return false;
    }

    // The game presenting to another swapchain means the one the resources were built for is gone, or is about to be.
    if (overlayResources.swapchain != swapchain) {
        DestroyResources();
        if (!CreateResources(data, queue, swapchain, info)) {
            DestroyResources();
            failedSwapchain = swapchain;
            return false;
        }
    }

    if (imageIndex >= overlayResources.frames.size()) {
        return false;
    }

    if (!ReserveDrawSlot()) {
        return false;
    }

    DeviceDispatch& dispatch = data->dispatch;
    FrameResources& frame = overlayResources.frames[imageIndex];

    if (dispatch.WaitForFences(data->device, 1, &frame.fence, VK_TRUE, UINT64_MAX) != VK_SUCCESS ||
        dispatch.ResetFences(data->device, 1, &frame.fence) != VK_SUCCESS) {
        GiveUpOnSwapchain(swapchain);

        return false;
    }

    // From here on the frame's fence is unsignalled and only the submission below signals it again. Any failure must
    // give up on the swapchain instead of returning, or the next frame drawn with this image would wait forever.
    BuildFrame(info);

    VkCommandBufferBeginInfo beginInfo = {};
    beginInfo.sType = VK_STRUCTURE_TYPE_COMMAND_BUFFER_BEGIN_INFO;
    beginInfo.flags = VK_COMMAND_BUFFER_USAGE_ONE_TIME_SUBMIT_BIT;
    if (dispatch.ResetCommandBuffer(frame.commandBuffer, 0) != VK_SUCCESS ||
        dispatch.BeginCommandBuffer(frame.commandBuffer, &beginInfo) != VK_SUCCESS) {
        GiveUpOnSwapchain(swapchain);

        return false;
    }

    VkRenderPassBeginInfo renderPassBeginInfo = {};
    renderPassBeginInfo.sType = VK_STRUCTURE_TYPE_RENDER_PASS_BEGIN_INFO;
    renderPassBeginInfo.renderPass = overlayResources.renderPass;
    renderPassBeginInfo.framebuffer = frame.framebuffer;
    renderPassBeginInfo.renderArea.extent = overlayResources.extent;
    dispatch.CmdBeginRenderPass(frame.commandBuffer, &renderPassBeginInfo, VK_SUBPASS_CONTENTS_INLINE);
    ImGui_ImplVulkan_RenderDrawData(ImGui::GetDrawData(), frame.commandBuffer);
    dispatch.CmdEndRenderPass(frame.commandBuffer);

    if (dispatch.EndCommandBuffer(frame.commandBuffer) != VK_SUCCESS) {
        GiveUpOnSwapchain(swapchain);

        return false;
    }

    // Waiting on the semaphores the present was going to wait on draws the panel once the game's frame is rendered.
    std::vector<VkPipelineStageFlags> waitStages(waitSemaphoreCount, VK_PIPELINE_STAGE_COLOR_ATTACHMENT_OUTPUT_BIT);
    VkSubmitInfo submitInfo = {};
    submitInfo.sType = VK_STRUCTURE_TYPE_SUBMIT_INFO;
    submitInfo.waitSemaphoreCount = waitSemaphoreCount;
    submitInfo.pWaitSemaphores = waitSemaphores;
    submitInfo.pWaitDstStageMask = waitStages.data();
    submitInfo.commandBufferCount = 1;
    submitInfo.pCommandBuffers = &frame.commandBuffer;
    submitInfo.signalSemaphoreCount = 1;
    submitInfo.pSignalSemaphores = &frame.renderFinishedSemaphore;
    if (dispatch.QueueSubmit(queue, 1, &submitInfo, frame.fence) != VK_SUCCESS) {
        GiveUpOnSwapchain(swapchain);

        return false;
    }

    DrawSlotUse use = {};
    use.imageIndex = imageIndex;
    drawSlotUses.push_back(use);

    *renderFinishedSemaphore = frame.renderFinishedSemaphore;

    return true;
}

static void DestroyCaptureResources() {
    DeviceData* data = captureResources.deviceData;
    if (data == NULL) {
        return;
    }

    // Command buffers the game submitted may still copy from the image.
    DeviceDispatch& dispatch = data->dispatch;
    dispatch.DeviceWaitIdle(data->device);

    if (captureResources.framebuffer != VK_NULL_HANDLE) {
        dispatch.DestroyFramebuffer(data->device, captureResources.framebuffer, NULL);
    }
    if (captureResources.renderPass != VK_NULL_HANDLE) {
        dispatch.DestroyRenderPass(data->device, captureResources.renderPass, NULL);
    }
    if (captureResources.imageView != VK_NULL_HANDLE) {
        dispatch.DestroyImageView(data->device, captureResources.imageView, NULL);
    }
    if (captureResources.image != VK_NULL_HANDLE) {
        dispatch.DestroyImage(data->device, captureResources.image, NULL);
    }
    if (captureResources.memory != VK_NULL_HANDLE) {
        dispatch.FreeMemory(data->device, captureResources.memory, NULL);
    }

    captureResources = CaptureResources();
}

// The game writes the bytes of the frame as they are into its TGA and JPG files, which expect them in BGRA order.
// On Vulkan the frame is RGBA, so a blit to the BGRA format with the same encoding swaps red and blue.
static VkFormat GetCaptureFormat(VkFormat frameFormat) {
    return frameFormat == VK_FORMAT_R8G8B8A8_SRGB ? VK_FORMAT_B8G8R8A8_SRGB : VK_FORMAT_B8G8R8A8_UNORM;
}

static bool IsCaptureSupported(DeviceData* data, VkFormat frameFormat, VkFormat captureFormat) {
    if (data->dispatch.GetPhysicalDeviceFormatProperties == NULL ||
        data->dispatch.GetPhysicalDeviceMemoryProperties == NULL) {
        return false;
    }

    VkFormatProperties frameProperties = {};
    VkFormatProperties captureProperties = {};
    data->dispatch.GetPhysicalDeviceFormatProperties(data->physicalDevice, frameFormat, &frameProperties);
    data->dispatch.GetPhysicalDeviceFormatProperties(data->physicalDevice, captureFormat, &captureProperties);

    VkFormatFeatureFlags captureFeatures = VK_FORMAT_FEATURE_BLIT_DST_BIT | VK_FORMAT_FEATURE_COLOR_ATTACHMENT_BIT;

    return (frameProperties.optimalTilingFeatures & VK_FORMAT_FEATURE_BLIT_SRC_BIT) != 0 &&
           (captureProperties.optimalTilingFeatures & captureFeatures) == captureFeatures;
}

static bool FindMemoryType(DeviceData* data, uint32_t memoryTypeBits, uint32_t* memoryTypeIndex) {
    VkPhysicalDeviceMemoryProperties properties = {};
    data->dispatch.GetPhysicalDeviceMemoryProperties(data->physicalDevice, &properties);

    // Device local first, the image is only accessed by the GPU.
    for (int isDeviceLocalRequired = 1; isDeviceLocalRequired >= 0; isDeviceLocalRequired--) {
        for (uint32_t i = 0; i < properties.memoryTypeCount; i++) {
            bool isDeviceLocal = (properties.memoryTypes[i].propertyFlags & VK_MEMORY_PROPERTY_DEVICE_LOCAL_BIT) != 0;
            if ((memoryTypeBits & (1u << i)) != 0 && (isDeviceLocal || !isDeviceLocalRequired)) {
                *memoryTypeIndex = i;
                return true;
            }
        }
    }

    return false;
}

// Its layouts are the ones the capture is in around the panels: written by the blit before, read by the copy after.
// Only the format and sample count make it compatible with the render pass the ImGui pipeline was built for.
static bool CreateCaptureRenderPass(DeviceData* data, VkFormat format) {
    VkAttachmentDescription attachment = {};
    attachment.format = format;
    attachment.samples = VK_SAMPLE_COUNT_1_BIT;
    attachment.loadOp = VK_ATTACHMENT_LOAD_OP_LOAD;
    attachment.storeOp = VK_ATTACHMENT_STORE_OP_STORE;
    attachment.stencilLoadOp = VK_ATTACHMENT_LOAD_OP_DONT_CARE;
    attachment.stencilStoreOp = VK_ATTACHMENT_STORE_OP_DONT_CARE;
    attachment.initialLayout = VK_IMAGE_LAYOUT_TRANSFER_DST_OPTIMAL;
    attachment.finalLayout = VK_IMAGE_LAYOUT_TRANSFER_SRC_OPTIMAL;

    VkAttachmentReference colorAttachment = {};
    colorAttachment.attachment = 0;
    colorAttachment.layout = VK_IMAGE_LAYOUT_COLOR_ATTACHMENT_OPTIMAL;

    VkSubpassDescription subpass = {};
    subpass.pipelineBindPoint = VK_PIPELINE_BIND_POINT_GRAPHICS;
    subpass.colorAttachmentCount = 1;
    subpass.pColorAttachments = &colorAttachment;

    VkSubpassDependency dependencies[2] = {};
    // The panels are blended over what the blit wrote.
    dependencies[0].srcSubpass = VK_SUBPASS_EXTERNAL;
    dependencies[0].dstSubpass = 0;
    dependencies[0].srcStageMask = VK_PIPELINE_STAGE_TRANSFER_BIT;
    dependencies[0].dstStageMask = VK_PIPELINE_STAGE_COLOR_ATTACHMENT_OUTPUT_BIT;
    dependencies[0].srcAccessMask = VK_ACCESS_TRANSFER_WRITE_BIT;
    dependencies[0].dstAccessMask = VK_ACCESS_COLOR_ATTACHMENT_READ_BIT | VK_ACCESS_COLOR_ATTACHMENT_WRITE_BIT;
    // The copy to the game's buffer reads the panels.
    dependencies[1].srcSubpass = 0;
    dependencies[1].dstSubpass = VK_SUBPASS_EXTERNAL;
    dependencies[1].srcStageMask = VK_PIPELINE_STAGE_COLOR_ATTACHMENT_OUTPUT_BIT;
    dependencies[1].dstStageMask = VK_PIPELINE_STAGE_TRANSFER_BIT;
    dependencies[1].srcAccessMask = VK_ACCESS_COLOR_ATTACHMENT_WRITE_BIT;
    dependencies[1].dstAccessMask = VK_ACCESS_TRANSFER_READ_BIT;

    VkRenderPassCreateInfo createInfo = {};
    createInfo.sType = VK_STRUCTURE_TYPE_RENDER_PASS_CREATE_INFO;
    createInfo.attachmentCount = 1;
    createInfo.pAttachments = &attachment;
    createInfo.subpassCount = 1;
    createInfo.pSubpasses = &subpass;
    createInfo.dependencyCount = 2;
    createInfo.pDependencies = dependencies;

    return data->dispatch.CreateRenderPass(data->device, &createInfo, NULL, &captureResources.renderPass) == VK_SUCCESS;
}

static bool CreateCaptureResources(DeviceData* data, VkFormat format, VkExtent2D extent) {
    DeviceDispatch& dispatch = data->dispatch;
    captureResources.deviceData = data;
    captureResources.format = format;
    captureResources.extent = extent;

    VkImageCreateInfo imageCreateInfo = {};
    imageCreateInfo.sType = VK_STRUCTURE_TYPE_IMAGE_CREATE_INFO;
    imageCreateInfo.imageType = VK_IMAGE_TYPE_2D;
    imageCreateInfo.format = format;
    imageCreateInfo.extent = {extent.width, extent.height, 1};
    imageCreateInfo.mipLevels = 1;
    imageCreateInfo.arrayLayers = 1;
    imageCreateInfo.samples = VK_SAMPLE_COUNT_1_BIT;
    imageCreateInfo.tiling = VK_IMAGE_TILING_OPTIMAL;
    imageCreateInfo.usage =
        VK_IMAGE_USAGE_TRANSFER_SRC_BIT | VK_IMAGE_USAGE_TRANSFER_DST_BIT | VK_IMAGE_USAGE_COLOR_ATTACHMENT_BIT;
    imageCreateInfo.sharingMode = VK_SHARING_MODE_EXCLUSIVE;
    imageCreateInfo.initialLayout = VK_IMAGE_LAYOUT_UNDEFINED;
    if (dispatch.CreateImage(data->device, &imageCreateInfo, NULL, &captureResources.image) != VK_SUCCESS) {
        return false;
    }

    VkMemoryRequirements requirements = {};
    dispatch.GetImageMemoryRequirements(data->device, captureResources.image, &requirements);
    VkMemoryAllocateInfo allocateInfo = {};
    allocateInfo.sType = VK_STRUCTURE_TYPE_MEMORY_ALLOCATE_INFO;
    allocateInfo.allocationSize = requirements.size;
    if (!FindMemoryType(data, requirements.memoryTypeBits, &allocateInfo.memoryTypeIndex) ||
        dispatch.AllocateMemory(data->device, &allocateInfo, NULL, &captureResources.memory) != VK_SUCCESS ||
        dispatch.BindImageMemory(data->device, captureResources.image, captureResources.memory, 0) != VK_SUCCESS) {
        return false;
    }

    VkImageViewCreateInfo imageViewCreateInfo = {};
    imageViewCreateInfo.sType = VK_STRUCTURE_TYPE_IMAGE_VIEW_CREATE_INFO;
    imageViewCreateInfo.image = captureResources.image;
    imageViewCreateInfo.viewType = VK_IMAGE_VIEW_TYPE_2D;
    imageViewCreateInfo.format = format;
    imageViewCreateInfo.subresourceRange.aspectMask = VK_IMAGE_ASPECT_COLOR_BIT;
    imageViewCreateInfo.subresourceRange.levelCount = 1;
    imageViewCreateInfo.subresourceRange.layerCount = 1;
    if (dispatch.CreateImageView(data->device, &imageViewCreateInfo, NULL, &captureResources.imageView) != VK_SUCCESS ||
        !CreateCaptureRenderPass(data, format)) {
        return false;
    }

    VkFramebufferCreateInfo framebufferCreateInfo = {};
    framebufferCreateInfo.sType = VK_STRUCTURE_TYPE_FRAMEBUFFER_CREATE_INFO;
    framebufferCreateInfo.renderPass = captureResources.renderPass;
    framebufferCreateInfo.attachmentCount = 1;
    framebufferCreateInfo.pAttachments = &captureResources.imageView;
    framebufferCreateInfo.width = extent.width;
    framebufferCreateInfo.height = extent.height;
    framebufferCreateInfo.layers = 1;

    return dispatch.CreateFramebuffer(data->device, &framebufferCreateInfo, NULL, &captureResources.framebuffer) ==
           VK_SUCCESS;
}

// Callers must hold overlayMutex.
static bool PrepareCaptureResources(DeviceData* data, VkFormat frameFormat, VkExtent2D extent) {
    VkFormat format = GetCaptureFormat(frameFormat);
    if (captureResources.deviceData == data && captureResources.format == format &&
        captureResources.extent.width == extent.width && captureResources.extent.height == extent.height) {
        return true;
    }

    if (hasCaptureFailed && failedCaptureExtent.width == extent.width && failedCaptureExtent.height == extent.height) {
        return false;
    }

    DestroyCaptureResources();
    if (IsCaptureSupported(data, frameFormat, format) && CreateCaptureResources(data, format, extent)) {
        hasCaptureFailed = false;
        LayerLog("Overlay: the frames the game captures are converted and drawn on, %ux%u", extent.width,
                 extent.height);
        return true;
    }

    DestroyCaptureResources();
    hasCaptureFailed = true;
    failedCaptureExtent = extent;
    LayerLog(
        "Overlay: the frames the game captures can't be converted, the movies will have red and blue swapped and "
        "no panels");

    return false;
}

// Whether the panels of the last frame built can be drawn on the capture. The ImGui pipeline was built for the render
// pass of the swapchain, so the capture must have its format.
static bool CanDrawPanelsOnCapture(DeviceData* data) {
    if (!arePanelsDrawnInCaptures || !IsOverlayVisible() || !isImGuiVulkanInitialized || overlayDeviceData != data ||
        overlayResources.format != captureResources.format) {
        return false;
    }

    ImDrawData* drawData = ImGui::GetDrawData();

    return drawData != NULL && drawData->Valid && (int)drawData->DisplaySize.x == (int)captureResources.extent.width &&
           (int)drawData->DisplaySize.y == (int)captureResources.extent.height;
}

static void RecordImageBarrier(DeviceData* data, VkCommandBuffer commandBuffer, VkImageLayout oldLayout,
                               VkImageLayout newLayout, VkAccessFlags srcAccessMask, VkAccessFlags dstAccessMask) {
    VkImageMemoryBarrier barrier = {};
    barrier.sType = VK_STRUCTURE_TYPE_IMAGE_MEMORY_BARRIER;
    barrier.srcAccessMask = srcAccessMask;
    barrier.dstAccessMask = dstAccessMask;
    barrier.oldLayout = oldLayout;
    barrier.newLayout = newLayout;
    barrier.srcQueueFamilyIndex = VK_QUEUE_FAMILY_IGNORED;
    barrier.dstQueueFamilyIndex = VK_QUEUE_FAMILY_IGNORED;
    barrier.image = captureResources.image;
    barrier.subresourceRange.aspectMask = VK_IMAGE_ASPECT_COLOR_BIT;
    barrier.subresourceRange.levelCount = 1;
    barrier.subresourceRange.layerCount = 1;
    data->dispatch.CmdPipelineBarrier(commandBuffer, VK_PIPELINE_STAGE_TRANSFER_BIT, VK_PIPELINE_STAGE_TRANSFER_BIT, 0,
                                      0, NULL, 0, NULL, 1, &barrier);
}

// The game records the copy as the last command of its command buffer, so the state ImGui binds is never used after.
bool OverlayRecordCapture(DeviceData* data, VkCommandBuffer commandBuffer, VkImage image,
                          const CaptureCandidate& candidate, VkImageLayout layout, VkBuffer buffer,
                          const VkBufferImageCopy& region) {
    std::lock_guard<std::mutex> lock(overlayMutex);

    if (!PrepareCaptureResources(data, candidate.format, candidate.extent)) {
        return false;
    }

    DeviceDispatch& dispatch = data->dispatch;

    // The previous capture's copy may still read the image. Its content is overwritten, so it isn't kept.
    RecordImageBarrier(data, commandBuffer, VK_IMAGE_LAYOUT_UNDEFINED, VK_IMAGE_LAYOUT_TRANSFER_DST_OPTIMAL, 0,
                       VK_ACCESS_TRANSFER_WRITE_BIT);

    // The game already made the frame readable by a transfer in `layout` for its own copy.
    VkImageBlit blit = {};
    blit.srcSubresource.aspectMask = VK_IMAGE_ASPECT_COLOR_BIT;
    blit.srcSubresource.layerCount = 1;
    blit.srcOffsets[1] = {(int32_t)candidate.extent.width, (int32_t)candidate.extent.height, 1};
    blit.dstSubresource = blit.srcSubresource;
    blit.dstOffsets[1] = blit.srcOffsets[1];
    dispatch.CmdBlitImage(commandBuffer, image, layout, captureResources.image, VK_IMAGE_LAYOUT_TRANSFER_DST_OPTIMAL, 1,
                          &blit, VK_FILTER_NEAREST);

    if (CanDrawPanelsOnCapture(data) && ReserveDrawSlot()) {
        // The render pass moves the image to the layout of the copy, see CreateCaptureRenderPass.
        VkRenderPassBeginInfo renderPassBeginInfo = {};
        renderPassBeginInfo.sType = VK_STRUCTURE_TYPE_RENDER_PASS_BEGIN_INFO;
        renderPassBeginInfo.renderPass = captureResources.renderPass;
        renderPassBeginInfo.framebuffer = captureResources.framebuffer;
        renderPassBeginInfo.renderArea.extent = captureResources.extent;
        dispatch.CmdBeginRenderPass(commandBuffer, &renderPassBeginInfo, VK_SUBPASS_CONTENTS_INLINE);
        ImGui_ImplVulkan_RenderDrawData(ImGui::GetDrawData(), commandBuffer);
        dispatch.CmdEndRenderPass(commandBuffer);

        // Tracked until the game submits the command buffer, see OverlayTrackSubmit.
        DrawSlotUse use = {};
        use.commandBuffer = commandBuffer;
        drawSlotUses.push_back(use);
        unsubmittedCaptureCount++;
    } else {
        RecordImageBarrier(data, commandBuffer, VK_IMAGE_LAYOUT_TRANSFER_DST_OPTIMAL,
                           VK_IMAGE_LAYOUT_TRANSFER_SRC_OPTIMAL, VK_ACCESS_TRANSFER_WRITE_BIT,
                           VK_ACCESS_TRANSFER_READ_BIT);
    }

    // Both formats have 4 bytes per pixel, so the region lays the bytes out in the buffer as the game expects.
    dispatch.CmdCopyImageToBuffer(commandBuffer, captureResources.image, VK_IMAGE_LAYOUT_TRANSFER_SRC_OPTIMAL, buffer,
                                  1, &region);

    return true;
}

void OverlayReleaseSwapchain(DeviceData* data, VkSwapchainKHR swapchain) {
    std::lock_guard<std::mutex> lock(overlayMutex);

    if (failedSwapchain == swapchain) {
        failedSwapchain = VK_NULL_HANDLE;
    }

    if (overlayDeviceData == data && overlayResources.swapchain == swapchain) {
        DestroyResources();
    }
}

void OverlayReleaseDevice(DeviceData* data) {
    std::lock_guard<std::mutex> lock(overlayMutex);

    if (overlayDeviceData == data) {
        DestroyResources();
        failedSwapchain = VK_NULL_HANDLE;
    }

    if (captureResources.deviceData == data) {
        DestroyCaptureResources();
        hasCaptureFailed = false;
    }
}

static bool IsSubmitted(VkCommandBuffer commandBuffer, uint32_t submitCount, const VkSubmitInfo* submits) {
    for (uint32_t i = 0; i < submitCount; i++) {
        const VkCommandBuffer* begin = submits[i].pCommandBuffers;
        const VkCommandBuffer* end = begin + submits[i].commandBufferCount;
        if (std::find(begin, end, commandBuffer) != end) {
            return true;
        }
    }

    return false;
}

void OverlayTrackSubmit(DeviceData* data, VkQueue queue, uint32_t submitCount, const VkSubmitInfo* submits) {
    if (unsubmittedCaptureCount == 0) {
        return;
    }

    std::lock_guard<std::mutex> lock(overlayMutex);
    if (overlayDeviceData != data) {
        return;
    }

    DeviceDispatch& dispatch = data->dispatch;
    for (DrawSlotUse& use : drawSlotUses) {
        if (!IsUnsubmittedCapture(use) || !IsSubmitted(use.commandBuffer, submitCount, submits)) {
            continue;
        }

        VkFence fence = VK_NULL_HANDLE;
        if (!freeCaptureFences.empty()) {
            fence = freeCaptureFences.back();
            freeCaptureFences.pop_back();
        } else {
            VkFenceCreateInfo createInfo = {};
            createInfo.sType = VK_STRUCTURE_TYPE_FENCE_CREATE_INFO;
            if (dispatch.CreateFence(data->device, &createInfo, NULL, &fence) != VK_SUCCESS) {
                // Left to OverlayTrackBeginCommandBuffer.
                continue;
            }
        }

        // An empty submission signals its fence once everything submitted to the queue before it is done. The game
        // holds the queue for the duration of its own submission.
        if (dispatch.QueueSubmit(queue, 0, NULL, fence) != VK_SUCCESS) {
            freeCaptureFences.push_back(fence);
            continue;
        }

        use.fence = fence;
        unsubmittedCaptureCount--;
    }
}

void OverlayTrackExecuteCommands(DeviceData* data, VkCommandBuffer commandBuffer, uint32_t secondaryCount,
                                 const VkCommandBuffer* secondaries) {
    if (unsubmittedCaptureCount == 0) {
        return;
    }

    std::lock_guard<std::mutex> lock(overlayMutex);
    if (overlayDeviceData != data) {
        return;
    }

    const VkCommandBuffer* end = secondaries + secondaryCount;
    for (DrawSlotUse& use : drawSlotUses) {
        if (IsUnsubmittedCapture(use) && std::find(secondaries, end, use.commandBuffer) != end) {
            use.commandBuffer = commandBuffer;
        }
    }
}

void OverlayTrackBeginCommandBuffer(DeviceData* data, VkCommandBuffer commandBuffer) {
    if (unsubmittedCaptureCount == 0) {
        return;
    }

    std::lock_guard<std::mutex> lock(overlayMutex);
    if (overlayDeviceData != data) {
        return;
    }

    // A command buffer can't be recorded again while it is pending, so a capture in it that was never seen submitted
    // was either discarded or submitted another way and is done.
    for (DrawSlotUse& use : drawSlotUses) {
        if (IsUnsubmittedCapture(use) && use.commandBuffer == commandBuffer) {
            use.isDone = true;
            unsubmittedCaptureCount--;
        }
    }
}

extern "C" {

// Called by the plugin to push state into the layer. The render thread reads what they write.

CSDM_LAYER_EXPORT void CsdmOverlaySetGameDirectory(const char* directory) {
    if (directory == NULL || hasGameDirectory) {
        return;
    }

    snprintf(gameDirectory, sizeof(gameDirectory), "%s", directory);
    hasGameDirectory = true;
}

CSDM_LAYER_EXPORT void CsdmOverlaySetVisible(int isVisible) { isOverlayVisible = isVisible != 0; }

// Whether the panels are drawn on the frames the game captures (startmovie). The frames are converted either way.
CSDM_LAYER_EXPORT void CsdmOverlaySetDrawnInCaptures(int isDrawn) { arePanelsDrawnInCaptures = isDrawn != 0; }

CSDM_LAYER_EXPORT void CsdmOverlaySetPressedButtons(uint64_t buttons) { pressedButtons = buttons; }

CSDM_LAYER_EXPORT void CsdmOverlaySetPosition(float fractionX, float fractionY) {
    panelFractionX = fractionX;
    panelFractionY = fractionY;
}

CSDM_LAYER_EXPORT void CsdmOverlaySetHighlighted(int isHighlighted) { isPanelHighlighted = isHighlighted != 0; }

// Gives the plugin the buttons panel rectangle and the display size it was computed against, in display pixels.
// Returns 0 until the panel has been drawn once.
CSDM_LAYER_EXPORT int CsdmOverlayGetPanelRect(float* x, float* y, float* width, float* height, float* displayWidth,
                                              float* displayHeight) {
    if (!hasPanelRect) {
        return 0;
    }

    *x = panelRectX;
    *y = panelRectY;
    *width = panelRectWidth;
    *height = panelRectHeight;
    *displayWidth = panelDisplayWidth;
    *displayHeight = panelDisplayHeight;

    return 1;
}

CSDM_LAYER_EXPORT void CsdmOverlaySetPlaybackVisible(int isVisible) { isPlaybackPanelVisible = isVisible != 0; }

// ImGui owns the playback panel position since the user drags it with ImGui, so these two go to the panel directly.
CSDM_LAYER_EXPORT void CsdmOverlaySetPlaybackPosition(float fractionX, float fractionY) {
    MovePlaybackPanelTo(fractionX, fractionY);
}

// Gives the plugin the panel's bottom center as a fraction of the display size.
CSDM_LAYER_EXPORT int CsdmOverlayGetPlaybackPosition(float* fractionX, float* fractionY) {
    if (fractionX == NULL || fractionY == NULL) {
        return 0;
    }

    GetPlaybackPanelPlacement(fractionX, fractionY);

    return 1;
}

CSDM_LAYER_EXPORT void CsdmOverlaySetSpeedPanel(int isVisible, int isGraphVisible, float speed, float accurateSpeed) {
    isSpeedPanelVisible = isVisible != 0;
    isSpeedGraphVisible = isGraphVisible != 0;
    spectatedPlayerSpeed = speed;
    spectatedPlayerAccurateSpeed = accurateSpeed;
}

CSDM_LAYER_EXPORT void CsdmOverlayAddSpeedSamples(float speed, int count) { AddSpeedPanelSamples(speed, count); }

CSDM_LAYER_EXPORT void CsdmOverlayMarkSpeedSampleKill(int ticksAgo) { MarkSpeedPanelSampleKill(ticksAgo); }

CSDM_LAYER_EXPORT void CsdmOverlayClearSpeedSamples() { ClearSpeedPanelSamples(); }

// ImGui owns the speed panel position since the user drags it with ImGui, so these two go to the panel directly.
CSDM_LAYER_EXPORT void CsdmOverlaySetSpeedPanelPosition(float fractionX, float fractionY) {
    MoveSpeedPanelTo(fractionX, fractionY);
}

// Gives the plugin the panel's bottom center as a fraction of the display size.
CSDM_LAYER_EXPORT int CsdmOverlayGetSpeedPanelPosition(float* fractionX, float* fractionY) {
    if (fractionX == NULL || fractionY == NULL) {
        return 0;
    }

    GetSpeedPanelPlacement(fractionX, fractionY);

    return 1;
}

CSDM_LAYER_EXPORT void CsdmOverlaySetVoiceIndicatorPosition(float fractionX, float fractionY) {
    MoveVoiceIndicatorPanelTo(fractionX, fractionY);
}

CSDM_LAYER_EXPORT int CsdmOverlayGetVoiceIndicatorPosition(float* fractionX, float* fractionY) {
    if (fractionX == NULL || fractionY == NULL) {
        return 0;
    }

    GetVoiceIndicatorPanelPlacement(fractionX, fractionY);

    return 1;
}

CSDM_LAYER_EXPORT void CsdmOverlaySetPlaybackState(const OverlayPlaybackState* state) {
    if (state == NULL) {
        return;
    }

    isPlaybackInProgress = state->isPlaying;
    playbackTick = state->tick;
    playbackTotalTicks = state->totalTicks;
    isPlaybackPaused = state->isPaused;
    playbackSpeed = state->speed;
    isPlaybackXrayEnabled = state->isXrayEnabled;
    playbackButtonsOverlayVisible = state->isButtonsOverlayVisible;
    playbackSpeedOverlayVisible = state->isSpeedOverlayVisible;
    playbackSpeedGraphVisible = state->isSpeedGraphVisible;
    playbackVoiceIndicatorVisible = state->isVoiceIndicatorVisible;
    playbackMatchTimelineVisible = state->isMatchTimelineVisible;
    playbackRoundTimelineVisible = state->isRoundTimelineVisible;
    playbackRoundTimelineSpectatedOnly = state->isRoundTimelineSpectatedOnly;
    playbackFollowKillerEnabled = state->isFollowKillerEnabled;
    playbackAutoHideDelay = state->autoHideDelay;
    playbackSkipSeconds = state->skipSeconds;
    playbackSpectatedSteamId = state->spectatedSteamId;
    playbackSpectatedSlot = state->spectatedSlot;
    playbackLockedSteamId = state->lockedSteamId;
    playbackLockedSlot = state->lockedSlot;
    playbackLoopStartTick = state->loopStartTick;
    playbackLoopEndTick = state->loopEndTick;
    playbackSequenceStartTick = state->sequenceStartTick;
    playbackAppConnected = state->isAppConnected;
    playbackRoundDurationSeconds = state->roundDurationSeconds;
    playbackBombTimerSeconds = state->bombTimerSeconds;
}

CSDM_LAYER_EXPORT void CsdmOverlaySetVoiceIndicator(int isVisible, int playerCount,
                                                    const VoiceIndicatorPlayer* players) {
    if (playerCount < 0 || players == NULL) {
        playerCount = 0;
    } else if (playerCount > voiceIndicatorMaxPlayers) {
        playerCount = voiceIndicatorMaxPlayers;
    }

    {
        std::lock_guard<std::mutex> lock(voiceIndicatorMutex);
        voiceIndicatorState.playerCount = playerCount;
        if (playerCount > 0) {
            memcpy(voiceIndicatorState.players, players, sizeof(VoiceIndicatorPlayer) * playerCount);
        }
    }
    isVoiceIndicatorVisible = isVisible != 0 && playerCount > 0;
}

CSDM_LAYER_EXPORT void CsdmOverlayShowToast(const char* text) { QueueOverlayToast(text); }

// Also called from the render thread, when a checkbox of the voice menu is clicked.
CSDM_LAYER_EXPORT void CsdmOverlaySetPlaybackVoice(uint32_t maskLow, uint32_t maskHigh, int playerCount,
                                                   const PlaybackPlayer* players) {
    if (playerCount < 0 || players == NULL) {
        playerCount = 0;
    } else if (playerCount > playbackMaxPlayers) {
        playerCount = playbackMaxPlayers;
    }

    std::lock_guard<std::mutex> lock(playbackVoiceMutex);
    playbackVoiceMaskLow = maskLow;
    playbackVoiceMaskHigh = maskHigh;
    playbackPlayerCount = playerCount;
    if (playerCount > 0) {
        memcpy(playbackPlayers, players, sizeof(PlaybackPlayer) * playerCount);
    }
}

// Sets the receiver of the user's actions on the playback panel, NULL to stop. It runs on the render thread while the
// frame is built.
CSDM_LAYER_EXPORT void CsdmOverlaySetPlaybackActionCallback(PlaybackActionCallback callback) {
    playbackActionCallback = callback;
}

CSDM_LAYER_EXPORT void CsdmOverlaySetPlaybackTimeline(const OverlayPlaybackTimeline* timeline) {
    std::lock_guard<std::mutex> lock(playbackTimelineMutex);
    playbackTimeline = PlaybackTimeline{};
    if (timeline == NULL) {
        return;
    }

    playbackTimeline.roundDurationSeconds = timeline->roundDurationSeconds;
    if (timeline->roundCount > 0 && timeline->rounds != NULL) {
        playbackTimeline.rounds.assign(timeline->rounds, timeline->rounds + timeline->roundCount);
    }
    if (timeline->killCount > 0 && timeline->kills != NULL) {
        playbackTimeline.kills.assign(timeline->kills, timeline->kills + timeline->killCount);
    }
    if (timeline->bombPlantCount > 0 && timeline->bombPlants != NULL) {
        playbackTimeline.bombPlants.assign(timeline->bombPlants, timeline->bombPlants + timeline->bombPlantCount);
    }
    if (timeline->bombDefuseCount > 0 && timeline->bombDefuses != NULL) {
        playbackTimeline.bombDefuses.assign(timeline->bombDefuses, timeline->bombDefuses + timeline->bombDefuseCount);
    }
    if (timeline->bombExplosionCount > 0 && timeline->bombExplosions != NULL) {
        playbackTimeline.bombExplosions.assign(timeline->bombExplosions,
                                               timeline->bombExplosions + timeline->bombExplosionCount);
    }
    if (timeline->highlightCount > 0 && timeline->highlights != NULL) {
        playbackTimeline.highlights.assign(timeline->highlights, timeline->highlights + timeline->highlightCount);
    }
    if (timeline->lowlightCount > 0 && timeline->lowlights != NULL) {
        playbackTimeline.lowlights.assign(timeline->lowlights, timeline->lowlights + timeline->lowlightCount);
    }
}

// Also called from the render thread, when a camera of the menu is clicked.
CSDM_LAYER_EXPORT void CsdmOverlaySetPlaybackCameras(int cameraCount, const PlaybackCamera* cameras, int currentIndex) {
    if (cameraCount < 0 || cameras == NULL) {
        cameraCount = 0;
    } else if (cameraCount > playbackMaxCameras) {
        cameraCount = playbackMaxCameras;
    }

    std::lock_guard<std::mutex> lock(playbackCamerasMutex);
    playbackCameraCount = cameraCount;
    playbackCurrentCameraIndex = currentIndex;
    if (cameraCount > 0) {
        memcpy(playbackCameras, cameras, sizeof(PlaybackCamera) * cameraCount);
    }
}

CSDM_LAYER_EXPORT void CsdmOverlayMouseMove(float x, float y) { QueueInputEvent(MouseMoveEvent{x, y}); }

CSDM_LAYER_EXPORT void CsdmOverlayMouseLeave() { CsdmOverlayMouseMove(-FLT_MAX, -FLT_MAX); }

CSDM_LAYER_EXPORT void CsdmOverlaySetBackgroundOpacity(float opacity) { backgroundOpacity = opacity; }

CSDM_LAYER_EXPORT void CsdmOverlaySetScale(float scale) { overlayScale = scale; }

CSDM_LAYER_EXPORT void CsdmOverlaySetTooltipsEnabled(int isEnabled) { areTooltipsEnabled = isEnabled != 0; }

CSDM_LAYER_EXPORT void CsdmOverlayMouseButton(int button, int isDown) {
    QueueInputEvent(MouseButtonEvent{(OverlayMouseButton)button, isDown != 0});
}

// `key` is an OverlayKey.
CSDM_LAYER_EXPORT void CsdmOverlayKey(int key, int isDown) { QueueInputEvent(KeyEvent{(OverlayKey)key, isDown != 0}); }

// A typed character, as a Unicode code point.
CSDM_LAYER_EXPORT void CsdmOverlayCharacter(unsigned int character) { QueueInputEvent(CharacterEvent{character}); }

CSDM_LAYER_EXPORT void CsdmOverlayFocusLost() { QueueInputEvent(FocusLostEvent{}); }

// Whether ImGui wanted the mouse on the last frame (cursor over the playback panel, or a press on it still held), in
// which case the plugin keeps the mouse events from the game.
CSDM_LAYER_EXPORT int CsdmOverlayWantsMouse() { return isPlaybackPanelVisible && imguiWantsMouse ? 1 : 0; }

// Whether a text field of the playback panel was being typed in on the last frame, in which case the plugin keeps the
// keyboard events from the game.
CSDM_LAYER_EXPORT int CsdmOverlayWantsKeyboard() { return isPlaybackPanelVisible && imguiWantsTextInput ? 1 : 0; }
}
