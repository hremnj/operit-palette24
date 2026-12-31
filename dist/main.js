"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerToolPkg = registerToolPkg;
const screen_1 = __importDefault(require("./screen"));
function registerToolPkg() {
    ToolPkg.registerUiRoute({ id: 'palette24', runtime: 'compose_dsl', screen: screen_1.default, title: '24款主题配色' });
    ToolPkg.registerNavigationEntry({ id: 'palette24-toolbox', surface: 'toolbox', route: 'toolpkg:com.local.palette24:ui:palette24', title: '24款主题配色', icon: 'Palette' });
    return true;
}
