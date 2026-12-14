#include "buttons_overlay_target.h"

#include <map>
#include <string>

#include "buttons_overlay.h"
#include "log.h"
#include "networkbasetypes.pb.h"
#include "networkstringtabledefs.h"
#include "player_controllers.h"
#include "player_slots.h"
#include "plugin.h"
#include "user_commands.h"

static INetworkStringTableContainer* stringTables = NULL;
// Entity index of the spectated player's controller, 0 when nobody is spectated.
static int overlayControllerEntityIndex = 0;
// Player slot the overlay shows the buttons of, -1 when there is none.
static int overlayPlayerSlot = -1;
static uint64_t overlaySteamId = 0;

struct PlayerInfo {
    uint64_t steamId;
    std::string name;
};

static std::map<int, PlayerInfo> playerInfoByPlayerSlot;

// Returns the SteamID and name of the player in the given slot. They come from the "userinfo" string table, which has
// one entry per player slot holding a serialized CMsgPlayerInfo. Results are cached.
static const PlayerInfo* GetPlayerInfoForPlayerSlot(int playerSlot) {
    auto it = playerInfoByPlayerSlot.find(playerSlot);
    if (it != playerInfoByPlayerSlot.end()) {
        return &it->second;
    }

    if (stringTables == NULL) {
        if (factory == NULL) {
            return NULL;
        }

        stringTables = (INetworkStringTableContainer*)factory(INTERFACENAME_NETWORKSTRINGTABLECLIENT, NULL);
        if (stringTables == NULL) {
            Log("String table interface not found");
            return NULL;
        }
    }

    INetworkStringTable* userInfo = stringTables->FindTable("userinfo");
    if (userInfo == NULL || playerSlot >= userInfo->GetNumStrings()) {
        return NULL;
    }

    const StringUserData_t* userData = userInfo->GetStringUserData(playerSlot);
    if (userData == NULL || userData->m_pRawData == NULL || userData->m_cbDataSize == 0) {
        return NULL;
    }

    CMsgPlayerInfo message;
    if (!message.ParseFromArray(userData->m_pRawData, (int)userData->m_cbDataSize)) {
        return NULL;
    }

    PlayerInfo& playerInfo = playerInfoByPlayerSlot[playerSlot];
    playerInfo.steamId = message.xuid();
    playerInfo.name = message.name();

    return &playerInfo;
}

// A controller's entity index is its player slot plus one only as long as the game allocates them that way, so the
// slot is looked up by SteamID when there is one, and the entity index is the fallback.
static int FindPlayerSlot(uint64_t steamId, int fallbackPlayerSlot) {
    if (steamId != 0) {
        for (int playerSlot = 0; playerSlot < maxPlayerSlots; playerSlot++) {
            const PlayerInfo* playerInfo = GetPlayerInfoForPlayerSlot(playerSlot);
            if (playerInfo != NULL && playerInfo->steamId == steamId) {
                return playerSlot;
            }
        }
    }

    return fallbackPlayerSlot;
}

void ResetButtonsOverlayTarget() {
    overlayControllerEntityIndex = 0;
    overlayPlayerSlot = -1;
    overlaySteamId = 0;
    // Player slots are reused across demos, so nothing known about the previous one can be kept.
    playerInfoByPlayerSlot.clear();
    SetButtonsOverlayPressedButtons(0);
}

static void UpdateTarget() {
    SpectatedPlayer spectated;
    bool isSpectatingSomeone = GetSpectatedPlayer(&spectated);
    int controllerEntityIndex = isSpectatingSomeone ? spectated.controllerEntityIndex : 0;
    uint64_t steamId = isSpectatingSomeone ? spectated.steamId : 0;
    if (controllerEntityIndex == overlayControllerEntityIndex && steamId == overlaySteamId) {
        return;
    }

    overlayControllerEntityIndex = controllerEntityIndex;
    overlaySteamId = steamId;

    int playerSlot = isSpectatingSomeone ? FindPlayerSlot(spectated.steamId, controllerEntityIndex - 1) : -1;
    overlayPlayerSlot = playerSlot;

    // A player's buttons are only sent when they change, so start from the last known state.
    SetButtonsOverlayPressedButtons(GetPlayerButtons(playerSlot));
}

void UpdateButtonsOverlayTarget() {
    if (!IsButtonsOverlayVisible()) {
        return;
    }

    UpdateTarget();
}

void OnPlayerButtonsChanged(int playerSlot, uint64_t buttons) {
    if (playerSlot == overlayPlayerSlot) {
        SetButtonsOverlayPressedButtons(buttons);
    }
}

void LogButtonsOverlayTargetState() {
    Log("Buttons overlay: %s, slot %d", IsButtonsOverlayVisible() ? "shown" : "hidden", overlayPlayerSlot);
}
