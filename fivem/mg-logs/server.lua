local RESOURCE = GetCurrentResourceName()

local function identifiers(src)
    local out = {}
    if not src or src <= 0 then return out end
    for _, identifier in ipairs(GetPlayerIdentifiers(src)) do
        local prefix = identifier:match('^([^:]+):')
        if prefix then out[prefix] = identifier end
    end
    if out.discord then out.discord = out.discord:gsub('discord:', '') end
    return out
end

local function snapshot(src)
    if not src or src <= 0 then return nil end
    local ids = identifiers(src)
    return {
        name = GetPlayerName(src) or ('Player %s'):format(src),
        serverId = src,
        discordId = ids.discord,
        license = ids.license or ids.license2,
        identifiers = ids
    }
end

local function eventId()
    return ('MG-%s-%06d'):format(os.time(), math.random(0,999999))
end

local function post(payload)
    PerformHttpRequest(
        Config.ApiBaseUrl .. '/api/ingest',
        function(status, body)
            if status < 200 or status >= 300 then
                print(('[%s] Staff Logs API HTTP %s: %s'):format(RESOURCE, tostring(status), tostring(body)))
            elseif Config.Debug then
                print(('[%s] Log accepted %s'):format(RESOURCE, payload.eventId))
            end
        end,
        'POST',
        json.encode(payload),
        {
            ['Content-Type']='application/json',
            ['Authorization']='Bearer ' .. Config.ApiKey
        }
    )
end

local function CreateLog(category, data)
    data = data or {}
    local actor = snapshot(tonumber(data.actorSource))
    local target = snapshot(tonumber(data.targetSource))
    local player = snapshot(tonumber(data.playerSource)) or target or actor

    local payload = {
        eventId = data.eventId or eventId(),
        category = tostring(category or 'server'),
        action = tostring(data.action or 'Unknown Event'),
        message = data.message,
        severity = data.severity or 'info',
        playerName = data.playerName or (player and player.name),
        serverId = data.serverId or (player and player.serverId),
        discordId = data.discordId or (player and player.discordId),
        license = data.license or (player and player.license),
        actorName = data.actorName or (actor and actor.name),
        actorDiscordId = data.actorDiscordId or (actor and actor.discordId),
        targetName = data.targetName or (target and target.name),
        targetServerId = data.targetServerId or (target and target.serverId),
        resource = data.resource or GetInvokingResource() or RESOURCE,
        details = data.details or {}
    }

    payload.details.serverName = Config.ServerName
    post(payload)
    return payload.eventId
end

exports('CreateLog', CreateLog)

if Config.LogConnections then
    AddEventHandler('playerJoining', function()
        CreateLog('player', { action='Player Connected', message='Player joined Miami Gardens.', playerSource=source })
    end)
end

if Config.LogDisconnects then
    AddEventHandler('playerDropped', function(reason)
        CreateLog('player', { action='Player Disconnected', message=tostring(reason or 'Disconnected'), playerSource=source, details={reason=reason} })
    end)
end
