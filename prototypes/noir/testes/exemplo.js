SAVE.save = SAVE.push = () => {};
SFX.init();
await TT.ini(6); // Lapa
await TT.esp(2500);
for (let i = 0; i < 20; i++) { if (CINE.on) CINE.pula(); await TT.esp(60); }
await TT.esp(2000);
return { modo: S.mode, mapa: MAPS[S.mi].id, noir: PONTE.on };
