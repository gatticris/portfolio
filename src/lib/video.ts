// Case study videos live next to the pictures, in case-studies/<id>/.
// In the text files they are written as "<id>/<name>.mp4". Each has a still frame,
// "<name>-still.jpg", shown while the video loads.
const videos = import.meta.glob<string>('/case-studies/*/*.mp4', { eager: true, query: '?url', import: 'default' });
const stills = import.meta.glob<string>('/case-studies/*/*-still.jpg', { eager: true, query: '?url', import: 'default' });

export function videoFor(name: string): { src: string; poster?: string } {
  const src = videos[`/case-studies/${name}`];
  if (!src) throw new Error(`No video "${name}" in the case-studies folder`);
  return { src, poster: stills[`/case-studies/${name.replace(/\.mp4$/, '-still.jpg')}`] };
}
