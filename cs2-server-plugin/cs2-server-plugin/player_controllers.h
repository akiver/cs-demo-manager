#pragma once

#include <cstdint>

#include "entity_system.h"
#include "player_slots.h"
#include "shareddefs.h"

constexpr int playerNameSize = 128;

struct SpectatedPlayer {
    uint64_t steamId;
    int controllerEntityIndex;  // Its player slot + 1.
    char name[playerNameSize];
};

struct PlayerController {
    int entityIndex;  // Its player slot + 1.
    uint64_t steamId;
    char name[playerNameSize];
    SharedTeams_t team;
    bool isLocal;
    bool isHltv;
    bool isAlive;
};

struct PawnMovement {
    // Horizontal speed in units per second.
    float speed;
    // The speed under which moving doesn't make the held weapon less accurate, 0 when the weapon has none, like a
    // knife or a grenade, or when it can't be read.
    float accurateSpeed;
};

bool GetSpectatedPlayer(SpectatedPlayer* spectated);
// Resolves the player the local player spectates, every few frames.
void RefreshSpectatedPlayer();
// Forgets the spectated player so the next frame resolves it again.
void ResetSpectatedPlayer();

// Reads how the pawn driven by the controller at this entity index moves. A `steamId` of 0 matches any controller.
// The accurate speed takes more reads of the game's memory, so it stays 0 unless `readAccurateSpeed` is set.
bool GetPlayerPawnMovement(int controllerEntityIndex, uint64_t steamId, bool readAccurateSpeed, PawnMovement* movement);

int ListPlayerControllers(PlayerController* controllers, int maxCount);
const PlayerController* FindControllerBySteamId(const PlayerController* controllers, int count, uint64_t steamId);
const PlayerController* FindControllerBySlot(const PlayerController* controllers, int count, int slot);

CEntityIdentity* FindPlayerController(int entityIndex, uint64_t steamId);

void LogPlayerControllersState();
