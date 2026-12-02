import type { CSSProperties, ReactNode } from "react";

import { inline } from "@/components/content/text";
import {
  HandwritingIcon,
  LanguageIcon,
  MovementIcon,
  PrayingHandsIcon,
} from "@/components/sections/careers/CareersIcons";
import Container from "@/components/ui/Container";
import IconBox from "@/components/ui/IconBox";
import ShapeDivider from "@/components/ui/ShapeDivider";
import careers from "@/content/pages/careers";
import { pageContent } from "@/lib/server/page-content";

interface Perk {
  numeral: string;
  icon: ReactNode;
  /** `motion_fx` scale, desktop only, straight from each widget's settings. */
  fx: string;
  /** The widget's own top padding, which is what clears its numeral. */
  pad: string;
  /** The saved numeral background-size (76/70/100/82%), as a cqw ratio. */
  numeralRatio: string;
  iconSize: string;
}

/** The four perks, in order; their titles are the `welcome` points of src/content/pages/careers.ts. */
const PERKS: Perk[] = [
  {
    numeral: "01",
    icon: <LanguageIcon />,
    fx: '{"scale":{"range":{"start":30,"end":100},"direction":"out-in","speed":4}}',
    pad: "23%",
    numeralRatio: "45",
    iconSize: "59px",
  },
  {
    numeral: "02",
    icon: <HandwritingIcon />,
    fx: '{"scale":{"direction":"in-out","range":{"start":1,"end":100},"speed":3}}',
    pad: "15%",
    numeralRatio: "42",
    iconSize: "60px",
  },
  {
    numeral: "03",
    icon: <MovementIcon />,
    fx: '{"scale":{"direction":"in-out","range":{"start":1,"end":100},"speed":6}}',
    pad: "33%",
    numeralRatio: "58",
    iconSize: "60px",
  },
  {
    numeral: "04",
    icon: <PrayingHandsIcon />,
    fx: '{"scale":{"range":{"start":0,"end":96},"direction":"in-out","speed":2}}',
    pad: "24%",
    numeralRatio: "48",
    iconSize: "60px",
  },
];

/** #e9b120f — the pale-blue band with the pitch and the four numbered perks. */
export default function CareersPerks() {
  const { welcome } = pageContent(careers);
  return (
    <section className="careers-perks">
      <ShapeDivider position="bottom" />
      <div className="careers-perks__inner">
        <Container>
          {/* #303feb7 */}
          <p className="careers-lede__display" data-reveal="zoomInDown">
            {welcome.display}
          </p>
          <div className="careers-lede__body">
            <h2>{welcome.heading}</h2>
            <p>{inline(welcome.body)}</p>
          </div>

          {/* #5634b98 */}
          <div className="careers-numbers">
            {PERKS.map((perk, index) => (
              <div
                key={perk.numeral}
                className="careers-number"
                style={
                  {
                    "--careers-number-pad": perk.pad,
                    "--careers-numeral-ratio": perk.numeralRatio,
                  } as CSSProperties
                }
                data-fx={perk.fx}
                data-fx-devices="desktop"
              >
                <span className="careers-number__numeral" aria-hidden="true">
                  {perk.numeral}
                </span>
                <IconBox
                  icon={perk.icon}
                  title={welcome.points[index].title}
                  style={
                    {
                      "--w-iconbox-icon-size": perk.iconSize,
                      "--w-iconbox-icon-color": "var(--color-accent-1)",
                      "--w-iconbox-gap": "0px",
                    } as CSSProperties
                  }
                />
              </div>
            ))}
          </div>
        </Container>
      </div>
    </section>
  );
}
