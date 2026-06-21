-- Closes the loading screen and removes NUI focus
local function closeLoadingScreen()
    SetNuiFocus(false, false)
    SetNuiFocusKeepInput(false)
    ShutdownLoadingScreen()
    ShutdownLoadingScreenNui()
end

CreateThread(function()
    -- Set NUI focus once at the beginning to allow interaction with the loading screen
    SetNuiFocus(true, true)
    SetNuiFocusKeepInput(false)

    -- If auto shutdown is disabled in the config, we don't handle the shutdown automatically
    if not Config.AutoShutdown then
        return
    end

    -- Wait until the network session is fully started
    -- Optimized: removed redundant SetNuiFocus calls and increased the wait time to reduce CPU load
    while not NetworkIsSessionStarted() do
        Wait(500)
    end

    -- Additional delay configured in the config file
    Wait(Config.ShutdownDelayMs)
    
    -- Close the loading screen safely
    closeLoadingScreen()
end)
