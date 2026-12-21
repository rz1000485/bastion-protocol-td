export const uiHooks = {
  onUiUpdate: () => {},
  onToast: (_msg) => {},
  onEndOverlay: (_isVictory, _earnedStars = 0) => {},
  onCodexRefresh: () => {},
  onMapLoaded: (_mapId) => {},
  onResetDom: () => {},
  onRender: () => {},
  onRadio: (_comm) => {},
  onStageStoryEnter: (_mapId) => {},
  onStageVictoryStory: (_mapId, earnedStars, done) => {
    if (typeof done === "function") done();
    else uiHooks.onEndOverlay(true, earnedStars);
  }
};

export function registerUiHooks(partial) {
  Object.assign(uiHooks, partial);
}
