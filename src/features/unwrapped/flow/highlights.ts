/**
 * Two optional, unscored questions about the visitor's year. They feed only the personality and
 * badges. Labels and copy live here so that screens stay free of content.
 */
export const favourites = [
  { id: "word", label: "The Word" },
  { id: "worship", label: "Worship" },
  { id: "prayer", label: "Prayer" },
  { id: "connector", label: "Community" },
  { id: "builder", label: "Serving" },
  { id: "programmes", label: "Special programmes" },
] as const;
export type FavouriteId = (typeof favourites)[number]["id"];

export const activities = [
  { id: "notes", label: "Took sermon notes", personality: "word" },
  { id: "replay", label: "Replayed a message", personality: "word" },
  { id: "morning-prayer", label: "Joined morning prayers", personality: "prayer" },
  { id: "invite", label: "Invited someone to SLC", personality: "connector" },
  { id: "trybe", label: "Took part in a Trybe activity", personality: "connector" },
  { id: "serve", label: "Served in a unit or team", personality: "builder" },
] as const;
export type ActivityId = (typeof activities)[number]["id"];

/** `favourite` is null until answered, and "none" when the visitor prefers not to choose. */
export interface JourneyHighlights { favourite: FavouriteId | "none" | null; activityIds: ActivityId[] }
export const emptyHighlights = (): JourneyHighlights => ({ favourite: null, activityIds: [] });

export const personalityCopy: Record<string, { label: string; copy: string }> = {
  word: { label: "The Word Merchant", copy: "You made sure the Word stayed with you." },
  worship: { label: "The Worship Enthusiast", copy: "Some of your favourite moments had a song in them." },
  prayer: { label: "The Prayer Regular", copy: "Prayer was an important part of your year." },
  connector: { label: "The Community Plug", copy: "You shared the journey with others." },
  builder: { label: "The Kingdom Builder", copy: "You helped make things happen, seen or unseen." },
  programmes: { label: "The Programme Enthusiast", copy: "If there was a programme, you were looking forward to it." },
  digital: { label: "The Digital Disciple", copy: "Distance did not stop you from connecting." },
  memory: { label: "The Kingdom Encyclopaedia", copy: "The themes and the moments? You remember them." },
  balanced: { label: "The All-Rounder", copy: "You experienced SLC in more ways than one." },
  new: { label: "The New Chapter", copy: "Your SLC story is just beginning." },
  unfolding: { label: "The Story Unfolding", copy: "Every journey is different, and yours is still unfolding." },
};

export const badgeCopy: Record<string, { label: string; description: string }> = {
  theme_memory: { label: "Theme Keeper", description: "You remembered every eligible theme" },
  dna: { label: "SLC DNA", description: "You got both the mission and the vision right" },
  archive: { label: "Kingdom Archivist", description: "You got at least 90% of the knowledge questions right" },
  locations: { label: "SLC Everywhere", description: "You experienced two or more expressions in person" },
  digital: { label: "No Distance", description: "You mostly attended online" },
  fresh: { label: "Fresh Beginnings", description: "Your SLC story began in 2026" },
  builder: { label: "Behind the Scenes", description: "You served in a unit or team" },
  invite: { label: "Come and See", description: "You invited someone" },
  early: { label: "Early Bird", description: "You joined morning prayers" },
  repeat: { label: "On Repeat", description: "You replayed a message" },
  notes: { label: "Sermon Archivist", description: "You took sermon notes" },
  trybe: { label: "Trybe Insider", description: "You took part in a Trybe activity" },
};
