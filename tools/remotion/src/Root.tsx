import React from "react";
import { Composition } from "remotion";
import { MenuFundo, menuFundoDuracao, MENU_FPS } from "./MenuFundo";
import { Novidades, NOV_DUR, NOV_FPS } from "./Novidades";
import { Intro, INTRO_DUR, INTRO_FPS } from "./Intro";

// Composições do estúdio. "MenuFundo" é o vídeo que roda atrás do menu inicial do jogo.
export const Root: React.FC = () => (
  <>
    <Composition id="MenuFundo" component={MenuFundo} durationInFrames={menuFundoDuracao()} fps={MENU_FPS} width={960} height={540} />
    <Composition id="Intro" component={Intro} durationInFrames={INTRO_DUR} fps={INTRO_FPS} width={1280} height={720} />
    <Composition id="Novidades" component={Novidades} durationInFrames={NOV_DUR} fps={NOV_FPS} width={1280} height={720} />
  </>
);
