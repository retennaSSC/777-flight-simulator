// Размерности: SI (метры, секунды, кг, Н); приборы отображаются в узлах/футах.
export const CFG = {
  g: 9.80665, rho0: 1.225, wingArea: 436.8, span: 64.8,
  mass: 240000, maxThrust: 2 * 513000, // приблизительная суммарная статическая тяга, Н
  maxLiftCL: 1.85, baseCD: 0.026, inducedK: 0.045,
  maxAOA: 15 * Math.PI / 180, runwayLength: 4200,
  start: {x:0, y:0.8, z:1050}
};
export const K = { msToKt:1.943844, mToFt:3.28084, radToDeg:180/Math.PI };
export const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const smooth=(a,b,t)=>a+(b-a)*clamp(t,0,1);
