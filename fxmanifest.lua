fx_version 'cerulean'
game 'gta5'
lua54 'yes'

name 'drw_loadingscreen'
author 'drw'
description 'Standalone loading screen for FiveM'
version '1.0.0'

loadscreen 'html/index.html'
loadscreen_manual_shutdown 'yes'

client_scripts {
    'shared/config.lua',
    'client.lua'
}

files {
    'html/index.html',
    'html/css/style.css',
    'html/js/config.js',
    'html/js/app.js',
    'html/assets/images/*',
    'html/assets/music/*'
}
