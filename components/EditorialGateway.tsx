import Link from "next/link";

export type GatewayDestination = {
  title: string;
  description: string;
  href: string;
};

export function EditorialGateway({ id, title, intro, destinations }: {
  id: string;
  title: string;
  intro?: string;
  destinations: readonly GatewayDestination[];
}) {
  return (
    <section className="ej-gateway" aria-labelledby={id}>
      <div className="ej-gateway-intro">
        <h2 id={id} tabIndex={-1} className="ej-editorial-title">{title}</h2>
        {intro && <p className="ej-editorial-description">{intro}</p>}
      </div>
      <ul className="ej-gateway-list">
        {destinations.map(({ title, description, href }) => (
          <li key={href} className="ej-gateway-item">
            <Link href={href} className="ej-gateway-link">
              <span className="ej-gateway-copy">
                <span className="ej-gateway-title">{title}</span>
                <span className="ej-gateway-description">{description}</span>
              </span>
              <span className="ej-gateway-arrow" aria-hidden="true">↗</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
