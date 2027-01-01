// A replay takes off from the reassembled orb's position. Both trajectories
// end exactly at the first pixel of ink that the falling sphere can touch.
const firstFlight = 1.36;
const apexTime = .46;
const secondFlight = apexTime + .78;
const settleTime = 1.48;

function ease(value) {
  const t = Math.min(1, Math.max(0, value));
  return t * t * (3 - 2 * t);
}

// Stretch only the first 130 ms of a break. Advance the scene clock by
// the same interval so the fracture stays fixed in the spinning shell.
export function fractureStep(age, dt) {
  const end = .13;
  const rate = .62;
  const slowTime = Math.min(dt, Math.max(0, end - age) / rate);
  return dt - (1 - rate) * slowTime;
}

export function createOrbDrop(nameImpact) {
  let elapsed = 0, phase = 'fall', replay = false;
  let stageX = 0, stageY = 0, centerX = 0, restY = 0, radius = 1;

  function resize(box, center, glassRadius) {
    stageX = box.left + window.scrollX;
    stageY = box.top + window.scrollY;
    centerX = center.cx;
    restY = center.cy;
    radius = glassRadius;
    nameImpact.resize();
  }

  function resetPose(state) {
    state.introOrbY = state.introFragmentY = state.introLensY = null;
    state.introHideCore = false;
    state.introReveal = 1;
    state.flightSpeed = 0;
    nameImpact.update(null, 0);
  }

  function settle(state, finalBreakAge) {
    phase = 'done';
    state.breakAge = finalBreakAge;
    resetPose(state);
  }

  function restart(state) {
    phase = 'fall';
    elapsed = 0;
    replay = true;
    state.breakAge = null;
    state.crackGlint = -1;
    state.orbIntent = 0;
    pose(state);
  }

  function pose(state) {
    if (phase === 'done') return;
    const x = stageX + centerX - window.scrollX;
    const hit = nameImpact.contact(x, radius);
    const contact = hit.cy - (stageY - window.scrollY);
    if (phase === 'fall') {
      const rising = replay && elapsed < apexTime;
      const apex = replay ? radius * 1.14 : -radius - 3;
      const span = rising ? apexTime : replay ? secondFlight - apexTime : firstFlight - .10;
      const t = (replay ? elapsed - apexTime : Math.max(0, elapsed - .10)) / span;
      const distance = (rising ? restY : contact) - apex;
      state.introOrbY = apex + distance * t * t;
      state.flightSpeed = 2 * distance * t / span;
      state.introReveal = rising ? 1 - ease(elapsed / .18) : 0;
      state.introHideCore = state.introReveal === 0;
      return;
    }

    const age = state.breakAge;
    if (age >= settleTime) {
      phase = 'done';
      resetPose(state);
      return;
    }
    // Lock the break to the measured point on the rim, including off-centre
    // impacts. The fragments share the first downward impulse with the type.
    state.flightSpeed = 0;
    state.impactX = hit.dx / radius;
    state.impactY = Math.sqrt(Math.max(0, 1 - state.impactX ** 2));
    const compression = (nameImpact.update(age, x + hit.dx) || 0) * (1 - ease((age - .105) / .18));
    const center = contact + compression + (restY - contact) * ease((age - .1) / (settleTime - .1));
    state.introOrbY = state.introFragmentY = state.introLensY = center;
    state.introReveal = ease((age - .075) / .69);
    state.introHideCore = age < .075;
  }

  function advance(state, dt) {
    if (phase === 'fall') {
      elapsed += dt;
      const duration = replay ? secondFlight : firstFlight;
      if (elapsed >= duration) {
        phase = 'impact';
        state.impactOnName = true;
        state.impactYaw = state.yaw;
        state.impactPitch = state.pitch;
        const remainder = elapsed - duration;
        state.breakAge = fractureStep(0, remainder);
        state.time -= remainder - state.breakAge;
      }
    }
    pose(state);
  }

  return { resize, settle, pose, advance, restart, get active() { return phase !== 'done'; } };
}
