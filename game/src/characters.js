// Emberlight — the people. Wren and Odette are drawn as layered, shaded
// figures with strong silhouettes and warm rim light, so they read clearly
// against the painted rooms at any size.
"use strict";

const Characters = {
  // Wren: the young apprentice. Teal oilskin coat, red scarf, dark hair in
  // a bun, carrying a small hand lantern that throws a soft glow.
  drawWren(ctx, x, y, facing, walkPhase, moving) {
    const bob = moving ? Math.sin(walkPhase) * 2.2 : Math.sin(Date.now() / 900) * 0.8;
    const legSwing = moving ? Math.sin(walkPhase) * 7 : 0;
    ctx.save();
    ctx.translate(x, y + bob);
    ctx.scale(facing * 1.28, 1.28);

    // lantern glow
    const glow = ctx.createRadialGradient(26, -52, 4, 26, -52, 74);
    glow.addColorStop(0, "rgba(255,205,110,0.5)");
    glow.addColorStop(1, "rgba(255,180,80,0)");
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(26, -52, 74, 0, Math.PI * 2); ctx.fill();

    // shadow
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath(); ctx.ellipse(0, 4 - bob, 30, 7, 0, 0, Math.PI * 2); ctx.fill();

    // legs & boots
    ctx.fillStyle = "#2b2f3a";
    ctx.fillRect(-11 + legSwing * 0.6, -34, 9, 30);
    ctx.fillRect(3 - legSwing * 0.6, -34, 9, 30);
    ctx.fillStyle = "#17130e";
    ctx.fillRect(-13 + legSwing * 0.6, -7, 13, 7);
    ctx.fillRect(2 - legSwing * 0.6, -7, 13, 7);

    // coat (teal oilskin, shaded)
    const coat = ctx.createLinearGradient(-20, -96, 22, -30);
    coat.addColorStop(0, "#2e6f74"); coat.addColorStop(0.55, "#1d4c52"); coat.addColorStop(1, "#122e33");
    ctx.fillStyle = coat;
    ctx.beginPath();
    ctx.moveTo(-17, -34); ctx.lineTo(-20, -88); ctx.quadraticCurveTo(-19, -98, -9, -100);
    ctx.lineTo(11, -100); ctx.quadraticCurveTo(20, -98, 20, -86); ctx.lineTo(16, -34);
    ctx.quadraticCurveTo(0, -28, -17, -34); ctx.closePath(); ctx.fill();
    // coat rim light + buttons
    ctx.strokeStyle = "rgba(255,214,140,0.75)"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(18, -92); ctx.lineTo(15, -38); ctx.stroke();
    ctx.fillStyle = "#d9b45f";
    [-84, -72, -60].forEach(by => { ctx.beginPath(); ctx.arc(2, by, 2.2, 0, Math.PI * 2); ctx.fill(); });
    // belt
    ctx.fillStyle = "#4a3220"; ctx.fillRect(-18, -52, 36, 6);
    ctx.fillStyle = "#d9b45f"; ctx.fillRect(-3, -52, 7, 6);

    // arm holding lantern forward
    ctx.strokeStyle = "#1d4c52"; ctx.lineWidth = 8; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(14, -88); ctx.lineTo(25, -64); ctx.stroke();
    ctx.fillStyle = "#e8b98d"; ctx.beginPath(); ctx.arc(25, -62, 4, 0, Math.PI * 2); ctx.fill();
    // lantern
    ctx.strokeStyle = "#3a2c14"; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(25, -62); ctx.lineTo(25, -54); ctx.stroke();
    ctx.fillStyle = "#54401c"; ctx.fillRect(18, -54, 14, 4);
    const flame = ctx.createRadialGradient(25, -44, 1, 25, -44, 9);
    flame.addColorStop(0, "#fff3c4"); flame.addColorStop(0.5, "#ffb84d"); flame.addColorStop(1, "rgba(255,140,40,0.15)");
    ctx.fillStyle = flame; ctx.fillRect(19, -50, 12, 12);
    ctx.strokeStyle = "#2c2010"; ctx.lineWidth = 1.6; ctx.strokeRect(19, -50, 12, 12);
    ctx.fillStyle = "#54401c"; ctx.fillRect(18, -38, 14, 3);

    // rear arm
    ctx.strokeStyle = "#173f44"; ctx.lineWidth = 8;
    ctx.beginPath(); ctx.moveTo(-14, -88); ctx.lineTo(-18, -60 + legSwing * 0.4); ctx.stroke();

    // scarf
    ctx.fillStyle = "#a83226";
    ctx.beginPath(); ctx.moveTo(-11, -100); ctx.lineTo(12, -100); ctx.lineTo(9, -90); ctx.lineTo(-8, -90); ctx.closePath(); ctx.fill();
    ctx.fillRect(-10, -92, 6, 16);

    // head & hair bun
    ctx.fillStyle = "#e8b98d";
    ctx.beginPath(); ctx.arc(1, -110, 10.5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#3a2417";
    ctx.beginPath(); ctx.arc(-1, -114, 10.5, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
    ctx.beginPath(); ctx.arc(-10, -120, 5.5, 0, Math.PI * 2); ctx.fill();
    // face hint (eye)
    ctx.fillStyle = "#241a12"; ctx.beginPath(); ctx.arc(6.5, -110, 1.5, 0, Math.PI * 2); ctx.fill();
    // hair rim light
    ctx.strokeStyle = "rgba(255,214,140,0.6)"; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.arc(-1, -114, 10.5, Math.PI * 1.55, Math.PI * 2.0); ctx.stroke();

    ctx.restore();
  },

  // Odette: the retired keeper. Grey bun, deep-red shawl over a long dress,
  // leaning on a cane, spectacles catching the firelight.
  drawOdette(ctx, x, y) {
    const sway = Math.sin(Date.now() / 1400) * 0.9;
    ctx.save();
    ctx.translate(x, y + sway);
    ctx.scale(1.28, 1.28);

    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath(); ctx.ellipse(0, 4 - sway, 30, 7, 0, 0, Math.PI * 2); ctx.fill();

    // long dress
    const dress = ctx.createLinearGradient(-20, -100, 22, 0);
    dress.addColorStop(0, "#4a3a5e"); dress.addColorStop(0.6, "#332747"); dress.addColorStop(1, "#1f1830");
    ctx.fillStyle = dress;
    ctx.beginPath();
    ctx.moveTo(-22, 0); ctx.lineTo(-15, -92); ctx.quadraticCurveTo(-13, -102, -4, -104);
    ctx.lineTo(10, -104); ctx.quadraticCurveTo(18, -102, 18, -90); ctx.lineTo(22, 0);
    ctx.closePath(); ctx.fill();

    // shawl
    const shawl = ctx.createLinearGradient(-18, -104, 18, -58);
    shawl.addColorStop(0, "#8e2f24"); shawl.addColorStop(1, "#5d1d16");
    ctx.fillStyle = shawl;
    ctx.beginPath();
    ctx.moveTo(-17, -104); ctx.lineTo(17, -104); ctx.lineTo(13, -60);
    ctx.quadraticCurveTo(0, -52, -13, -60); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = "rgba(255,190,120,0.55)"; ctx.lineWidth = 1.8;
    ctx.beginPath(); ctx.moveTo(16, -102); ctx.lineTo(12, -62); ctx.stroke();

    // arm + cane
    ctx.strokeStyle = "#5d1d16"; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(13, -96); ctx.lineTo(24, -66); ctx.stroke();
    ctx.fillStyle = "#e3b48c"; ctx.beginPath(); ctx.arc(24, -64, 4, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#6b4a26"; ctx.lineWidth = 3.4;
    ctx.beginPath(); ctx.moveTo(25, -64); ctx.lineTo(28, 0); ctx.stroke();
    ctx.beginPath(); ctx.arc(24, -66, 5, Math.PI, Math.PI * 2); ctx.stroke();

    // head, grey hair, spectacles
    ctx.fillStyle = "#e3b48c";
    ctx.beginPath(); ctx.arc(0, -113, 10, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#cfc8bd";
    ctx.beginPath(); ctx.arc(-1, -117, 10.2, Math.PI * 0.9, Math.PI * 2.1); ctx.fill();
    ctx.beginPath(); ctx.arc(-10, -123, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = "#2c2c34"; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.arc(5.5, -112, 3.6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(-3.5, -112, 3.6, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-0.5, -112); ctx.lineTo(1.5, -112); ctx.stroke();

    ctx.restore();
  }
};
