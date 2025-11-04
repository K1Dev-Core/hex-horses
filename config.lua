Config = {}

Config.Stables = {
    {
        id = "stables_1",
        name = "โรงม้า 1",
        position = vector3(-359.6373, 791.3871, 116.2319),
        blip = true,
        interactionDistance = 2.0
    },
    {
        id = "stables_2",
        name = "โรงม้า 2",
        position = vector3(-843.7379, -1352.1831, 43.5093),
        blip = true,
        interactionDistance = 2.0
    },
}

Config.TextUI = {
    enabled = true,
    text = "กด [G] เปิดเมนูจัดการโรงม้า",
    keyhash = 0x760A9C6F,
    key = "G"
}

Config.ChangeNamePrice = 50 -- ราคาเปลี่ยนชื่อม้า

-- เปิด-ปิดการแสดงข้อมูลม้า
Config.HorseInfo = {
    showGender = true,
    showModel = true,
    showAge = true,
    showInjured = true
}