// Character silhouettes drawn with canvas paths — readable at small sizes.
export function drawPlayerCharacter(ctx, x, y, facing, walking, tick) {
  const bob = walking ? Math.abs(Math.sin(tick * 0.35)) * 5 : 0;
  const legSwing = walking ? Math.sin(tick * 0.35) * 10 : 0;
  ctx.save();
  ctx.translate(x, y - bob);
  ctx.scale(facing, 1);
  ctx.fillStyle = '#31456e';
  ctx.beginPath();
  ctx.moveTo(-16, -96);
  ctx.lineTo(16, -96);
  ctx.lineTo(12, -38);
  ctx.lineTo(-12, -38);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#22314f';
  ctx.fillRect(-14, -38, 10, 38 + legSwing * 0.4);
  ctx.fillRect(4, -38, 10, 38 - legSwing * 0.4);
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(0, -112, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.fillRect(-18, -128, 36, 8);
  ctx.fillRect(-10, -142, 20, 15);
  ctx.fillStyle = '#31456e';
  ctx.fillRect(12, -88, 9, 34);
  ctx.fillStyle = '#ffd77a';
  ctx.fillRect(16, -58, 8, 10);
  ctx.restore();
}

export function drawMaraCharacter(ctx, x, y, tick, metBefore) {
  const sway = Math.sin(tick * 0.04) * 2;
  ctx.save();
  ctx.translate(x + sway, y);
  ctx.fillStyle = '#6e3b4f';
  ctx.beginPath();
  ctx.moveTo(-22, 0);
  ctx.lineTo(-14, -92);
  ctx.lineTo(14, -92);
  ctx.lineTo(22, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(0, -108, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#cfcfcf';
  ctx.beginPath();
  ctx.arc(0, -114, 16, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-16, -114, 5, 22);
  ctx.fillRect(11, -114, 5, 22);
  if (metBefore) {
    ctx.fillStyle = '#ffd77a';
    ctx.beginPath();
    ctx.arc(20, -70, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
