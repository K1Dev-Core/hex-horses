local Core = exports.vorp_core:GetCore()

function GetPlayerFromId(src) 
    local user = Core.getUser(src)
    if not user then return false end
    local character = user.getUsedCharacter
    return {
        source = src,
        identifier = character.identifier,
        charid = character.charIdentifier or character.charid or 1,
        name = (character.firstname or "กำลังสร้างตัวละคร..").."  "..(character.lastname or " "),
        job = character.job,
        jobGrade = character.jobGrade,
        jobLabel = character.jobLabel,
        money = character.money,
        group = character.group,
        gold = character.gold
    }
end

function CheckSaddlebags(equipments)
    if not equipments or equipments == "" then
        return false
    end
    
    local equipmentsData = json.decode(equipments)
    if equipmentsData and equipmentsData.Saddlebags and equipmentsData.Saddlebags > 0 then
        return true
    end
    
    return false
end

RegisterServerEvent('hex-horses:openMenu')
AddEventHandler('hex-horses:openMenu', function()
    local src = source
    local player = GetPlayerFromId(src)
    
    if not player then
        return
    end
    
    MySQL.Async.fetchAll('SELECT * FROM sirevlc_horses WHERE identifier = @identifier AND charid = @charid', {
        ['@identifier'] = player.identifier,
        ['@charid'] = player.charid
    }, function(horses)
        local formattedHorses = {}
        
        for i, horse in ipairs(horses) do
            local genderText = "ไม่ระบุ"
            if horse.gender == 1 then
                genderText = "ผู้"
            elseif horse.gender == 2 then
                genderText = "เมีย"
            end
            
            local age = math.floor(horse.xp / 1000) + 1
            local hasSaddlebags = CheckSaddlebags(horse.equipments)
            
            table.insert(formattedHorses, {
                id = horse.id,
                name = horse.name,
                gender = genderText,
                model = horse.model,
                age = age,
                isInjured = horse.injured == 1,
                selected = horse.selected == 1,
                hasSaddlebags = hasSaddlebags,
                xp = horse.xp,
                price = horse.price
            })
        end
        
        TriggerClientEvent('hex-horses:openMenu', src, formattedHorses, Config.ChangeNamePrice, Config.HorseInfo)
    end)
end)

RegisterServerEvent('hex-horses:openStorage')
AddEventHandler('hex-horses:openStorage', function(horseId)
    local src = source
    local player = GetPlayerFromId(src)
    
    if not player then
        return
    end
    
    MySQL.Async.fetchAll('SELECT * FROM sirevlc_horses WHERE id = @id AND identifier = @identifier AND charid = @charid', {
        ['@id'] = horseId,
        ['@identifier'] = player.identifier,
        ['@charid'] = player.charid
    }, function(result)
        if result[1] then
            TriggerClientEvent('hex-horses:openStorage', src, result[1])
        end
    end)
end)

RegisterServerEvent('hex-horses:updateName')
AddEventHandler('hex-horses:updateName', function(horseId, newName)
    local src = source
    local player = GetPlayerFromId(src)
    
    if not player then
        return
    end
    
    if not newName or newName == "" or string.len(newName) > 20 then
        return
    end
    
    local user = Core.getUser(src)
    if not user then
        return
    end
    local character = user.getUsedCharacter
    
    if character.money < Config.ChangeNamePrice then
        TriggerClientEvent('hex-horses:showNotification', src, "คุณมีเงินไม่พอ", "error")
        return
    end
    
    character.removeCurrency(0, Config.ChangeNamePrice)
    
    MySQL.Async.execute('UPDATE sirevlc_horses SET name = @name WHERE id = @id AND identifier = @identifier AND charid = @charid', {
        ['@name'] = newName,
        ['@id'] = horseId,
        ['@identifier'] = player.identifier,
        ['@charid'] = player.charid
    }, function(affectedRows)
        if affectedRows > 0 then
            TriggerClientEvent('hex-horses:showNotification', src, "เปลี่ยนชื่อม้าสำเร็จ", "success")
            MySQL.Async.fetchAll('SELECT * FROM sirevlc_horses WHERE identifier = @identifier AND charid = @charid', {
                ['@identifier'] = player.identifier,
                ['@charid'] = player.charid
            }, function(horses)
                local formattedHorses = {}
                
                for i, horse in ipairs(horses) do
                    local genderText = "ไม่ระบุ"
                    if horse.gender == 1 then
                        genderText = "ผู้"
                    elseif horse.gender == 2 then
                        genderText = "เมีย"
                    end
                    
                    local age = math.floor(horse.xp / 1000) + 1
                    local hasSaddlebags = CheckSaddlebags(horse.equipments)
                    
                    table.insert(formattedHorses, {
                        id = horse.id,
                        name = horse.name,
                        gender = genderText,
                        model = horse.model,
                        age = age,
                        isInjured = horse.injured == 1,
                        selected = horse.selected == 1,
                        hasSaddlebags = hasSaddlebags,
                        xp = horse.xp,
                        price = horse.price
                    })
                end
                
                TriggerClientEvent('hex-horses:updateHorses', src, formattedHorses, Config.ChangeNamePrice, Config.HorseInfo)
            end)

        end
    end)
end)

RegisterServerEvent('hex-horses:refreshHorses')
AddEventHandler('hex-horses:refreshHorses', function()
    local src = source
    local player = GetPlayerFromId(src)
    
    if not player then
        return
    end
    
    MySQL.Async.fetchAll('SELECT * FROM sirevlc_horses WHERE identifier = @identifier AND charid = @charid', {
        ['@identifier'] = player.identifier,
        ['@charid'] = player.charid
    }, function(horses)
        local formattedHorses = {}
        
        for i, horse in ipairs(horses) do
            local genderText = "ไม่ระบุ"
            if horse.gender == 1 then
                genderText = "ผู้"
            elseif horse.gender == 2 then
                genderText = "เมีย"
            end
            
            local age = math.floor(horse.xp / 1000) + 1
            local hasSaddlebags = CheckSaddlebags(horse.equipments)
            
            table.insert(formattedHorses, {
                id = horse.id,
                name = horse.name,
                gender = genderText,
                model = horse.model,
                age = age,
                isInjured = horse.injured == 1,
                selected = horse.selected == 1,
                hasSaddlebags = hasSaddlebags,
                xp = horse.xp,
                price = horse.price
            })
        end
        
        TriggerClientEvent('hex-horses:updateHorses', src, formattedHorses, Config.ChangeNamePrice, Config.HorseInfo)
    end)
end)

RegisterServerEvent('hex-horses:closeMenu')
AddEventHandler('hex-horses:closeMenu', function()
    local src = source
    TriggerClientEvent('hex-horses:closeMenu', src)
end)

