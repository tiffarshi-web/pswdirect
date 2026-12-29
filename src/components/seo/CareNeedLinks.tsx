import { Link } from "react-router-dom";
import { CARE_NEEDS, careNeedLink } from "@/lib/careIntents";

interface Props { heading: string; cityKey?: string; cityName?: string; excludePath?: string }

/** Family situations linked to the matching open page: the city's own where one exists, otherwise Ontario. */
export default function CareNeedLinks({ heading, cityKey, cityName, excludePath }: Props) {
  const needs = CARE_NEEDS.map(need => ({ need, link: careNeedLink(need, cityKey, cityName) })).filter(({ link }) => link.to !== excludePath);
  return <section>
    <h2 className="text-2xl font-semibold mb-5">{heading}</h2>
    <ul className="grid sm:grid-cols-2 gap-x-8 gap-y-6">{needs.map(({ need, link }) => <li key={need.id} className="border-l-2 border-primary/40 pl-4">
      <p className="font-semibold">{need.situation}</p>
      <p className="text-sm text-muted-foreground mt-1 mb-2">{need.help}</p>
      <Link to={link.to} className="text-sm text-primary hover:underline">{link.label}</Link>
    </li>)}</ul>
  </section>;
}
