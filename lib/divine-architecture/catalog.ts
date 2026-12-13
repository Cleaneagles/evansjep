// Taxonomy only. These labels are not approved theological studies.
export type Reference = Readonly<{ book: string; chapter: number; start: number; end?: number }>;
export type Topic = Readonly<{ id: string; title: string; reference: string }>;
const topics = (rows: readonly (readonly [string,string,string])[]): readonly Topic[] =>
  rows.map(([id,title,reference]) => ({id,title,reference}));

export const creation = topics([
 ["creation","Creation","Genesis 1:1"],["transformation","Transformation","Genesis 1:2–3"],
 ["distinction","Distinction","Genesis 1:4"],["order","Order","Genesis 1:6–10"],
 ["fruitfulness","Fruitfulness","Genesis 1:11–12"],["seasons","Seasons","Genesis 1:14"],
 ["diversity","Diversity","Genesis 1:20–25"],["image","Divine image","Genesis 1:26–27"],
 ["dominion","Dominion","Genesis 1:28"],["evaluation","Evaluation","Genesis 1:31"],
 ["completion","Completion","Genesis 2:1–2"],["rest","Rest","Genesis 2:2–3"],
 ["cultivation","Cultivation","Genesis 2:15"],["classification","Classification","Genesis 2:19–20"],
 ["relationships","Relationships","Genesis 2:18"]
]);
export const pillars = topics([
 ["identity","Identity, Purpose and Human Potential","Genesis 1:26–28"],
 ["wisdom","Intelligence, Wisdom and Understanding","Proverbs 4:7"],
 ["strategy","Thinking, Strategy and Decision-Making","Proverbs 20:5"],
 ["creativity","Creativity, Innovation and Building","Exodus 31:1–6"],
 ["mastery","Skill Development, Competence and Mastery","Proverbs 22:29"],
 ["leadership","Leadership, Influence and Governance","Psalm 78:72"],
 ["relationships","Relationships and Emotional Intelligence","Genesis 2:18"],
 ["stewardship","Stewardship, Resources and Economic Responsibility","Genesis 2:15"],
 ["execution","Productivity, Discipline and Execution","Proverbs 21:5"],
 ["systems","Systems, Structure and Organizational Development","Exodus 18:17–23"],
 ["excellence","Results, Excellence and Meaningful Impact","Genesis 1:31"],
 ["legacy","Legacy, Multiplication and Generational Impact","Psalm 78:4–7"]
]);
export const collections = topics([
 ["thinking-out-loud","Thinking Out Loud","Psalm 77:12"],
 ["moment-of-thought","A Moment of Thought","Psalm 46:10"],
 ["shared-reflections","Shared Reflections","Malachi 3:16"],
 ["beyond-conventional","Beyond Conventional Thought","Isaiah 55:8–9"],
 ["thinking-mind","Notes from a Thinking Mind","Ecclesiastes 12:9–10"],
 ["intellectual-reflections","Intellectual Reflections","Proverbs 18:15"],
 ["thoughts-worth-sharing","Thoughts Worth Sharing","Psalm 49:3"],
 ["unspoken-dimensions","The Unspoken Dimensions of Thought","1 Corinthians 2:10"],
 ["perspectives","Perspectives Beyond the Ordinary","Romans 12:2"],
 ["depths","From the Depths of Thought","Proverbs 20:5"],
 ["dialogue","A Dialogue with My Mind","Psalm 42:5"],
 ["human-potential","Reflections on Human Potential","Psalm 8:4–6"],
 ["architecture-of-thought","The Architecture of Thought","2 Corinthians 10:5"],
 ["beyond-familiar","Beyond the Familiar","Jeremiah 33:3"],
 ["contemplate","A Thought to Contemplate","Philippians 4:8"]
]);
export const subjects = [
 "Adam","Noah","Abraham","Isaac","Jacob","Joseph","Moses","Jethro","Bezalel","Aholiab",
 "Joshua","Deborah","Gideon","Ruth","Boaz","Samuel","David","Jonathan","Abigail","Solomon",
 "Hiram the craftsman","Proverbs 31 woman","Elijah","Elisha","Daniel","Esther","Ezra",
 "Nehemiah","Job","Jesus Christ","Paul"
].map(name => ({id:name.toLowerCase().replace(/[^a-z0-9]+/g,"-"),name,kind:name==="Jesus Christ"?"christology":"biblical-subject",status:"draft"} as const));
export const anatomy = ["Central thought","Foundational Scripture","Scriptural expression","Historical and literary context","Divine dimension","Human dimension","Supporting truths","Character studies","Intellectual and practical development","Practical implementation","Results and evaluation","Personal reflection","Original thought to carry"] as const;
