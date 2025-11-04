local HorseSystem = {}
HorseSystem.__index = HorseSystem

function HorseSystem:new()
    local instance = {
        isMenuOpen = false,
        stablePoints = {},
        blips = {},
        textUI = nil,
        nearbyPoint = nil
    }
    setmetatable(instance, HorseSystem)
    return instance
end

function HorseSystem:initialize()
    self:createBlips()
    self:startInteractionLoop()
    self:registerEvents()
end

function HorseSystem:createBlips()
    for _, point in pairs(Config.Stables) do
        if point.blip then
            local radiusBlip = Citizen.InvokeNative(0x45F13B7E0A15C880, 2033377404, vector3(point.position.x, point.position.y, point.position.z), point.interactionDistance)
            self.blips[point.id] = radiusBlip
            self.stablePoints[point.id] = point
        end
    end
end

function HorseSystem:startInteractionLoop()
    Citizen.CreateThread(function()
        while true do
            local playerPed = PlayerPedId()
            local playerCoords = GetEntityCoords(playerPed)
            local nearbyPoint = nil
            local closestDistance = math.huge
            
            for _, point in pairs(self.stablePoints) do
                local distance = #(playerCoords - point.position)
                if distance <= point.interactionDistance and distance < closestDistance then
                    closestDistance = distance
                    nearbyPoint = point
                end
            end
            
            if nearbyPoint and not self.isMenuOpen then
                if not self.textUI then
                    self:showTextUI(nearbyPoint)
                end
                self.nearbyPoint = nearbyPoint
            else
                if self.textUI and not self.isMenuOpen then
                    self:hideTextUI()
                end
                if not self.isMenuOpen then
                    self.nearbyPoint = nil
                end
            end
            
            if self.isMenuOpen and self.nearbyPoint then
                local distance = #(playerCoords - self.nearbyPoint.position)
                if distance > self.nearbyPoint.interactionDistance then
                    TriggerServerEvent('hex-horses:closeMenu')
                end
            end
            
            Citizen.Wait(500)
        end
    end)
    
    Citizen.CreateThread(function()
        while true do
            local playerPed = PlayerPedId()
            local playerCoords = GetEntityCoords(playerPed)
            for _, point in pairs(self.stablePoints) do
                local distance = #(playerCoords - point.position)
                if distance <= 30.0  then
                    Citizen.InvokeNative(0x2A32FAA57B937173,
                        -1795314153,
                        point.position.x,
                        point.position.y ,
                        point.position.z - 5.0,
                        0.0, 0.0, 0.0, 0.0, 0.0, 0.0,
                        0.2,
                        0.2,
                        6.0,
                        255, 0, 0,
                        50,
                        false, false, 2, false, nil, nil, false
                    )
                end
            end
            Citizen.Wait(7)
        end
    end)
end

function HorseSystem:showTextUI(point)
    if not Config.TextUI.enabled then return end
    
    self.textUI = true
    SendNUIMessage({
        type = "showTextUI",
        data = {
            text = Config.TextUI.text,
            key = Config.TextUI.key
        }
    })
end

function HorseSystem:hideTextUI()
    if self.textUI then
        SendNUIMessage({
            type = "hideTextUI"
        })
        self.textUI = nil
    end
end

function HorseSystem:registerEvents()
   
    RegisterNUICallback('horseSystem:sfx', function(data, cb)
        PlaySoundFrontend("BET_PROMPT", "HUD_POKER", true, 1)
        cb('ok')
    end)

    RegisterNUICallback('horseSystem:closeMenu', function(data, cb)
        SetNuiFocus(false, false)
        self.isMenuOpen = false
        if self.nearbyPoint then
            self:showTextUI(self.nearbyPoint)
        end
        cb('ok')
    end)

    RegisterNUICallback('horseSystem:openStorage', function(data, cb)
        local horse = data.horse
        if horse then
            TriggerServerEvent('sirevlc_stables_open_locker', horse.id)
        end
        cb('ok')
    end)

    RegisterNUICallback('horseSystem:updateName', function(data, cb)
        local horseId = data.horseId
        local newName = data.newName
        if horseId and newName then
            TriggerServerEvent('hex-horses:updateName', horseId, newName)
        end
        cb('ok')
    end)

    RegisterNUICallback('horseSystem:updateHorses', function(data, cb)
        TriggerServerEvent('hex-horses:refreshHorses')
        cb('ok')
    end)

    RegisterNetEvent('hex-horses:openMenu', function(horses, price, horseInfo)
        self.isMenuOpen = true
        if self.textUI then
            self:hideTextUI()
        end
        PlaySoundFrontend("INFO_HIDE", "HUD_SHOP_SOUNDSET", true, 1)
        SetNuiFocus(true, true)
        SendNUIMessage({
            type = 'openHorseMenu',
            horses = horses,
            price = price or Config.ChangeNamePrice,
            horseInfo = horseInfo or Config.HorseInfo
        })
    end)

    RegisterNetEvent('hex-horses:closeMenu', function()
        self.isMenuOpen = false
        SetNuiFocus(false, false)
        PlaySoundFrontend("INFO_HIDE", "HUD_SHOP_SOUNDSET", true, 1)
        SendNUIMessage({
            type = 'closeHorseMenu'
        })
        if self.nearbyPoint then
            self:showTextUI(self.nearbyPoint)
        end
    end)

    RegisterNetEvent('hex-horses:updateHorses', function(horses, price, horseInfo)
        SendNUIMessage({
            type = 'openHorseMenu',
            horses = horses,
            price = price or Config.ChangeNamePrice,
            horseInfo = horseInfo or Config.HorseInfo
        })
    end)

    RegisterNetEvent('hex-horses:showNotification', function(message, type)
        SendNUIMessage({
            type = 'showNotification',
            data = {
                message = message,
                type = type or 'info'
            }
        })
    end)
end

function HorseSystem:handleInteraction()
    if self.nearbyPoint and not self.isMenuOpen then
        TriggerServerEvent('hex-horses:openMenu')
    end
end

function HorseSystem:cleanup()
    for _, blip in pairs(self.blips) do
        if DoesBlipExist(blip) then
            RemoveBlip(blip)
        end
    end
    self.blips = {}
    
    if self.textUI then
        self:hideTextUI()
    end
    
    if self.isMenuOpen then
        SetNuiFocus(false, false)
        SendNUIMessage({
            type = 'closeHorseMenu'
        })
    end
end

local horseSystem = HorseSystem:new()
horseSystem:initialize()

Citizen.CreateThread(function()
    while true do
        if IsControlJustPressed(0, Config.TextUI.keyhash) then
            horseSystem:handleInteraction()
        end
        Citizen.Wait(0)
    end
end)

AddEventHandler('onResourceStop', function(resourceName)
    if GetCurrentResourceName() == resourceName then
        horseSystem:cleanup()
    end
end)

