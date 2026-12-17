// A learner's training activity lives at users/{uid}/progress/{themeId}, one
// document per theme. Each document holds the guides whose video they have
// finished, the theme rating they gave, and the certificate issued after video completion and EDI submission.
//
// These helpers are deliberately pure so the same rules (threshold, shape)
// apply on the guide page, the theme page, and the account menus.

export const CERTIFICATE_THRESHOLD = 3;

// Completions are keyed by guide ID: { [guideId]: { watchedAt } }.
export function watchedGuides(themeProgress) {
  return themeProgress?.guides ?? {};
}

export function isGuideWatched(themeProgress, guideId) {
  return Boolean(watchedGuides(themeProgress)[guideId]);
}

export function countWatchedGuides(themeProgress) {
  return Object.keys(watchedGuides(themeProgress)).length;
}

export function hasCertificate(themeProgress) {
  return Boolean(themeProgress?.certificate);
}

// The evaluation opens once the learner has
// watched enough videos in the theme.
export function canRateTheme(themeProgress) {
  return countWatchedGuides(themeProgress) >= CERTIFICATE_THRESHOLD;
}

export function pendingCertificates(progress) {
  return Object.keys(progress).filter(id => canRateTheme(progress[id]) && !hasCertificate(progress[id]));
}

// Flattens the per-theme progress documents into the list shown on
// /certificates and in the account menu.
export function listCertificates(progress) {
  return Object.entries(progress ?? {})
    .filter(([, themeProgress]) => hasCertificate(themeProgress))
    .map(([themeId, themeProgress]) => ({
      themeId,
      themeTitle: themeProgress.certificate.themeTitle || themeId,
      issuedAt: themeProgress.certificate.issuedAt,
      rating: themeProgress.rating ?? null,
    }));
}
