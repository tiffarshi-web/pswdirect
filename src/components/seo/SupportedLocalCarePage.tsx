import StandardHomeCareLocalPage, { type LocalHomeCareProps } from "./StandardHomeCareLocalPage";
import OfficeConfirmedCarePage from "./OfficeConfirmedCarePage";
import { officeConfirmedTopic } from "@/lib/officeConfirmedServices";

/** Home-care tasks can be requested online; escort and discharge pages only inform and refer to the office. */
export default function SupportedLocalCarePage(props: LocalHomeCareProps) {
  const topic = officeConfirmedTopic(props.service);
  return topic
    ? <OfficeConfirmedCarePage topic={topic} slug={props.slug} city={props.city} />
    : <StandardHomeCareLocalPage {...props} />;
}
