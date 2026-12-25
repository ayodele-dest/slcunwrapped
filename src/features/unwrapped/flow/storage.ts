import { createJourneyState } from "./model";
import { emptyHighlights } from "./highlights";
import type { JourneyState } from "./types";

export const sessionKey = "slc-unwrapped:2026:session";
const legacyPreviewKey = `${sessionKey}:preview`;
export function sessionKeyFor(mode: "live"|"public"|"preview"): string { return mode==="preview"?legacyPreviewKey:sessionKey; }
export function loadSession(storage: Pick<Storage,"getItem">, contentVersion: string, key=sessionKey): { state: JourneyState; recovered: boolean; reason?: string } {
  try {
    const raw=storage.getItem(key)??(key===sessionKey?storage.getItem(legacyPreviewKey):null);
    if(!raw) return {state:createJourneyState(contentVersion),recovered:false};
    const parsed=JSON.parse(raw) as Partial<JourneyState>;
    if(parsed.schemaVersion!==1 || parsed.contentVersion!==contentVersion || !parsed.profile || !parsed.answers) return {state:createJourneyState(contentVersion),recovered:false,reason:"saved-version-mismatch"};
    const state=parsed as JourneyState;
    return {state:{...state,highlights:state.highlights??emptyHighlights(),slcian:state.slcian??{selectedIds:[],completed:false,skipped:false}},recovered:true};
  } catch { return {state:createJourneyState(contentVersion),recovered:false,reason:"saved-session-invalid"}; }
}
export function saveSession(storage: Pick<Storage,"setItem">, state: JourneyState, key=sessionKey): boolean { try { storage.setItem(key,JSON.stringify(state)); return true; } catch { return false; } }
export function clearSession(storage: Pick<Storage,"removeItem">, key=sessionKey): boolean { try { storage.removeItem(key); return true; } catch { return false; } }
