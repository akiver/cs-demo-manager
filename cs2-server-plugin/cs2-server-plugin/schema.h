#pragma once

class CSchemaClassInfo;
class CSchemaSystemTypeScope;
class ISchemaSystem;

// Fields of the game's classes, looked up by name in the client schema so the offsets follow game updates. The enum of
// ids and the lookup table are both generated from this list so they can't get out of order.
#define SCHEMA_FIELDS(X)                                                                        \
    X(IS_LOCAL_PLAYER_CONTROLLER, "CBasePlayerController", "m_bIsLocalPlayerController", false) \
    X(IS_HLTV, "CBasePlayerController", "m_bIsHLTV", true)                                      \
    X(CONTROLLER_PAWN, "CBasePlayerController", "m_hPawn", false)                               \
    X(CONTROLLER_PLAYER_PAWN, "CCSPlayerController", "m_hPlayerPawn", true)                     \
    X(CONTROLLER_OBSERVER_PAWN, "CCSPlayerController", "m_hObserverPawn", true)                 \
    X(CONTROLLER_STEAM_ID, "CBasePlayerController", "m_steamID", true)                          \
    X(OBSERVER_SERVICES, "CBasePlayerPawn", "m_pObserverServices", false)                       \
    X(OBSERVER_TARGET, "CPlayer_ObserverServices", "m_hObserverTarget", false)                  \
    X(OBSERVER_MODE, "CPlayer_ObserverServices", "m_iObserverMode", true)                       \
    X(CONTROLLER_NAME, "CBasePlayerController", "m_iszPlayerName", true)                        \
    X(CONTROLLER_SANITIZED_NAME, "CCSPlayerController", "m_sSanitizedPlayerName", true)         \
    X(CONTROLLER_NAME_DIRTY, "CCSPlayerController", "m_bIsPlayerNameDirty", true)               \
    X(TEAM_NUM, "CBaseEntity", "m_iTeamNum", true)                                              \
    X(PAWN_IS_ALIVE, "CCSPlayerController", "m_bPawnIsAlive", true)                             \
    X(GAME_SCENE_NODE, "CBaseEntity", "m_pGameSceneNode", true)                                 \
    X(SCENE_NODE_ABS_ORIGIN, "CGameSceneNode", "m_vecAbsOrigin", true)                          \
    X(ENTITY_ABS_VELOCITY, "CBaseEntity", "m_vecAbsVelocity", true)                             \
    X(ENTITY_SUBCLASS_ID, "CBaseEntity", "m_nSubclassID", true)                                 \
    X(PAWN_WEAPON_SERVICES, "CBasePlayerPawn", "m_pWeaponServices", true)                       \
    X(ACTIVE_WEAPON, "CPlayer_WeaponServices", "m_hActiveWeapon", true)                         \
    X(WEAPON_MODE, "CCSWeaponBase", "m_weaponMode", true)                                       \
    X(WEAPON_MAX_SPEED, "CCSWeaponBaseVData", "m_flMaxSpeed", true)                             \
    X(WEAPON_INACCURACY_MOVE, "CCSWeaponBaseVData", "m_flInaccuracyMove", true)

enum SchemaFieldId {
#define SCHEMA_FIELD_ID(id, className, fieldName, isOptional) FIELD_##id,
    SCHEMA_FIELDS(SCHEMA_FIELD_ID)
#undef SCHEMA_FIELD_ID
        FIELD_COUNT,
};

// Looks up the offset of every field not resolved yet in the client schema. True once all the required fields have
// been found, the optional ones may still be missing.
bool ResolveSchemaFields();

// Offset of the field in its class, -1 while the field hasn't been found.
int GetSchemaOffset(SchemaFieldId field);

// Size in bytes of a fixed-size array field, 0 for anything that isn't one.
int GetSchemaSize(SchemaFieldId field);

bool IsUtlStringField(SchemaFieldId field);

const char* GetSchemaClassName(SchemaFieldId field);

const char* GetSchemaFieldName(SchemaFieldId field);

void LogSchemaFields();

// The schema system of the game, NULL when it can't be found.
ISchemaSystem* FindSchemaSystem();

// True when the pointer looks like a class info whose fields can be read.
bool IsSchemaClassInfo(const CSchemaClassInfo* classInfo);

// The class declared in the scope, also tried with the C_ prefix of the client classes. NULL when not found.
CSchemaClassInfo* FindSchemaClass(CSchemaSystemTypeScope* scope, const char* className);

#ifdef CSDM_DEV_COMMANDS
constexpr int MAX_SCHEMA_SCOPES = 256;

// The schema scopes of the modules, read from the scope table of the schema system: the client scope first, then the
// others by name, without the global scope. skippedCount gets the entries that don't look like scopes, a sign that the
// SDK layout of the table no longer matches the game, in which case only the client scope may be listed.
int ListSchemaScopes(CSchemaSystemTypeScope** scopes, int maxCount, int* skippedCount);

// Finds the class in the given module, or in the first scope of ListSchemaScopes that declares it, then in the global
// scope. The server scope is only searched when given as the module: its classes have the layout of the server's
// entities, not of the client's. The module it was found in ("global" for the global scope) is written to
// foundModuleName.
CSchemaClassInfo* FindSchemaClassInModules(const char* className, const char* moduleName, const char** foundModuleName);
#endif
