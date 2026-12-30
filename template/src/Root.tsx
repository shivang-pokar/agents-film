import React from "react";
import { Composition, useCurrentFrame } from "remotion";
import { PROJECTS } from "./films/registry";
import { createReel } from "./Reel";
import { createScreen, FPS } from "./Screen";

const items = PROJECTS.map(({ cfg, plan, Film }) => ({ cfg, plan, FilmOnly: () => <Film t={useCurrentFrame() / FPS} />, Screen: createScreen(plan, cfg, Film), Reel: createReel(plan, cfg, Film) }));
export const Root: React.FC = () => (
  <>
    {items.map(({ cfg, plan, FilmOnly, Screen, Reel }) => {
      const tall = cfg.shape === "tall";
      return (
        <React.Fragment key={cfg.slug}>
          <Composition id={`${cfg.slug}-film`} component={FilmOnly} width={tall ? 1080 : 1920} height={tall ? 1920 : 1080} fps={FPS} durationInFrames={Math.round(cfg.filmLen * FPS)} />
          <Composition id={`${cfg.slug}-screen`} component={Screen} width={1920} height={1080} fps={FPS} durationInFrames={Math.round(plan.len * FPS)} />
          <Composition id={`${cfg.slug}-reel`} component={Reel} width={1080} height={1920} fps={30} durationInFrames={Math.floor(plan.len * 30)} />
        </React.Fragment>
      );
    })}
  </>
);
