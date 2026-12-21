export const uiHooks = {
  onUiUpdate: () => {},
  onToast: (_msg) => {},
  onEndOverlay: (_isVictory, _earnedStars = 0) => {},
  onCodexRefresh: () => {},
  onMapLoaded: (_mapId) => {},
  onResetDom: () => {},
  onRender: () => {}
};

export function registerUiHooks(partial) {
  Object.assign(uiHooks, partial);
}
