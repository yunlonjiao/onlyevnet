// Visitor behavior is declared by the template's presentationProfile, so the
// runtime never branches on template ids.
export function hasInlineNavigationCapability(profile={}){
  return profile?.inlineNavigation===true;
}

export function hasGuestHomeCapability(profile={}){
  return profile?.guestHome===true;
}
