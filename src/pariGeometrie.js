// Cadre commun des graphiques du pari dessiné (unités du viewBox)
export const W = 480, H = 398, mx = 50, my = 14, bas = H - 62, dr = 14;
export const echelles = (xMax, yMax) => ({ X: x => mx + (W - mx - dr) * x / xMax, Y: y => my + (bas - my) * (1 - y / yMax) });
