"use client";

import { useState } from "react";
import { Button } from "@chumlab/ui/button";
import { CountryFlag, CountryFlagShimmer } from "@chumlab/ui/country-flag";

const FADE_CODES = (
  "ad ae af ag ai al am ao aq ar as at au aw ax az ba bb bd be bf bg bh bi bj bl bm bn bo bq " +
  "bs bt bv bw by bz cc cd cf cg ch ci ck cl cm cn co cr cu cv cw cx cy cz dj dk dm do dz ec " +
  "ee eg eh er es et fi fj fk fm fo ga gd ge gf gg gh gi gl gm gn gp gq gr gs gt gu gw gy hk " +
  "hm hn hr ht hu id ie il im io iq ir is it je jm jo ke kg kh ki km kn kp kr kw ky kz la lb " +
  "lc li lk lr ls lt lu lv ly ma mc md me mf mg mh mk ml mm mn mo mp mq mr ms mt mu mv mw mx " +
  "my mz na nc ne nf ng ni nl no np nr nu nz om pa pe pf pg ph pk pl pm pn pr ps pt pw py qa " +
  "re ro rs ru rw sa sb sc sd se sg sh si sj sk sl sm sn so sr ss st sv sx sy sz tc td tf tg " +
  "th tj tk tl tm tn to tr tt tv tw tz ua ug um uy uz va vc ve vg vi vn vu wf ws xk ye yt za zm zw"
).split(" ");

const MAX_REPLAYS = Math.floor(FADE_CODES.length / 2);

export default function CountryFlagExample() {
  const [motionRun, setMotionRun] = useState(0);
  return (
    <>
      <Button
        size="sm"
        className="border border-cl-border bg-cl-bg-elevated text-cl-text hover:border-cl-border-input-hover hover:bg-cl-bg-hover"
        onClick={() => setMotionRun((n) => n + 1)}
        disabled={motionRun >= MAX_REPLAYS}
      >
        {motionRun >= MAX_REPLAYS ? "Reload the page to replay" : "Replay fade-in"}
      </Button>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        <div className="flex gap-4">
          <div className="text-center">
            <CountryFlag
              key={`auto-${motionRun}`}
              code={motionRun === 0 ? "us" : FADE_CODES[motionRun * 2 - 2]}
              size={48}
              className="rounded-[3px]"
            />
            <p className="mt-2 text-xs font-medium text-cl-text-tertiary">default (auto)</p>
          </div>
          <div className="text-center">
            <CountryFlag
              key={`reduced-${motionRun}`}
              code={motionRun === 0 ? "gb" : FADE_CODES[motionRun * 2 - 1]}
              size={48}
              reduceMotion={true}
              className="rounded-[3px]"
            />
            <p className="mt-2 text-xs font-medium text-cl-text-tertiary">no transition</p>
          </div>
        </div>
        <div className="flex gap-4">
          <div className="text-center">
            <CountryFlagShimmer size={48} className="rounded-[3px]" />
            <p className="mt-2 text-xs font-medium text-cl-text-tertiary">pulse (default)</p>
          </div>
          <div className="text-center">
            <CountryFlagShimmer size={48} reduceMotion={true} className="rounded-[3px]" />
            <p className="mt-2 text-xs font-medium text-cl-text-tertiary">no pulse</p>
          </div>
        </div>
      </div>
    </>
  );
}
