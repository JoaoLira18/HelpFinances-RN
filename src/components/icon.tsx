import {
    AntDesign,
    Entypo,
    EvilIcons,
    Feather,
    FontAwesome,
    FontAwesome5,
    Fontisto,
    Foundation,
    Ionicons,
    MaterialCommunityIcons,
    MaterialIcons,
    Octicons,
    SimpleLineIcons,
    Zocial,
} from '@expo/vector-icons';
import * as React from 'react';

type IconProps = {
    lib: string
    style?: any
    name: string
    size?: number
    customColor?: string
}

export const Icon = ({ name, size = 20, customColor, style, lib }: IconProps) => {

    switch (lib.replace(/[^a-zA-Z0-9]/g, "").toLowerCase()) {
        case "zocial":
            return <Zocial name={name} color={customColor} style={{ fontSize: size, ...style }} />
        case "entypo":
            return <Entypo name={name} color={customColor} style={{ fontSize: size, ...style }} />
        case "feather":
            return <Feather name={name} color={customColor} style={{ fontSize: size, ...style }} />
        case "fontisto":
            return <Fontisto name={name} color={customColor} style={{ fontSize: size, ...style }} />
        case "ionicons":
            return <Ionicons name={name} color={customColor} style={{ fontSize: size, ...style }} />
        case "evilicons":
            return <EvilIcons name={name} color={customColor} style={{ fontSize: size, ...style }} />
        case "octicons":
            return <Octicons name={name} color={customColor} style={{ fontSize: size, ...style }} />
        case "antdesign":
            return <AntDesign name={name} color={customColor} style={{ fontSize: size, ...style }} />
        case "foundation":
            return <Foundation name={name} color={customColor} style={{ fontSize: size, ...style }} />
        case "materialicons":
            return <MaterialIcons name={name} color={customColor} style={{ fontSize: size, ...style }} />
        case "fontawesome":
            return <FontAwesome name={name} color={customColor} style={{ fontSize: size, ...style }} />
        case "fontawesome5":
            return <FontAwesome5 name={name} color={customColor} style={{ fontSize: size, ...style }} />
        case "simplelineicons":
            return <SimpleLineIcons name={name} color={customColor} style={{ fontSize: size, ...style }} />
        case "materialcommunityicons":
            return <MaterialCommunityIcons name={name} color={customColor} style={{ fontSize: size, ...style }} />
        default:
            return <FontAwesome name={name} color={customColor} style={{ fontSize: size, ...style }} />
    }
}