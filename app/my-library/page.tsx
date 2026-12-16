import Link from "next/link";
import styles from "../intellectual.module.css";
export const metadata={title:"My Library",robots:{index:false,follow:false}};
const areas=[
 {title:"Purchased publications",description:"Your future purchased editions and authorized downloads.",href:"/books",label:"Browse publications"},
 {title:"Saved insights",description:"Explore intellectual publications before personal bookmarks become available.",href:"/thinking",label:"Explore insights"},
 {title:"Learning journey",description:"Discover technical learning resources.",href:"/engineering",label:"Engineering Library"},
 {title:"Personal reflection",description:"Write and export a reflection without submitting it to a server.",href:"/my-word/2027",label:"Annual reflection"},
 {title:"Community",description:"Explore discussion areas and community guidelines.",href:"/community",label:"The Forum"},
 {title:"Collaboration",description:"Explore professional inquiry pathways.",href:"/collaboration",label:"Ideas and collaboration"}
] as const;
export default function Library(){return <main className={styles.page}><h1>My Library</h1><p>A personal knowledge and learning workspace.</p><p>Account-based storage, purchase history and saved progress are not yet available. This page does not display or collect private account records.</p><ul className={styles.directory}>{areas.map(a=><li key={a.title}><h2>{a.title}</h2><p>{a.description}</p><Link href={a.href}>{a.label}</Link></li>)}</ul></main>;}
