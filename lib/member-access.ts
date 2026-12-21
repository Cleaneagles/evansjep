export const memberFeatures = {
 accounts:false, bookmarks:false, learningProgress:false, purchases:false,
 discussions:false, privateJournal:false
} as const;
export type MemberFeature = keyof typeof memberFeatures;
export function memberFeatureAvailable(feature:MemberFeature):boolean {
 return memberFeatures[feature];
}
// Readiness flags are not authorization. Future server handlers must independently
// validate authenticated identity, ownership and database policies.
