import Screen from './screen';
export function registerToolPkg(): boolean {
  ToolPkg.registerUiRoute({ id: 'palette24', runtime: 'compose_dsl', screen: Screen, title: '24款主题配色' });
  ToolPkg.registerNavigationEntry({ id: 'palette24-toolbox', surface: 'toolbox', route: 'toolpkg:com.local.palette24:ui:palette24', title: '24款主题配色', icon: 'Palette' });
  return true;
}
