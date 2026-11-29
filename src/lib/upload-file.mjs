export const MAX_FILE_BYTES = 3.5 * 1024 * 1024

/** @param {Uint8Array} bytes */
function detectMime(bytes) {
  /** @param {number[]} sequence */
  const starts = sequence => sequence.every((value,index) => value === bytes[index])
  const text = (/** @type {number} */ start, /** @type {number} */ end) => Buffer.from(bytes.slice(start,end)).toString('latin1')
  if (starts([137,80,78,71,13,10,26,10])) return 'image/png'
  if (starts([255,216,255])) return 'image/jpeg'
  if (text(0,4)==='RIFF' && text(8,12)==='WEBP') return 'image/webp'
  if (text(0,5)==='%PDF-') return 'application/pdf'
  if (starts([80,75,3,4]) || starts([80,75,5,6])) return 'application/zip'
}

/**
 * @param {FormDataEntryValue|null} file
 * @returns {Promise<{mime:string}|{error:'size'|'format'}>}
 */
export async function validateUpload(file) {
  if (!(file instanceof File) || file.size < 8 || file.size > MAX_FILE_BYTES) return {error:'size'}
  const mime = detectMime(new Uint8Array(await file.slice(0,16).arrayBuffer()))
  if (!mime || mime !== file.type) return {error:'format'}
  return {mime}
}
