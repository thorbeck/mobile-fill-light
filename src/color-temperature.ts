export interface RgbColor {
  red: number;
  green: number;
  blue: number;
}

function clampChannel(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)));
}

export function kelvinToRgb(kelvin: number): RgbColor {
  const temperature = Math.max(1000, Math.min(40000, kelvin)) / 100;

  let red: number;
  if (temperature <= 66) {
    red = 255;
  } else {
    red = 329.698727446 * Math.pow(temperature - 60, -0.1332047592);
  }

  let green: number;
  if (temperature <= 66) {
    green = 99.4708025861 * Math.log(temperature) - 161.1195681661;
  } else {
    green = 288.1221695283 * Math.pow(temperature - 60, -0.0755148492);
  }

  let blue: number;
  if (temperature >= 66) {
    blue = 255;
  } else if (temperature <= 19) {
    blue = 0;
  } else {
    blue = 138.5177312231 * Math.log(temperature - 10) - 305.0447927307;
  }

  return {
    red: clampChannel(red),
    green: clampChannel(green),
    blue: clampChannel(blue),
  };
}
